import { Response } from 'express';
import { UploadedFile } from 'express-fileupload';
import path from 'path';
import fs from 'fs';
import { AuthRequest } from '../../types';
import { createTaskService } from '../../services/taskService';

const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const {
      title, description, date_start, date_end,
      priority, status, tag_ids,
      notify_at
    } = req.body;
    if (!title || !date_start || !date_end) {
      return res.status(422).json({ error: 'title, date_start and date_end are required.' });
    }

    let files: UploadedFile[] = [];
    if (req.files?.attachments) {
      const raw = req.files.attachments;
      files = Array.isArray(raw) ? raw : [raw];
    }

    if (files.length > 5) {
      return res.status(422).json({ error: 'Maximum of 5 attachments.' });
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

    const parsedTags = tag_ids ? JSON.parse(tag_ids) : [];
    const result = await createTaskService(
      user_id, title, description,
      date_start, date_end, priority, status,
      savedFiles, parsedTags, notify_at
    );

    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error creating task.' });
  }
};