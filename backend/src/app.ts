import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorMiddleware } from './middlewares/error.middleware';
import path from 'path';
import cookieParser from 'cookie-parser';
import fs from 'fs';

import authRoutes from './routes/auth.routes';
import messageRoutes from './routes/message.routes';
import flatRoutes from './routes/flat.routes';
import userRoutes from './routes/user.routes';
import { globalLimiter } from './middlewares/rate-limit.middleware';

const app = express();

app.set('etag', false);

app.use(helmet({
  crossOriginResourcePolicy: false,
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  // origin: ['http://localhost:5173', 'http://192.168.4.4:5173'],
  credentials: true,              
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'Expires']
}));
app.use(globalLimiter)
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

const imagesPath = path.join(process.cwd(), 'resources', 'flat-img');

if (!fs.existsSync(imagesPath)) {
  fs.mkdirSync(imagesPath, { recursive: true });
}

app.use('/images', express.static(imagesPath));

app.use('/api/auth', authRoutes);      
app.use('/api/messages', messageRoutes);
app.use('/api/flats', flatRoutes);
app.use('/api/users', userRoutes);

app.use(errorMiddleware);

export default app;