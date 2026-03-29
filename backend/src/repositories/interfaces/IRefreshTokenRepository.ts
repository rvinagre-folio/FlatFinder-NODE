import RefreshToken from '@prisma/client';

export interface CreateRefreshTokenDTO {
  userId: string;
  hashedToken: string;
  expiresAt: Date;
}

export interface IRefreshTokenRepository {
  create(data: CreateRefreshTokenDTO): Promise<RefreshToken>;
  findUnrevokedByHash(hashedToken: string): Promise<RefreshToken | null>;
  revokeById(id: string): Promise<void>;
  revokeAllByUserId(userId: string): Promise<void>
  deleteExpired(): Promise<void>;
}