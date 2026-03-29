import { Response, NextFunction } from "express";
import { AuthenticatedRequest as Request } from '../utils/types';
import { AuthService } from '../services/AuthService';
import { StatusCodes } from "http-status-codes";
import { AppError } from "../utils/AppError";
import { registerSchema, loginSchema } from "../schemas/auth.schema";
import { COOKIE_OPTIONS } from "../config/cookie-options"; 

export class AuthController {

  constructor (private authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = registerSchema.parse(req.body);
      const user = await this.authService.register(data)

      res.status(StatusCodes.CREATED).json({
        status: 'success',
        data: { user },
      });

    } catch (err) {
      next(err);
    }
  }

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = loginSchema.parse(req.body);
      const result = await this.authService.login(data);

      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);

      res.status(StatusCodes.OK).json({
        status: 'success',
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });

    } catch (err) {
      next(err);
    }
  }

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) {
        throw new AppError ('Invalid or not Provided Token', StatusCodes.UNAUTHORIZED);
      }

      const result = await this.authService.refreshUserToken(refreshToken);

      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);

      res.status(StatusCodes.OK).json({
        status: 'success',
        data: {
          accessToken: result.accessToken,
        },
      });

    } catch (err) {
      next(err)
    }
  }

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (refreshToken) await this.authService.logout(refreshToken);

      res.clearCookie('refreshToken');
      res.status(StatusCodes.NO_CONTENT).send();

    } catch (err) {
      next(err);
    }
  }

}