import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { createTag } from '../controllers/tags/createTag';
import { getTags } from '../controllers/tags/getTags';
import { deleteTag } from '../controllers/tags/deleteTag';

const router = Router();

router.post('/tag', verifyToken, createTag);
router.get('/tags', verifyToken, getTags);
router.delete('/tag/:id', verifyToken, deleteTag);

export default router;