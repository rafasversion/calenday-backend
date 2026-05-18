import { Response } from 'express';
import { AuthRequest } from '../../types';
import { getEventService } from '../../services/eventService';

export const getEvent = async (req: AuthRequest, res: Response) => {
  try {
    const user_id = req.user?.id;
    if (!user_id) return res.status(401).json({ error: 'No permission.' });

    const event_id = parseInt(req.params.id);
    if (isNaN(event_id)) return res.status(400).json({ error: 'Invalid ID.' });

    const result = await getEventService(event_id);
    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Error fetching event.' });
  }
};