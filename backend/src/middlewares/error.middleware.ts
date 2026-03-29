import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import { AppError } from '../utils/AppError';
import multer from 'multer';

export function errorMiddleware(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error(`[ERROR] ${req.method} ${req.url}:`, error);

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      status: 'error',
      message: error.message,
    });
  }

  if (error instanceof ZodError) {
    const errors = error.issues.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
    }));

    return res.status(StatusCodes.BAD_REQUEST).json({
      status: 'validation_error',
      message: 'Invalid Input Data.',
      errors,
    });
  }

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(StatusCodes.BAD_REQUEST).json({
        status: 'error',
        message: 'File too large. Maximum size allowed is 5MB.',
      });
    }

    return res.status(StatusCodes.BAD_REQUEST).json({
      status: 'error',
      message: error.message,
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      // Violação de Unique Constraint
      const target = (error.meta?.target as string[]) || ['field'];
      return res.status(StatusCodes.CONFLICT).json({
        status: 'error',
        message: `Provided value of ${target.join(', ')} already in use.`,
      });
    }

    if (error.code === 'P2025') {
      // Registo não encontrado
      return res.status(StatusCodes.NOT_FOUND).json({
        status: 'error',
        message: 'Data Not Found.',
      });
    }
  }

  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      status: 'error',
      message: 'Bad JSON on Request Body.',
    });
  }

  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    status: 'error',
    message: 'Internal Server Error.',
  });
}