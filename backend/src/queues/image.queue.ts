import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis';

export interface ImageJobPayload {
    flatId: string;
    userId: string;
    tempFilePath: string;
    isMain: boolean;
}

export const imageQueue = new Queue<ImageJobPayload>('image-processing', {
    connection: redisConnection,
});