import { Response } from 'express';
import { AuthRequest } from '../../types';
import { deleteTaskService } from '../../services/taskService';

export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const task_id = parseInt(req.params.id);
    const user_id = req.user?.id;

    if (!user_id) {
      return res.status(401).json({ error: 'No permission.' });
    }

    const result = await deleteTaskService(task_id, user_id);
    return res.json(result);
  } catch (error: any) {
    console.error(error);
    return res.status(403).json({ error: error.message || 'Error deleting task.' });
  }
};