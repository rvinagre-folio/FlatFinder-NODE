import { Flat } from "@prisma/client";
import { IFlatRepository } from "../repositories/interfaces/IFlatRepository";
import { 
  IFlatService,
  CreateFlatDTO,
  FlatFilterParams,
  SortOption,
  UpdateFlatDTO, 
  UserContext,
  PaginatedResult,
  FlatListResponseDTO,
  FlatDetailResponseDTO
} from "./interfaces/IFlatService";
import { FlatMapper } from "../mappers/FlatMapper";
import { AppError } from "../utils/AppError"; 
import { StatusCodes} from "http-status-codes";
import { PERMISSIONS, Permission } from "../config/permissions"; 
import { ROLE_PERMISSIONS } from "../config/roles"; 
import { ImageService } from "./ImageService";

export class FlatService implements IFlatService {

  private baseUrl: string;

  constructor (
    private flatRepository: IFlatRepository,
    private imageService: ImageService
  ) {}

  async create(data: CreateFlatDTO, user: UserContext): Promise<Flat> {
    this.checkPermission (user, PERMISSIONS.FLAT_CREATE);

    const existingDeletedFlat = await this.flatRepository.findDeletedCandidate(
      user.id,
      data.city,
      data.streetName,
      data.streetNumber
    );

    if (existingDeletedFlat) {
      return await this.flatRepository.restore(existingDeletedFlat.id, {
        ...data,
        ownerId: user.id
      });
    }

    return await this.flatRepository.create(data);
  }

  async findMany(filters: FlatFilterParams, sort?: SortOption): Promise<PaginatedResult<FlatListResponseDTO>> {
    const result = await this.flatRepository.findMany(filters, sort);

    const flatsFormatted = result.data.map((flat) => FlatMapper.toListDTO(flat));

    return {
      data: flatsFormatted,
      meta: result.meta
    };
  }

  async findById(id: string): Promise<FlatDetailResponseDTO | null> {
    const flat = await this.flatRepository.findById(id);
    if (!flat) throw new AppError ('Flat Not Found.', StatusCodes.NOT_FOUND);

    return FlatMapper.toDetailDTO(flat);
  }

  async update(id: string, user: UserContext, data: UpdateFlatDTO): Promise<Flat> {
    const flat = await this.flatRepository.findById(id);
    
    if (!flat) throw new AppError('Flat Not Found', StatusCodes.NOT_FOUND);

    if (flat.ownerId === user.id) {
      this.checkPermission(user, PERMISSIONS.FLAT_UPDATE_OWN);
    } else {
      this.checkPermission(user, PERMISSIONS.FLAT_UPDATE_ALL);
    }
    
    return await this.flatRepository.update(id, data);    
  }

  async delete(id: string, user: UserContext): Promise<void> {
    const flat = await this.findById(id);
    
    if (!flat) throw new AppError('Flat Not Found', StatusCodes.NOT_FOUND);

    if (flat.ownerId === user.id) {
      this.checkPermission(user, PERMISSIONS.FLAT_DELETE_OWN);
    } else {
      this.checkPermission(user, PERMISSIONS.FLAT_DELETE_ALL);
    }
    
    return await this.flatRepository.delete(id);
  }

  async deleteAllByUserId(userId: string): Promise<void> {
    return await this.flatRepository.deleteAllByOwner(userId);
  }

  async addImage(flatId: string, userId:string, fileBuffer: Buffer, isMain: boolean): Promise<void> {
    const flat = await this.flatRepository.findById(flatId);

    if (!flat) throw new AppError('Flat Not Found', StatusCodes.NOT_FOUND);

    if (flat.ownerId !== userId) {
      throw new AppError('Not Allowed to add images to this flat', StatusCodes.FORBIDDEN);
    }

    const currentImageCount = await this.flatRepository.countImages(flatId);
    const shouldBeMain = isMain || (currentImageCount === 0);
    const result = await this.imageService.processAndSave(fileBuffer);

    await this.flatRepository.addImage(flatId, result.fileName, shouldBeMain, result.metadata);
  }

  private checkPermission (user: UserContext, requiredPermission: Permission): void {
    const userPermissions = ROLE_PERMISSIONS[user.role];

    if (!userPermissions.includes(requiredPermission)) {
      throw new AppError('You dont have permission to do this operation.', StatusCodes.FORBIDDEN);
    }
  }
}