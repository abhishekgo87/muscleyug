import { getProfile, saveProfile } from '../repositories/profileRepository';
import { FOREIGN_KEY_VIOLATION, RepositoryError } from '../repositories/repositoryError';
import { deleteUser, findUserById } from '../repositories/userRepository';
import { listWorkouts, saveWorkouts } from '../repositories/workoutRepository';
import { Profile, WorkoutLog } from '../types/database.types';
import { HttpError } from '../utils/httpError';
import { createToken } from './authService';
import { toSafeUser } from './userService';

const HISTORY_LIMIT = 500;

/** A token can outlive its account. Saving for a deleted account must ask for a new login. */
const forExistingUser = async (save: Promise<void>): Promise<void> => {
  try {
    await save;
  } catch (err) {
    if (err instanceof RepositoryError && err.code === FOREIGN_KEY_VIOLATION) {
      throw new HttpError(401, 'Please log in again');
    }
    throw err;
  }
};

export const getAccount = async (userId: string) => {
  const user = await findUserById(userId);
  if (!user) throw new HttpError(401, 'Please log in again');
  // A fresh token on every visit keeps active users logged in.
  return { user: toSafeUser(user), profile: await getProfile(userId), token: createToken(userId) };
};

export const updateProfile = (userId: string, profile: Profile) => forExistingUser(saveProfile(userId, profile));

export const deleteAccount = (userId: string) => deleteUser(userId);

export const getWorkouts = (userId: string) => listWorkouts(userId, HISTORY_LIMIT);

export const addWorkouts = (userId: string, workouts: WorkoutLog[]) =>
  forExistingUser(saveWorkouts(userId, workouts));
