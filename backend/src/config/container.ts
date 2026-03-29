
import { AuthController } from "../controllers/AuthController";
import { AuthService } from "../services/AuthService";
import { RefreshTokenRepository } from "../repositories/RefreshTokenRepository";

import { FlatRepository } from '../repositories/FlatRepository';
import { FlatService } from '../services/FlatService';
import { FlatController } from '../controllers/FlatController';

import { FavoriteRepository } from '../repositories/FavoriteRepository';
import { FavoriteService } from '../services/FavoriteService';
import { FavoriteController } from '../controllers/FavoriteController';

import { UserRepository } from '../repositories/UserRepository';
import { UserService } from '../services/UserService';
import { UserController } from '../controllers/UserController';

import { MessageRepository } from '../repositories/MessageRepository';
import { MessageService } from '../services/MessageService';
import { MessageController } from '../controllers/MessageController';
import { socketProxy } from '../services/socket.instance';

import { authMiddlewareFactory } from "../middlewares/auth.middleware";

import { ImageService } from '../services/ImageService';
import { LocalStorageProvider } from '../providers/LocalStorageProvider';
import { S3StorageProvider } from "../providers/S3StorageProvider";
import { IStorageProvider } from "../providers/interfaces/IStorageProvider";

import { HashProvider } from '../providers/HashProvider';
import { TokenProvider } from '../providers/TokenProvider';
import { UPLOAD_CONFIG } from './upload.config';

const getEnvBase64 = (envVar: string): string => {
  const value = process.env[envVar];
  if (!value) {
    throw new Error(`Env Var ${envVar} undefined!`);
  }
  return Buffer.from(value, 'base64').toString('utf-8');
};

const privateKey = getEnvBase64('JWT_PRIVATE_KEY_BASE64');
const publicKey = getEnvBase64('JWT_PUBLIC_KEY_BASE64');

const hashProvider = new HashProvider();
const tokenProvider = new TokenProvider(privateKey, publicKey);

let storageProvider: IStorageProvider;

if (process.env.USE_CLOUD === 'true') {
  storageProvider = new S3StorageProvider();
  console.log('Cloud Connected.');
} else {
  storageProvider = new LocalStorageProvider(UPLOAD_CONFIG.DESTINATION_FOLDER);
  console.log('Local Storage Connected.');
}

const imageService = new ImageService(storageProvider);

const flatRepository = new FlatRepository();
const favoriteRepository = new FavoriteRepository();
const userRepository = new UserRepository();
const messageRepository = new MessageRepository();
export const refreshTokenRepository = new RefreshTokenRepository();

export const flatService = new FlatService(flatRepository, imageService);
const favoriteService = new FavoriteService(favoriteRepository, flatRepository);
const userService = new UserService(userRepository, flatService);
const messageService = new MessageService(messageRepository, flatRepository, socketProxy);
const authService = new AuthService(userRepository, refreshTokenRepository, hashProvider, tokenProvider);

export const isAuthenticated = authMiddlewareFactory(tokenProvider);

export const authController = new AuthController(authService);
export const flatController = new FlatController(flatService);
export const favoriteController = new FavoriteController(favoriteService);
export const userController = new UserController(userService);
export const messageController = new MessageController(messageService);