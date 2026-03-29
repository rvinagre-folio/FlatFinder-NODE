import sharp from "sharp";
import { encode } from "blurhash"; 
import { v4 as uuidv4 } from 'uuid';
import { UPLOAD_CONFIG } from "../config/upload.config";
import { IStorageProvider } from "../providers/interfaces/IStorageProvider";
import { ImageMetadata, ImageVariant } from "../types/image";

export interface ProcessedImageResult {
  fileName: string; 
  metadata: ImageMetadata; 
}

export class ImageService {

  constructor(private storageProvider: IStorageProvider) {}

  async processAndSave(fileBuffer: Buffer): Promise<ProcessedImageResult> {
    const fileId = uuidv4();
    const baseFileName = `flat-${fileId}`;
    
    const { data: pixels, info: meta } = await sharp(fileBuffer)
      .resize(32, 32, { fit: 'inside' })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const blurhash = encode(new Uint8ClampedArray(pixels), meta.width, meta.height, 4, 3);

    const variantsData: Record<string, ImageVariant> = {};
    
    const tasks = [
      this.resizeAndUpload(fileBuffer, baseFileName, 'thumb', UPLOAD_CONFIG.SIZES.THUMB),
      this.resizeAndUpload(fileBuffer, baseFileName, 'md', UPLOAD_CONFIG.SIZES.MEDIUM),
      this.resizeAndUpload(fileBuffer, baseFileName, 'lg', UPLOAD_CONFIG.SIZES.LARGE),
    ];

    const results = await Promise.all(tasks);

    results.forEach(res => {
      variantsData[res.suffix] = {
        width: res.width,
        height: res.height,
        sizeBytes: res.size,
        path: res.fileName
      };
    });

    const metadata: ImageMetadata = {
      blurhash,
      originalName: 'uploaded-image',
      mimeType: 'image/webp',
      variants: variantsData as any
    };

    return {
      fileName: baseFileName, 
      metadata
    };
  }

  private async resizeAndUpload(
    buffer: Buffer, 
    baseName: string, 
    suffix: string, 
    width: number
  ) {
    const fileName = `${baseName}-${suffix}.webp`;

    const image = sharp(buffer)
      .resize({ width, fit: 'cover' })
      .webp({ quality: 80 });
      
    const resizedBuffer = await image.toBuffer();
    const metadata = await image.metadata();

    await this.storageProvider.save(resizedBuffer, fileName);

    return {
      suffix: suffix === 'md' ? 'middle' : (suffix === 'lg' ? 'large' : suffix),
      fileName,
      width: metadata.width!,
      height: metadata.height!,
      size: metadata.size!
    };
  }
}