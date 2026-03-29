import { Favorite } from '@prisma/client';

export interface IFavoriteRepository {
  create(userId: string, flatId: string): Promise<Favorite>;
  delete(userId: string, flatId: string): Promise<void>;
  exists(userId: string, flatId: string): Promise<boolean>;
}