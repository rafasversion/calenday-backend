import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { createTask } from '../controllers/tasks/createTask';
import { getTask } from '../controllers/tasks/getTask';
import { getTasks } from '../controllers/tasks/getTasks';
import { updateTask } from '../controllers/tasks/updateTask';
import { deleteTask } from '../controllers/tasks/deleteTask';
import { validate, createTaskSchema } from '../middleware/validation';
import { uploadMiddleware } from '../utils/upload';

const router = Router();

router.post(
  '/task',
  verifyToken,
  uploadMiddleware,
  validate(createTaskSchema),
  createTask
);

router.get('/task', verifyToken, getTasks);
router.get('/task/:id', verifyToken, getTask);
router.put('/task/:id', verifyToken, updateTask);
router.delete('/task/:id', verifyToken, deleteTask);

export default router;