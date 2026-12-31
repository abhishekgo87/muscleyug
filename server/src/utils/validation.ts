import { GOALS, LANGUAGES, Membership, Profile, WorkoutLog } from '../types/database.types';
import { HttpError } from './httpError';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const ID = /^[a-z0-9-]{1,60}$/;
const MAX_WORKOUTS_PER_REQUEST = 50;

type Fields = Record<string, unknown>;

const isObject = (value: unknown): value is Fields =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNumber = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && value >= min && value <= max;

const isInteger = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && isNumber(value, min, max);

const isCalendarDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

/** Postgres cannot store a zero character or half of an emoji. */
export const isStorableText = (value: string): boolean => !value.includes('\0') && value.isWellFormed();

// Outside these years a timestamp is a mistake, and some of them Postgres refuses.
const isSensibleTime = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  const year = new Date(value).getUTCFullYear();
  return year >= 2000 && year <= 2100;
};

export const isEmail = (value: string): boolean => value.length <= 254 && EMAIL.test(value);

const parseMembership = (value: unknown): Membership | null => {
  if (value === null || value === undefined) return null;
  if (
    !isObject(value) ||
    typeof value.gymName !== 'string' ||
    value.gymName.length > 80 ||
    !isStorableText(value.gymName) ||
    !isCalendarDate(value.startDate) ||
    !isCalendarDate(value.endDate) ||
    value.endDate < value.startDate
  ) {
    throw new HttpError(400, 'Gym membership is not valid');
  }
  return { gymName: value.gymName.trim(), startDate: value.startDate, endDate: value.endDate };
};

export const parseProfile = (body: unknown): Profile => {
  if (!isObject(body)) throw new HttpError(400, 'Profile is required');
  const goal = GOALS.find((g) => g === body.goal);
  const language = LANGUAGES.find((l) => l === body.language);
  if (!goal || !language || !isInteger(body.daysPerWeek, 2, 6)) {
    throw new HttpError(400, 'Goal, days per week, or language is not valid');
  }
  return { goal, language, daysPerWeek: body.daysPerWeek, membership: parseMembership(body.membership) };
};

const parseWorkout = (value: unknown): WorkoutLog => {
  const invalid = new HttpError(400, 'Workout is not valid');
  if (
    !isObject(value) ||
    typeof value.id !== 'string' ||
    !UUID.test(value.id) ||
    typeof value.workoutId !== 'string' ||
    !ID.test(value.workoutId) ||
    !isSensibleTime(value.performedAt) ||
    !isInteger(value.durationSeconds, 0, 86400) ||
    !Array.isArray(value.exercises) ||
    value.exercises.length > 40
  ) {
    throw invalid;
  }
  return {
    id: value.id.toLowerCase(),
    workoutId: value.workoutId,
    performedAt: new Date(value.performedAt).toISOString(),
    durationSeconds: value.durationSeconds,
    exercises: value.exercises.map((exercise: unknown) => {
      if (
        !isObject(exercise) ||
        typeof exercise.exerciseId !== 'string' ||
        !ID.test(exercise.exerciseId) ||
        !Array.isArray(exercise.sets) ||
        exercise.sets.length > 30
      ) {
        throw invalid;
      }
      return {
        exerciseId: exercise.exerciseId,
        sets: exercise.sets.map((set: unknown) => {
          if (!isObject(set) || !isInteger(set.reps, 0, 10000) || !isNumber(set.weight, 0, 2000)) throw invalid;
          return { reps: set.reps, weight: set.weight };
        })
      };
    })
  };
};

export const parseWorkouts = (body: unknown): WorkoutLog[] => {
  const list = isObject(body) ? body.workouts : undefined;
  if (!Array.isArray(list) || list.length === 0 || list.length > MAX_WORKOUTS_PER_REQUEST) {
    throw new HttpError(400, `Send 1 to ${MAX_WORKOUTS_PER_REQUEST} workouts`);
  }
  // Postgres rejects an upsert that names the same row twice, so the last copy wins here.
  return [...new Map(list.map(parseWorkout).map((w) => [w.id, w])).values()];
};
