import { Response, NextFunction } from "express";
import { AuthenticatedRequest as Request, UserPayload} from "../utils/types";
import { AppError } from "../utils/AppError";
import { StatusCodes } from "http-status-codes";
import { ITokenProvider } from "src/providers/interfaces/ITokenProvider";

export function authMiddlewareFactory(tokenProvider: ITokenProvider) {
  
  return (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError('Missing Access Token', StatusCodes.UNAUTHORIZED);
    }
    
    const [, token] = authHeader.split(' ');

    if (!token) {
      throw new AppError('Invalid Token Format', StatusCodes.UNAUTHORIZED);
    }

    try {
      const decodedToken = tokenProvider.verifyAccessToken(token);

      if (decodedToken.type !== 'access') {
        throw new AppError('Invalid Token Type', StatusCodes.UNAUTHORIZED);
      }

      req.user = decodedToken;
      next();
      
    } catch (err) {
      next(err);
    }
  };
}
