import { Response, NextFunction } from 'express';
import { UserService } from '../services/UserService';
import { StatusCodes } from 'http-status-codes';
import { updateUserSchema, changePasswordSchema } from '../schemas/user.schema'; 
import { AuthenticatedRequest as Request } from '../utils/types';

export class UserController {
  constructor(private userService: UserService) {}

  // GET /users (Admin)
  index = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;
      
      const result = await this.userService.findAll(page, limit);
      res.status(StatusCodes.OK)
        .json({ 
          status: 'success', 
          content: {...result} 
        });
    } catch (error) { next(error); }
  };

  // GET /users/:id
  show = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) return;

        const paramId = req.params.id as string;

        const id = (paramId === 'me' || !paramId) ? req.user.id : paramId;

        const user = await this.userService.findById(id);
        
        res.status(StatusCodes.OK).json({ 
          status: 'success', 
          content: { user } 
        });
    } catch (err) { 
      next(err); 
    }
  };

  // PATCH /users/:id
  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return;

      const paramId = req.params.id as string;
      const id = paramId === 'me' ? req.user.id : paramId;
      
      const data = updateUserSchema.parse(req.body);
      
      const user = await this.userService.update(id, req.user, data);
      
      res.status(StatusCodes.OK).json({ 
        status: 'success', 
        content: { user } 
      });

    } catch (err) { 
      next(err); 
    }
  };

  changePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return;

      const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

      await this.userService.changePassword(req.user.id, currentPassword, newPassword);

      res.status(StatusCodes.OK).json({ 
        status: 'success', 
        message: 'Password alterada com sucesso.' 
      });

    } catch (err) { 
      next(err); 
    }
  };

  // DELETE /users/:id
  delete = async (req: Request, res: Response, next: NextFunction) => {
    try{
      if (!req.user) return;

      const id = req.params.id as string;

      await this.userService.delete(id, req.user);
      
      res.status(StatusCodes.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  }
}