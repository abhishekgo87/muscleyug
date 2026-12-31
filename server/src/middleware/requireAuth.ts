import { NextFunction, Request, Response } from 'express';
import { readToken } from '../services/authService';
import { HttpError } from '../utils/httpError';

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');
  res.locals.userId = readToken(token);
  next();
};
