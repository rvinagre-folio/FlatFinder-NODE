import { Response, NextFunction } from 'express';
import { AuthenticatedRequest as Request } from '../utils/types';
import { FavoriteService } from '../services/FavoriteService';
import { StatusCodes } from 'http-status-codes';

export class FavoriteController {
  constructor(private favoriteService: FavoriteService) {}

  add = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const flatId = req.params.flatId as string;
      const userId = req.user!.id;

      await this.favoriteService.addFavorite(userId, flatId);

      res.status(StatusCodes.CREATED).json({
        status: 'success',
        message: 'Add to Favorites.'
      });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const flatId = req.params.flatId as string;
      const userId = req.user!.id;

      await this.favoriteService.removeFavorite(userId, flatId);

      res.status(StatusCodes.NO_CONTENT).send();
    } catch (error) {
      next(error);
    }
  };
}