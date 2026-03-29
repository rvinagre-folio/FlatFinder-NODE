import { Request } from "express";
import { Role } from "@prisma/client";

export interface UserPayload {
  id: string;
  role: Role;
  type: 'access' | 'refresh';
}

export interface AuthenticatedRequest extends Request {
  user?: UserPayload;
}