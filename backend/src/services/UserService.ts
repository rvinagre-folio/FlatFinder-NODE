import { IUserRepository } from '../repositories/interfaces/IUserRepository';
import { IUserService, UpdateUserDTO, UserSummary } from './interfaces/IUserService';
import { IFlatService } from './interfaces/IFlatService';
import { AppError } from '../utils/AppError';
import { StatusCodes } from 'http-status-codes';
import { PaginatedResult, UserContext } from './interfaces/IFlatService';
import bcrypt from 'bcryptjs';

export class UserService implements IUserService {
  constructor(
    private userRepository: IUserRepository,
    private flatService: IFlatService
  ) {}

  async findAll(page: number, limit: number): Promise<PaginatedResult<UserSummary>> {
    return await this.userRepository.findAll(page, limit);
  }

  async findById(id: string): Promise<UserSummary | null> {
    const user = await this.userRepository.findUserProfile(id);

    if (!user) {
      throw new AppError('User not Found', StatusCodes.NOT_FOUND);
    }

    return user;

  }

  async update(id: string, actingUser: UserContext, data: UpdateUserDTO): Promise<UserSummary> {
    const targetUser = await this.userRepository.findById(id);
    if (!targetUser) {
      throw new AppError ('User not Found.', StatusCodes.NOT_FOUND);
    }

    if (data.role && actingUser.role !== 'ADMIN') {
       throw new AppError('No permission to update Access Levels.', StatusCodes.FORBIDDEN);
    }

    const isOwner = actingUser.id === id;
    const isAdmin = actingUser.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      throw new AppError('No Permission to execute this action.', StatusCodes.FORBIDDEN);
    }

    const updatedUser = await this.userRepository.update(id, data);

    return {
      id: updatedUser.id,
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      email: updatedUser.email,
      role: updatedUser.role,
      birthDate: updatedUser.birthDate,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
      flatCount: 0
    }
  }

  async changePassword(id: string, currentPass: string, newPass: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError('User not found', StatusCodes.NOT_FOUND);
    }

    const isValid = await bcrypt.compare(currentPass, user.passwordHash);
    if (!isValid) {
      throw new AppError('A password atual está incorreta.', StatusCodes.BAD_REQUEST);
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPass, salt);

    await this.userRepository.update(id, { passwordHash: newHash });
  }

  async delete(id: string, actingUser: UserContext): Promise<void> {
    const targetUser = await this.findById(id);

    const isOwner = actingUser.id === id;
    const isAdmin = actingUser.role === 'ADMIN';

    if (!targetUser) {
      throw new AppError("User not Found", StatusCodes.NOT_FOUND);
    }

    if (!isOwner && !isAdmin) {
      throw new AppError('No Permission to execute this action.', StatusCodes.FORBIDDEN);
    }

    await this.flatService.deleteAllByUserId(id);
    await this.userRepository.delete(id);
  }

  async exists(id: string): Promise<boolean> {
    const user = await this.userRepository.findById(id);
    return !!user;
  }

}