import { User, Prisma } from '@prisma/client';
import { PaginatedResult } from 'src/services/interfaces/IFlatService';
import { UserSummary } from 'src/services/interfaces/IUserService';

export interface IUserRepository {
  create(data: Prisma.UserCreateInput): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findByEmailUnsafe(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  findUserProfile(id: string): Promise<UserSummary | null>;
  findAll(page: number, limit: number): Promise<PaginatedResult<UserSummary>>;
  update(id: string, data: Prisma.UserUpdateInput): Promise<User>;
  delete(id: string): Promise<void>;
  restore(id: string): Promise<User>;
}