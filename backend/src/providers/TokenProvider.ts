import jwt from 'jsonwebtoken';
import { ITokenProvider, TokenPair } from './interfaces/ITokenProvider';
import { UserPayload } from '../utils/types';
import { AppError } from '../utils/AppError';
import { StatusCodes } from 'http-status-codes';

export class TokenProvider implements ITokenProvider {
    private accessExpiresIn: string;
    private refreshExpiresIn: string;

    constructor (private privateKey: string, private publicKey: string) {
        this.accessExpiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
        this.refreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
    }

    generateTokenPair(userId: string, role: string): TokenPair {
        const accessToken = jwt.sign(
            { id: userId, role, type: 'access' },
            this.privateKey,
            { algorithm: 'RS256', expiresIn: this.accessExpiresIn as any }
        );
        
        const refreshToken = jwt.sign(
            { id: userId, type: 'refresh' },
            this.privateKey,
            { algorithm: 'RS256', expiresIn: this.refreshExpiresIn as any }
        );

        return { accessToken, refreshToken };
    }

    verifyRefreshToken(token: string): UserPayload {
        try {
            return jwt.verify(token, this.publicKey, { algorithms: ['RS256'] }) as UserPayload;
        } catch (err) {
            throw new AppError('Invalid or Expired RefreshToken', StatusCodes.FORBIDDEN);
        }
    }

    verifyAccessToken(token: string): UserPayload {
        try {
            return jwt.verify(token, this.publicKey, { algorithms: ['RS256'] }) as UserPayload;
        } catch (err) {
            if (err instanceof jwt.TokenExpiredError) {
                throw new AppError('Expired Token', StatusCodes.UNAUTHORIZED);
            }
        throw new AppError('Invalid Token', StatusCodes.UNAUTHORIZED);
        }
    }
}