import 'dotenv/config'
import http from 'http';
import app from './app';
import { SocketService } from './services/SocketService';
import { prisma } from './config/prisma';
import { socketProxy } from './services/socket.instance';
import { RefreshTokenRepository } from './repositories/RefreshTokenRepository';
import { TokenCleanupJob } from './jobs/TokenCleanupJob';
import { refreshTokenRepository } from './config/container';
import './workers/image.worker';

const PORT = process.env.PORT || 3000;

async function main() {
  try {
    await prisma.$connect();
    console.log('Database connected...');
    
    // const refreshTokenRepo = new RefreshTokenRepository();
    // await refreshTokenRepo.deleteExpired();
    // console.log('Expired tokens cleaned up.');
    const cleanupJob = new TokenCleanupJob(refreshTokenRepository);
    cleanupJob.start();
    console.log('Background Jobs Initialized.')


    const server = http.createServer(app);

    const socketServiceReal = new SocketService(server);
    socketProxy.setService(socketServiceReal);

    server.listen(PORT, () => {
      console.log('Server running on port: ', PORT);
    });

    const shutdown = async () => {
      console.log('Shutting down Server...');

      server.close(() => {
        console.log('HTTP server closed.');
      });

      await prisma.$disconnect();
      console.log('Prisma Disconnected.');

      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (error) {
    console.error('Error starting server: ', error);
    process.exit(1);
  }
}

main();