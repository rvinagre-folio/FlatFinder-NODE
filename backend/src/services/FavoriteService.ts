import { IFavoriteRepository } from '../repositories/interfaces/IFavoriteRepository';
import { IFlatRepository } from '../repositories/interfaces/IFlatRepository';
import { IFavoriteService } from './interfaces/IFavoriteService';
import { AppError } from '../utils/AppError';
import { StatusCodes } from 'http-status-codes';

export class FavoriteService implements IFavoriteService {
  constructor(
    private favoriteRepository: IFavoriteRepository,
    private flatRepository: IFlatRepository
  ) {}

  async addFavorite(userId: string, flatId: string): Promise<any> {
    
    const flatExists = await this.flatRepository.exists(flatId);

    if (!flatExists) {
      throw new AppError('Flat Not Found or Unavailable', StatusCodes.NOT_FOUND);
    }

    try {
      
      return await this.favoriteRepository.create(userId, flatId);
    
    } catch (error: any) {
      if (error.message === 'DUPLICATE_FAVORITE') {
        throw new AppError('This Flat is already on favorites', StatusCodes.CONFLICT);
      }
      throw error;
    }
  }

  async removeFavorite(userId: string, flatId: string): Promise<void> {
    await this.favoriteRepository.delete(userId, flatId);
  }
}