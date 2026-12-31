import { rateLimit } from 'express-rate-limit';

// Mobile networks put many people behind one IP address, so this only needs to stop floods.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in a few minutes' }
});
