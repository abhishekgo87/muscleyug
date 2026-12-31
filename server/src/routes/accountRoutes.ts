import express from 'express';
import { deleteMe, getMe, getWorkouts, postWorkouts, putProfile } from '../controllers/accountController';
import { requireAuth } from '../middleware/requireAuth';

const router = express.Router();

router.use(requireAuth);
router.get('/', getMe);
router.delete('/', deleteMe);
router.put('/profile', putProfile);
router.get('/workouts', getWorkouts);
router.post('/workouts', postWorkouts);

export default router;
