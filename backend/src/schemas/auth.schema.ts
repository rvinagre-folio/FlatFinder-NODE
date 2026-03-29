import { z } from 'zod';

export const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  birthDate: z.string().date('Invalid Date Format: use YYYY-MM-DD'),
});

export const loginSchema = z.object({
  email: z.string(),
  password: z.string(),
});