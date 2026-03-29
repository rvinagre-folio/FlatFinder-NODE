import bcrypt from 'bcryptjs';
import { IHashProvider } from './interfaces/IHashProvider';

export class HashProvider implements IHashProvider {
    private saltRounds: number;

    constructor() {
        this.saltRounds = parseInt(process.env.SALT_ROUNDS || '10', 10);
    }

    async generateHash(payload: string): Promise<string> {
        const salt = await bcrypt.genSalt(this.saltRounds);
        return await bcrypt.hash(payload, salt);
    }

    async compareHash(payload: string, hashed: string): Promise<boolean> {
        return await bcrypt.compare(payload, hashed);
    }
}