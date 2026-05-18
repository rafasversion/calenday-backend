import { Response } from 'express';
import { UploadedFile } from 'express-fileupload';
import path from 'path';
import fs from 'fs';
import { AuthRequest } from '../../types';
import { createEventService } from '../../services/eventService';

const uploadDir = 'uploads';

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

export const createEvent = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const { title, description, date_start, date_end, location, recurrence, color, notify_at } = req.body;

    if (!title || !date_start) {
      return res.status(422).json({ error: 'title and date_start are required.' });
    }

    let files: UploadedFile[] = [];
    if (req.files?.attachments) {
      const raw = req.files.attachments;
      files = Array.isArray(raw) ? raw : [raw];
    }

    const backendUrl = process.env.BACKEND_URL || '';
    const savedFiles = await Promise.all(
      files.map(async (file) => {
        const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.name)}`;
        const filepath = path.join(uploadDir, filename);
        await file.mv(filepath);
        return {
          url: `${backendUrl}/uploads/${filename}`,
          mimetype: file.mimetype,
        };
      })
    );

    const result = await createEventService(
      user_id,
      title,
      description,
      date_start,
      date_end,
      location,
      recurrence,
      color,
      notify_at,
      savedFiles
    );

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error creating event.' });
  }
};