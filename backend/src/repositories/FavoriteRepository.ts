import { prisma } from '../config/prisma'; 
import { Favorite, Prisma } from '@prisma/client';
import { IFavoriteRepository } from './interfaces/IFavoriteRepository';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

export class FavoriteRepository implements IFavoriteRepository {
  
  async create(userId: string, flatId: string): Promise<Favorite> {
    try {
        return await prisma.favorite.create({
        data: {
          userId,
          flatId
        }
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new Error('DUPLICATE_FAVORITE');
      }
      throw error;
    }
  }

  async delete(userId: string, flatId: string): Promise<void> {

    await prisma.favorite.deleteMany({
      where: {
        userId,
        flatId
      }
    });
  }

  async exists(userId: string, flatId: string): Promise<boolean> {
    const count = await prisma.favorite.count({
      where: { userId, flatId }
    });
    return count > 0;
  }
}