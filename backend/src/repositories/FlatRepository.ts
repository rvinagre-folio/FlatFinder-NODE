import { prisma } from "../config/prisma";
import { Prisma, Flat } from "@prisma/client";
import { IFlatRepository, flatListSelect, FlatListItem, FlatDetailItem } from "./interfaces/IFlatRepository";
import { 
  FlatFilterParams, 
  SortOption, 
  CreateFlatDTO, 
  UpdateFlatDTO, 
  PaginatedResult
} from "../services/interfaces/IFlatService";
import { ImageMetadata } from "../types/image";

export class FlatRepository implements IFlatRepository {

  async create(data: CreateFlatDTO): Promise<Flat> {
    return await prisma.flat.create({
      data: { ...data },
    });
  }

  async findDeletedCandidate(ownerId: string, city: string, streetName: string, streetNumber: string): Promise<Flat | null> {
    return await prisma.flat.findFirst({
      where: {
        ownerId: ownerId,
        city: { equals: city, mode: 'insensitive' },
        streetName: { equals: streetName, mode: 'insensitive' },
        streetNumber: { equals: streetNumber, mode: 'insensitive' },
        deletedAt: { not: null }
      }
    });
  }

  async restore(id: string, data: CreateFlatDTO): Promise<Flat> {
    return await prisma.flat.update({
      where: { id },
      data: {
        ...data,         
        deletedAt: null,
        updatedAt: new Date()
      }
    });
  }

  async findMany(filters: FlatFilterParams, sort: SortOption = 'price_asc'): Promise<PaginatedResult<FlatListItem>> {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.FlatWhereInput = { deletedAt: null };

    if (filters.city) where.city = { contains: filters.city, mode: 'insensitive' };
    if (filters.streetName) where.streetName = { contains: filters.streetName, mode: 'insensitive' };
    if (filters.minArea || filters.maxArea) where.areaSize = { gte: filters.minArea, lte: filters.maxArea };
    if (filters.minPrice || filters.maxPrice) where.rentPrice = { gte: filters.minPrice, lte: filters.maxPrice };
    if (filters.ownerId) where.ownerId = filters.ownerId;
    if (filters.favoritedByUserId) where.favoritedBy = { some: { userId: filters.favoritedByUserId } };
    if (filters.hasAC !== undefined) where.hasAC = filters.hasAC;
    if (filters.dateAvailableStart) where.dateAvailable = { gte: filters.dateAvailableStart };
    if (filters.dateAvailableEnd) where.dateAvailable = { ...where.dateAvailable as any, lte: filters.dateAvailableEnd };

    const orderBy = this.buildOrderBy(sort);

    const [total, data] = await prisma.$transaction([
      prisma.flat.count({ where }),
      prisma.flat.findMany({
        where,
        take: limit,
        skip,
        orderBy,
        select: flatListSelect
      }),
    ]);

    return {
      data, 
      meta: { total, page, limit, lastPage: Math.ceil(total / limit) },
    };
  }

  async findById(id: string): Promise<FlatDetailItem | null> {
    return await prisma.flat.findFirst({
      where: { id, deletedAt: null },
      include: { 
        owner: { select: { firstName: true, lastName: true, email: true } },
        images: true 
      }
    });
  }

  async update(id: string, data: UpdateFlatDTO): Promise<Flat> {
    return await prisma.flat.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await prisma.flat.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async deleteAllByOwner(ownerId: string): Promise<void> {
    const flats = await prisma.flat.findMany({ where: { ownerId, deletedAt: null }, select: { id: true } });
    const flatIds = flats.map(f => f.id);
    if (flatIds.length === 0) return;

    await prisma.$transaction([
      prisma.flat.updateMany({ where: { ownerId }, data: { deletedAt: new Date() } }),
      prisma.favorite.deleteMany({ where: { flatId: { in: flatIds } } })
    ]);
  }

  async exists(flatId: string): Promise<boolean> {
    const count = await prisma.flat.count({ where: { id: flatId, deletedAt: null } });
    return count > 0;
  }

  async countImages(flatId: string): Promise<number> {
    return await prisma.flatImage.count({
      where: { flatId }
    });
  }

  async addImage(flatId: string, fileName: string, isMain: boolean, metadata: ImageMetadata): Promise<void> {
    await prisma.$transaction(async (tx) => {
      if (isMain) {
        await tx.flatImage.updateMany({ where: { flatId }, data: { isMain: false } });
        await tx.flat.update({ where: { id: flatId }, data: { mainImage: fileName } });
      }
      await tx.flatImage.create({
        data: { flatId, url: fileName, isMain, metaData: metadata as any }
      });
    });
  }

  private buildOrderBy(sort: SortOption): Prisma.FlatOrderByWithRelationInput {
    switch (sort) {
      case "price_asc": return { rentPrice: 'asc' };
      case "price_desc": return { rentPrice: 'desc' };
      case "area_asc": return { areaSize: 'asc' };
      case "area_desc": return { areaSize: 'desc' };
      case "city_asc": return { city: 'asc' };
      case "city_desc": return { city: 'desc' };
      default: return { createdAt: 'desc' };
    }
  }
}