import fs from 'fs';
import path from 'path';
import { IStorageProvider } from './interfaces/IStorageProvider';

export class LocalStorageProvider implements IStorageProvider {
  constructor(private uploadFolder: string) {
    if (!fs.existsSync(uploadFolder)) {
      fs.mkdirSync(uploadFolder, { recursive: true });
    }
  }

  async save(file: Buffer, fileName: string): Promise<void> {
    const filePath = path.join(this.uploadFolder, fileName);
    await fs.promises.writeFile(filePath, file);
  }

  async delete(fileName: string): Promise<void> {
    const filePath = path.join(this.uploadFolder, fileName);
    try {
      await fs.promises.unlink(filePath);
    } catch {
     
    }
  }
}