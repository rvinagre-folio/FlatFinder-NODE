import path from 'path';

export const UPLOAD_CONFIG = {
  
  DESTINATION_FOLDER: path.resolve(__dirname, '..','..','resources', 'flat-img'),

  MAX_FILE_SIZE: Number(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, //5MB
  ALLOWED_MIMES: ['image/jpeg', 'image/png', 'image/webp'],

  SIZES:{
    THUMB: 300,
    MEDIUM: 800,
    LARGE: 1200,
  } as const
};