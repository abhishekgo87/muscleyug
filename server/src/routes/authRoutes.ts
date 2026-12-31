import express from 'express';
import { googleLogin, signupUser } from '../controllers/authController';
import { authLimiter } from '../middleware/rateLimit';

const router = express.Router();

router.use(authLimiter);
router.post('/signup', signupUser);
router.post('/google', googleLogin);

export default router;
