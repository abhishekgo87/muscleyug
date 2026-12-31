import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

export const notFound = (_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Not found' });
};

export const errorHandler = (err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) {
    return res.status(err.status).json({ success: false, message: err.message });
  }
  // express.json() marks its own errors (broken JSON, body too large) with a 4xx status.
  const status = (err as { status?: unknown } | null)?.status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    return res.status(status).json({ success: false, message: 'Request could not be read' });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: 'Server error' });
};
