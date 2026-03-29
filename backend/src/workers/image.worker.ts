import { Worker, Job } from 'bullmq';
import fs from 'fs/promises';
import { redisConnection } from '../config/redis';
import { ImageJobPayload } from '../queues/image.queue';
import { flatService } from '../config/container';
import { socketProxy } from '../services/socket.instance';

export const imageWorker = new Worker<ImageJobPayload>(
    'image-processing',
    async (job: Job<ImageJobPayload>) => {
        const { flatId, userId, tempFilePath, isMain } = job.data;

        try {
            const fileBuffer = await fs.readFile(tempFilePath);
            await flatService.addImage(flatId, userId, fileBuffer, isMain);
            await fs.unlink(tempFilePath);

            return { success: true , flatId };
        } catch (error) {
            console.error(`Error Processing Image of Flat ${flatId}:`, error);
            throw error;
        }
    },
    {
        connection: redisConnection,
        concurrency: 3,
    }
);

imageWorker.on('completed', (job: Job<ImageJobPayload>, returnValue: any) => {
  console.log(`Image Processed. Job ID: ${job.id}`);

  socketProxy.notifyUser(job.data.userId, 'BACKGROUND_TASK_COMPLETED', {
    type: 'IMAGE_UPLOAD',
    status: 'success',
    flatId: returnValue.flatId,
    message: 'Processed Image is available on the ad.',
  });
});

imageWorker.on('failed', (job: Job<ImageJobPayload> | undefined, err: Error) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err.message);

  if (job) {
    socketProxy.notifyUser(job.data.userId, 'BACKGROUND_TASK_FAILED', {
        type: 'IMAGE_UPLOAD',
        status: 'error',
        flatId: job.data.flatId,
        message: 'Error processing image. Try again later.'
    })
  }
});