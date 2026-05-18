import { Response } from 'express';
import { AuthRequest } from '../../types';
import { getEventsService } from '../../services/eventService';

export const getEvents = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const result = await getEventsService(user_id);
    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error fetching events.' });
  }
};