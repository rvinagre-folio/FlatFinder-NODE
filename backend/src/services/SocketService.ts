import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { INotificationService } from './interfaces/INotificationService';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { UserPayload } from 'src/utils/types';

const publicKey = fs.readFileSync(path.join(__dirname, '../../keys/public.pem'), 'utf-8');

export class SocketService implements INotificationService {
  private io: Server;

  constructor(httpServer: HttpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: "*", // DOmínio do FrontEnd
        methods: ["GET", "POST"]
      }
    });

    this.setupMiddlewares();
    this.setupConnectionHandler();
  }

  private setupMiddlewares() {
    this.io.use((socket, next) => {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error("Authentication error"));
      }

      try {
        const decoded = jwt.verify(token, publicKey, { algorithms: ['RS256'] }) as UserPayload;
        
        socket.data.userId = decoded.id;
        next();
      } catch (err) {
        next(new Error("Authentication error"));
      }
    });
  }

  private setupConnectionHandler() {
    this.io.on('connection', (socket: Socket) => {
      const userId = socket.data.userId;
      console.log(`User connected: ${userId}`);

      socket.join(userId);

      socket.on('disconnect', () => {
        console.log(`User disconnected: ${userId}`);
      });
    });
  }

  notifyUser(userId: string, type: string, payload: any): void {
    this.io.to(userId).emit(type, payload);
  }
}