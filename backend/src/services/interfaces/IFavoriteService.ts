import { Favorite } from '@prisma/client';

export interface IFavoriteService {
  addFavorite(userId: string, flatId: string): Promise<Favorite>;
  removeFavorite(userId: string, flatId: string): Promise<void>;
}