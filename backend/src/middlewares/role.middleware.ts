import { Response, NextFunction } from "express";
import { AuthenticatedRequest as Request } from "../utils/types";
import { ROLE_PERMISSIONS } from "../config/roles";
import { Permission } from "../config/permissions";
import { AppError } from "../utils/AppError";
import { StatusCodes } from "http-status-codes";

export function requirePermission (required: Permission | Permission[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('No Logged User', StatusCodes.UNAUTHORIZED);
    }

    const userRole = req.user.role;
    const userPermissions = ROLE_PERMISSIONS[userRole];

    const requiredArray = Array.isArray(required) ? required : [required];
    const hasPermission = requiredArray.some(p => userPermissions.includes(p));

    if (!hasPermission) {
      throw new AppError ('Not Allowed Action', StatusCodes.FORBIDDEN);
    }

    return next();
  }
}