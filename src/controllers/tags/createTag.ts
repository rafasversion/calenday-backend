import { Response } from 'express';
import { AuthRequest } from '../../types';
import { createTagService } from '../../services/tagService';

export const createTag = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const { name, color } = req.body;
    if (!name) return res.status(422).json({ error: 'Tag name is required.' });

    const result = await createTagService(user_id, name, color);
    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error creating tag.' });
  }
};