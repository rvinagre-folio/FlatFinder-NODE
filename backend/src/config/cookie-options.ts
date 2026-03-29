import { CookieOptions } from "express";
import { durationToMilliseconds } from "../utils/time.utils"

export const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge: durationToMilliseconds(process.env.JWT_REFRESH_EXPIRES_IN || '7d')
}