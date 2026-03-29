import multer from "multer";
import { UPLOAD_CONFIG } from "../config/upload.config";
import { AppError } from "../utils/AppError";
import { StatusCodes } from "http-status-codes";

const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: { fileSize: UPLOAD_CONFIG.MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    if (UPLOAD_CONFIG.ALLOWED_MIMES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError('Invalid File Type. Use JPEG, PNG or WebP.', StatusCodes.BAD_REQUEST));
    }
  },
});

export const uploadMiddleware = upload;