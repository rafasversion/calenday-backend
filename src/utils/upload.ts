import fileUpload from 'express-fileupload';
import fs from 'fs';
import path from 'path';

const uploadDir = path.join(__dirname, '../../uploads/tmp');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export const uploadMiddleware = fileUpload({
  limits: { fileSize: 100 * 1024 * 1024 },
  useTempFiles: true,
  tempFileDir: uploadDir,
  abortOnLimit: true,
  createParentPath: true,
});