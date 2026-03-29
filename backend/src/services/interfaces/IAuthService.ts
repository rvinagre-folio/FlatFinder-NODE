import { User } from '@prisma/client';

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  birthDate: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'passwordHash'>;
  accessToken: string;
  refreshToken: string;
}

export interface IAuthService {
  register(data: RegisterInput): Promise<Omit<User, 'passwordHash'>>;
  login(data: LoginInput): Promise<AuthResponse>;
  logout(refreshToken: string): Promise<void>;
  refreshUserToken(oldRefreshToken: string): Promise<AuthResponse>;
}