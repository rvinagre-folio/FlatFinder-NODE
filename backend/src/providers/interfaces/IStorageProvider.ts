export interface IStorageProvider {
  save(file: Buffer, path: string): Promise<void | string>;
  delete(path: string): Promise<void>;
}
