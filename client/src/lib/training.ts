import { EXERCISES } from '../data/exercises';
import { LoggedSet, Membership, Profile, Workout, WorkoutLog } from '../data/types';
import { PLANS } from '../data/workouts';
import { addDays, daysBetween, toDay, weekdayOf } from './dates';

/** The longest gap in any plan is 4 days (Thursday to Monday). */
const MAX_GAP_DAYS = 4;
const SECONDS_PER_SET = 40;

export const plannedWorkout = (profile: Profile, day: string): string | null =>
  PLANS[profile.goal][profile.daysPerWeek]?.[weekdayOf(day)] ?? null;

export const logDay = (log: WorkoutLog): string => toDay(new Date(log.performedAt));

export const workoutMinutes = (workout: Workout): number => {
  const seconds = workout.items.reduce((total, { exerciseId, sets, reps }) => {
    const work = EXERCISES[exerciseId]!.unit === 'seconds' ? reps : SECONDS_PER_SET;
    return total + sets * (work + (sets > 1 ? workout.restSeconds : 0));
  }, 0);
  return Math.max(5, Math.round(seconds / 300) * 5);
};

/** Workout days in a row without a gap longer than any plan has. Rest days never break it. */
export const streak = (logs: WorkoutLog[], today: string): number => {
  const days = [...new Set(logs.map(logDay))].sort().reverse();
  let count = 0;
  let previous = today;
  for (const day of days) {
    if (daysBetween(day, previous) > MAX_GAP_DAYS) break;
    count += 1;
    previous = day;
  }
  return count;
};

export const weekDays = (today: string): string[] => {
  const monday = addDays(today, -weekdayOf(today));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
};

/** `swaps` maps an exercise in the plan straight to the one the user does instead. */
export const applySwaps = (exerciseId: string, swaps: Record<string, string>): string => {
  const chosen = swaps[exerciseId];
  return chosen && EXERCISES[chosen] ? chosen : exerciseId;
};

const EASY_REPS = 12;
const EASY_SECONDS = 30;

/** Five heavy deadlifts are not worth five glute bridges, so light replacements get more reps. */
export const plannedReps = (planned: { exerciseId: string; reps: number }, exerciseId: string): number => {
  const from = EXERCISES[planned.exerciseId]!;
  const to = EXERCISES[exerciseId]!;
  if (from.unit !== to.unit) return to.unit === 'seconds' ? EASY_SECONDS : EASY_REPS;
  return from.weighted && !to.weighted ? Math.max(planned.reps, EASY_REPS) : planned.reps;
};

export const lastSet = (logs: WorkoutLog[], exerciseId: string): LoggedSet | null => {
  let latest: WorkoutLog | null = null;
  for (const log of logs) {
    const did = log.exercises.some((e) => e.exerciseId === exerciseId && e.sets.length > 0);
    if (did && (!latest || log.performedAt > latest.performedAt)) latest = log;
  }
  return latest?.exercises.find((e) => e.exerciseId === exerciseId)?.sets.at(-1) ?? null;
};

export interface WeightProgress {
  exerciseId: string;
  first: number;
  best: number;
}

export const weightProgress = (logs: WorkoutLog[]): WeightProgress[] => {
  const progress = new Map<string, WeightProgress>();
  const oldestFirst = [...logs].sort((a, b) => a.performedAt.localeCompare(b.performedAt));
  for (const { exerciseId, sets } of oldestFirst.flatMap((log) => log.exercises)) {
    const best = Math.max(0, ...sets.map((s) => s.weight));
    if (best === 0 || !EXERCISES[exerciseId]) continue;
    const seen = progress.get(exerciseId);
    if (seen) seen.best = Math.max(seen.best, best);
    else progress.set(exerciseId, { exerciseId, first: best, best });
  }
  return [...progress.values()].sort((a, b) => b.best - b.first - (a.best - a.first) || b.best - a.best);
};

/** 0 means the membership ends today; negative means it has ended. */
export const membershipDaysLeft = (membership: Membership, today: string): number =>
  daysBetween(today, membership.endDate);

export const WARN_DAYS_BEFORE = [7, 3, 0];
