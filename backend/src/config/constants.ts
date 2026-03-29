import { ImageMetadata } from "../types/image";

const useCloud = process.env.USE_CLOUD === 'true';

const cloudBaseUrl = process.env.CLOUD_DEFAULT_IMAGE_BASE_URL || 'http://localhost:9000/flats-images/defaults/default';
const localBaseUrl = process.env.LOCAL_DEFAULT_IMAGE_BASE_URL || '/images/defaults/default';

const defaultBaseUrl = useCloud ? cloudBaseUrl : localBaseUrl;

export const DEFAULT_IMAGE_METADATA: ImageMetadata = {
  blurhash: "LEHV6nWB2yk8pyo0adR*.7kCMdnj", 
  originalName: "default.jpg",
  mimeType: "image/webp",
  variants: {
    thumb: { 
      width: 300, 
      height: 200, 
      sizeBytes: 5000, 
      path: `${defaultBaseUrl}-thumb.webp` 
    },
    middle: { 
      width: 800, 
      height: 533, 
      sizeBytes: 15000, 
      path: `${defaultBaseUrl}-md.webp` 
    },
    large: { 
      width: 1920, 
      height: 1280, 
      sizeBytes: 45000, 
      path: `${defaultBaseUrl}-lg.webp` 
    }
  }
};