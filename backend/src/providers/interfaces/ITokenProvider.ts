import { UserPayload } from "src/utils/types";

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}

export interface ITokenProvider {
    generateTokenPair(userId: string, role: string): TokenPair;
    verifyRefreshToken(token: string): UserPayload;
    verifyAccessToken(token:string): UserPayload;
}