import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import { registerUser } from '../controllers/users/register';
import { getProfile } from '../controllers/users/getProfile';
import { updateProfile } from '../controllers/users/updateProfile';
import { deleteProfile } from '../controllers/users/deleteProfile';
import { validate, registerSchema, updateProfileSchema } from '../middleware/validation';

const router = Router();

router.post('/user/register', validate(registerSchema), registerUser);
router.get('/user', verifyToken, getProfile);

router.put(
  '/user',
  verifyToken,
  updateProfile
);

router.delete('/user', verifyToken, deleteProfile);

export default router;