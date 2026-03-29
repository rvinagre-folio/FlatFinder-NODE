import crypto from 'crypto';
import { User } from '@prisma/client';
import { IUserRepository } from '../repositories/interfaces/IUserRepository';
import { IRefreshTokenRepository } from '../repositories/interfaces/IRefreshTokenRepository';
import {
  IAuthService,
  LoginInput,
  RegisterInput,
  AuthResponse
} from './interfaces/IAuthService';
import { AppError } from '../utils/AppError';
import { StatusCodes } from 'http-status-codes';
import { getFutureDate } from '../utils/time.utils';
import { IHashProvider } from '../providers/interfaces/IHashProvider';
import { ITokenProvider, TokenPair } from '../providers/interfaces/ITokenProvider';

export class AuthService implements IAuthService {

  constructor(
    private userRepository: IUserRepository,
    private refreshTokenRepository: IRefreshTokenRepository,
    private hashProvider: IHashProvider,
    private tokenProvider: ITokenProvider
  ) {}

  async register(data: RegisterInput): Promise<Omit<User, 'passwordHash'>> {

    const passwordHash = await this.hashProvider.generateHash(data.password);
  
    const existingUser = await this.userRepository.findByEmailUnsafe(data.email);

    if (existingUser) {
      if (existingUser.deletedAt) {
        const reactivatedUser = await this.userRepository.update(existingUser.id, {
          email: data.email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          birthDate: new Date(data.birthDate),
          role: 'USER',
          deletedAt: null
        });
        return this.sanitizeUser(reactivatedUser);
      }
      throw new AppError('Email already registered', StatusCodes.CONFLICT);
    }
    
    const newUser = await this.userRepository.create({
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      birthDate: new Date(data.birthDate),
      role: 'USER',
    });

    return this.sanitizeUser(newUser);
  }

  async login(data: LoginInput): Promise<AuthResponse> {
    const user = await this.userRepository.findByEmail(data.email);

    if (!user) {
      throw new AppError('Email or Password Incorrect', StatusCodes.UNAUTHORIZED);
    }

    const passwordMatch = await this.hashProvider.compareHash(data.password, user.passwordHash);
    if(!passwordMatch) {
      throw new AppError('Email or Password Incorrect', StatusCodes.UNAUTHORIZED);
    }

    const tokens = await this.createAndStoreTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...tokens
    }
  }

  async logout(refreshToken: string): Promise<void> {
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const storedToken = await this.refreshTokenRepository.findUnrevokedByHash(tokenHash);
    if (storedToken) {
      await this.refreshTokenRepository.revokeById(storedToken.id);
    }
  }

  async refreshUserToken(oldRefreshToken: string): Promise<AuthResponse> {
    const decodedPayload = this.tokenProvider.verifyRefreshToken(oldRefreshToken);
    
    const tokenHash = crypto.createHash('sha256').update(oldRefreshToken).digest('hex');
    const storedToken = await this.refreshTokenRepository.findUnrevokedByHash(tokenHash);

    if (!storedToken) {
      // Se o token é válido mas já não está na BD (já foi usado ou revogado)
      await this.refreshTokenRepository.revokeAllByUserId(decodedPayload.id);
      throw new AppError('Invalid Session. Please Login Again.', StatusCodes.FORBIDDEN);
    }

    const user = await this.userRepository.findById(decodedPayload.id);
    if (!user) throw new AppError('User not Found', StatusCodes.UNAUTHORIZED);

    await this.refreshTokenRepository.revokeById(storedToken.id);

    const newTokens = await this.createAndStoreTokens(user);

    return {
      user: this.sanitizeUser(user),
      ...newTokens
    }
  }

  private async createAndStoreTokens(user: User): Promise<TokenPair> {
    const tokens = this.tokenProvider.generateTokenPair(user.id, user.role);

    const expiredTime = getFutureDate(process.env.JWT_REFRESH_EXPIRES_IN || '7d');
    const tokenHash = crypto.createHash('sha256').update(tokens.refreshToken).digest('hex');

    await this.refreshTokenRepository.create({
      userId: user.id,
      hashedToken: tokenHash,
      expiresAt: expiredTime,
    });

    return tokens;
  }

  private sanitizeUser(user: User): Omit<User, 'passwordHash'> {
    const { passwordHash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}