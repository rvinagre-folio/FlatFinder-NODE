import { Flat } from "@prisma/client";
import { ImageMetadata } from "src/types/image";
import { FlatListItem } from "src/repositories/interfaces/IFlatRepository";

export interface CreateFlatDTO {
  title: string;
  description: string;
  city: string;
  streetName: string;
  streetNumber: string;
  areaSize: number;
  rentPrice: number;
  yearBuilt: number;
  hasAC: boolean;
  dateAvailable: Date; 
  ownerId: string;
}

export interface UpdateFlatDTO extends Partial<Omit<CreateFlatDTO, 'ownerId'>> {}

export type FlatListResponseDTO = Omit<FlatListItem, 'images'> & {
  mainImage: string | null;
  mainImageMetadata?: ImageMetadata | null;
};

export interface FlatDetailResponseDTO extends Omit<Flat, 'images'> {
  mainImage: string | null; 
  mainImageMetadata?: ImageMetadata | null; 
  images?: {
    id: string;
    isMain: boolean;
    url: string;
    metadata: ImageMetadata; 
  }[];
}

export interface FlatResponseDTO extends Omit<Flat, 'images'> {
  mainImage: string | null; 
  mainImageMetadata?: ImageMetadata | null; 

  images?: {
    id: string;
    isMain: boolean;
    url: string;
    metadata: ImageMetadata; 
  }[];
}

export interface FlatFilterParams {
  city?: string;
  streetName?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  hasAC?: boolean;
  dateAvailableStart?: Date;
  dateAvailableEnd?: Date;
  ownerId?: string;
  favoritedByUserId?: string;
  page?: number;
  limit?: number;
}

export type SortOption = 
'price_asc' | 
'price_desc' | 
'area_asc' | 
'area_desc' | 
'city_asc' | 
'city_desc';

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    lastPage: number;
  };
}

export interface UserContext {
  id: string;
  role: 'USER' | 'ADMIN';
}

export interface IFlatService {
  create(data: CreateFlatDTO, user: UserContext): Promise<Flat>;
  
  findMany(filters: FlatFilterParams, sort?: SortOption): Promise<PaginatedResult<FlatListResponseDTO>>;
  findById(id: string): Promise<FlatDetailResponseDTO | null>;
  
  update(id: string, user: UserContext, data: UpdateFlatDTO): Promise<Flat>;
  delete(id: string, user: UserContext): Promise<void>;
  deleteAllByUserId(userId: string): Promise<void>;
  
  addImage(flatId: string, userId: string, fileBuffer: Buffer, isMain: boolean): Promise<void>;
}