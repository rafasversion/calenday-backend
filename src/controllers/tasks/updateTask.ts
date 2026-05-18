import { Response } from 'express';
import { AuthRequest } from '../../types';
import { updateTaskService } from '../../services/taskService';

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    const task_id = parseInt(req.params.id);
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const result = await updateTaskService(task_id, user_id, req.body);
    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error updating task.' });
  }
};