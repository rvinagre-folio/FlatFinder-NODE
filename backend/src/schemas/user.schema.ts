import { z } from 'zod';

export const updateUserSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  role: z.enum(['USER', 'ADMIN']).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "A password atual é obrigatória"),
  newPassword: z.string().min(6, "A nova password deve ter pelo menos 6 caracteres")
});
