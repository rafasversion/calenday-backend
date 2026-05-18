import { Response } from 'express';
import { UploadedFile } from 'express-fileupload';
import path from 'path';
import fs from 'fs';
import { AuthRequest } from '../../types';
import { updateProfileService } from '../../services/userService';

const uploadDir = 'uploads';

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const backendUrl = process.env.BACKEND_URL || '';
    let pictureUrl: string | undefined;

    if (req.files?.user_picture) {
      const file = req.files.user_picture as UploadedFile;
      const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.name)}`;
      const filepath = path.join(uploadDir, filename);
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
      await file.mv(filepath);
      pictureUrl = `${backendUrl}/uploads/${filename}`;
    }

    const result = await updateProfileService(
      user_id,
      req.body.name,
      req.body.email,
      req.body.password,
      pictureUrl,
    );

    return res.json(result);
  } catch (error: any) {
    const isClientError = error.message.includes('already in use') || error.message.includes('least 6 characters');
    const statusCode = isClientError ? 400 : 500;

    return res.status(statusCode).json({ error: error.message || 'Error updating user.' });
  }
};