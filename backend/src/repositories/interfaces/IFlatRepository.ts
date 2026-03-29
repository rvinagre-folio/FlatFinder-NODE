import { Flat,Prisma } from "@prisma/client";
import { 
  CreateFlatDTO, 
  FlatFilterParams, 
  PaginatedResult, 
  SortOption, 
  UpdateFlatDTO 
} from "src/services/interfaces/IFlatService";
import { ImageMetadata } from "src/types/image";

export const flatListSelect = Prisma.validator<Prisma.FlatSelect>()({
  id: true,           
  title: true,
  description: true,
  rentPrice: true,
  city: true,
  streetName: true,
  streetNumber: true,
  areaSize: true,
  yearBuilt: true,
  hasAC: true,
  dateAvailable: true,
  mainImage: true,   
  
  owner: {
    select: {
      firstName: true,
      lastName: true,
      email: true 
    }
  },
  images: {
    where: { isMain: true },
    select: { metaData: true, url: true },
    take: 1
  }
});

export type FlatDetailItem = Prisma.FlatGetPayload<{
  include: {
    owner: {
      select: { firstName: true; lastName: true; email: true };
    };
    images: true;
  };
}>;

export type FlatListItem = Prisma.FlatGetPayload<{ select: typeof flatListSelect }>;

export interface IFlatRepository {
  create (data: CreateFlatDTO): Promise<Flat>;
  findDeletedCandidate(ownerId: string, city: string, streetName: string, streetNumber: string): Promise<Flat | null>;
  restore(id: string, data: CreateFlatDTO): Promise<Flat>;
  findMany (filters: FlatFilterParams, sort?: SortOption): Promise<PaginatedResult<FlatListItem>>;
  findById (id: string): Promise<FlatDetailItem | null>;
  update(id: string, data: UpdateFlatDTO): Promise<Flat>;
  delete(id: string): Promise<void>;
  deleteAllByOwner(ownerId: string): Promise<void>;
  exists(flatId: string): Promise<boolean>;
  countImages(flatId: string): Promise<number>;
  addImage(flatId: string, fileName: string, isMain: boolean, metadata: ImageMetadata): Promise<void>;
}