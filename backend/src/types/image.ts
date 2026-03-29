export interface ImageVariant {
  width: number;
  height: number;
  sizeBytes: number;
  path: string; 
}

export interface ImageMetadata {
  blurhash: string;
  originalName: string;
  mimeType: string;
  variants: {
    thumb: ImageVariant;
    middle: ImageVariant;
    large: ImageVariant;
    [key: string]: ImageVariant; // para outros tamanhos no futuro?
  };
}