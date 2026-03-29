import { Router } from "express";
import { authController } from '../config/container';
import { authLimiter } from "../middlewares/rate-limit.middleware";

const router = Router();

// REGISTAR USER
router.post('/register', authLimiter, authController.register);

// LOGIN
router.post('/login', authLimiter, authController.login);

// RENOVAR TOKEN DE ACESSO
router.post('/refresh', authController.refresh);

// LOGOUT
router.post('/logout', authController.logout);

export default router;