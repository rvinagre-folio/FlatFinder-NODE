import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { IStorageProvider } from './interfaces/IStorageProvider';

export class S3StorageProvider implements IStorageProvider {
    private client: S3Client;
    private bucketName: string;
    private endpoint: string;

    constructor() {
        this.bucketName = process.env.AWS_S3_BUCKET || 'flats-images';
        this.endpoint = process.env.AWS_S3_ENDPOINT || 'http://localhost:9000';

        this.client = new S3Client ({
            region: process.env.AWS_REGION || 'us-east-1',
            endpoint: this.endpoint,
            forcePathStyle: true,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'minioadmin',
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'minioadmin',
            }
        });
    }

    async save(file: Buffer, path: string): Promise<string> {
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: path,
            Body: file,
            ContentType: 'image/webp',
            CacheControl: 'public, max-age=31536000, immutable',
        });

        await this.client.send(command);

        return `${this.endpoint}/${this.bucketName}/${path}`;
    }

    async delete(path: string): Promise<void> {
        const command = new DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: path,
        });

        await this.client.send(command);
    }
}