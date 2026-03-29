import cron from 'node-cron';
import { IRefreshTokenRepository } from 'src/repositories/interfaces/IRefreshTokenRepository';

export class TokenCleanupJob {
    constructor(private refreshTokenRepo: IRefreshTokenRepository) {}

    start() {
        cron.schedule('0 3 * * *', async () => {
            console.log('Cleaning Revoked or Expired Tokens.');
            try {
                await this.refreshTokenRepo.deleteExpired();
                console.log('Tokens Cleaned Successfully.')
            } catch (error) {
                console.error('Error Cleaning Tokens: ', error);
            }
        });
    }
}