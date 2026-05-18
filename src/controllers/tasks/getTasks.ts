import { Response } from 'express';
import { AuthRequest } from '../../types';
import { getTasksService } from '../../services/taskService';

export const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const total = parseInt(req.query._total as string) || 21;
    const page = parseInt(req.query._page as string) || 1;
    const priority = req.query.priority as 'low' | 'medium' | 'high' | undefined;
    const status = req.query.status as 'todo' | 'doing' | 'done' | undefined;
    const date_start = req.query.date_start as string | undefined;
    const date_end = req.query.date_end as string | undefined;
    const text = req.query.text as string | undefined;

    const result = await getTasksService(user_id, total, page, priority, status, date_start, date_end, text);
    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error fetching tasks.' });
  }
};