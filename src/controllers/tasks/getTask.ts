import { Response } from 'express';
import { AuthRequest } from '../../types';
import { getTaskService } from '../../services/taskService';

export const getTask = async (req: AuthRequest, res: Response) => {
  try {
    const task_id = parseInt(req.params.id);
    const user_id = req.user?.id;
    if (!task_id) return res.status(404).json({ error: 'Task not found.' });

    const result = await getTaskService(task_id);
    if (result.author_id !== user_id) {
      return res.status(403).json({ error: 'No permission.' });
    }

    return res.json(result);
  } catch (error: any) {
    return res.status(404).json({ error: error.message || 'Task not found.' });
  }
};