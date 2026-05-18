import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { uploadMiddleware } from '../utils/upload';
import { createEvent } from '../controllers/events/createEvent';
import { getEvents } from '../controllers/events/getEvents';
import { getEvent } from '../controllers/events/getEvent';
import { updateEvent } from '../controllers/events/updateEvent';
import { deleteEvent } from '../controllers/events/deleteEvent';
const router = Router();

router.post('/event', verifyToken, uploadMiddleware, createEvent);
router.get('/events', verifyToken, getEvents);
router.get('/event/:id', verifyToken, getEvent);
router.put('/event/:id', verifyToken, updateEvent);
router.delete('/event/:id', verifyToken, deleteEvent);

export default router;