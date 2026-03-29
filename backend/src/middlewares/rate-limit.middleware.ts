import rateLimit from "express-rate-limit";
import { StatusCodes } from "http-status-codes";

export const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, //15 minutos
    max: 100,
    message: {
        status: 'error',
        message: 'Too many requests from this IP. try again in 15 min.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

export const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, //1 hora
    max: 10,
    message: {
        status: 'error',
        message: 'Too many authentication attempts, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});