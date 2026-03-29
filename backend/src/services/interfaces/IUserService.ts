import { User, Role } from "@prisma/client";
import { PaginatedResult, UserContext } from "./IFlatService";

export interface UpdateUserDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: Role;
}

export interface UserSummary extends Partial<User> {
  flatCount?: number;
}

export interface IUserService {
  findAll(page: number, limit: number): Promise<PaginatedResult<UserSummary>>;
  findById(id: string): Promise<UserSummary | null>;
  update(id: string, actingUser: UserContext, data: UpdateUserDTO): Promise<UserSummary>;
  delete(id: string, actingUser: UserContext): Promise<void>;
  exists(id: string): Promise<boolean>;
  changePassword(id: string, currentPass: string, newPass: string): Promise<void>;
}