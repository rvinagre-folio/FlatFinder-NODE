import { prisma } from '../config/prisma'
import { RefreshToken } from '@prisma/client'
import { CreateRefreshTokenDTO, IRefreshTokenRepository } from './interfaces/IRefreshTokenRepository';

export class RefreshTokenRepository implements IRefreshTokenRepository {
  
  async create(data: CreateRefreshTokenDTO): Promise<RefreshToken> {
    return await prisma.refreshToken.create({
      data: {
        userId: data.userId,
        hashedToken: data.hashedToken,
        expiresAt: data.expiresAt,
        revoked: false,
      },
    });
  }

  async findUnrevokedByHash(hashedToken: string): Promise<RefreshToken | null> {
    return await prisma.refreshToken.findFirst({
      where: {
        hashedToken,
        revoked: false,
      },
    });
  }

  async revokeById(id: string): Promise<void> {
    await prisma.refreshToken.update({
      where: { id },
      data: { revoked: true },
    });
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { userId, revoked: false },
      data: { revoked: true },
    });
  }

  async deleteExpired(): Promise<void> {
    await prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() }},
          { revoked: true }
        ],
      },
    });
  }
}