import { Request, Response } from 'express';
import * as accountService from '../services/accountService';
import { parseProfile, parseWorkouts } from '../utils/validation';

export const getMe = async (_req: Request, res: Response) => {
  res.json({ success: true, ...(await accountService.getAccount(res.locals.userId)) });
};

export const putProfile = async (req: Request, res: Response) => {
  await accountService.updateProfile(res.locals.userId, parseProfile(req.body));
  res.json({ success: true });
};

export const deleteMe = async (_req: Request, res: Response) => {
  await accountService.deleteAccount(res.locals.userId);
  res.json({ success: true });
};

export const getWorkouts = async (_req: Request, res: Response) => {
  res.json({ success: true, workouts: await accountService.getWorkouts(res.locals.userId) });
};

export const postWorkouts = async (req: Request, res: Response) => {
  await accountService.addWorkouts(res.locals.userId, parseWorkouts(req.body));
  res.status(201).json({ success: true });
};
