import { Response } from 'express';
import { AuthRequest } from '../../types';
import { deleteTagService } from '../../services/tagService';

export const deleteTag = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    const tag_id = parseInt(req.params.id);
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const result = await deleteTagService(tag_id, user_id);
    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error deleting tag.' });
  }
};