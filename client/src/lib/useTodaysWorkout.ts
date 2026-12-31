import { WORKOUTS } from '@/data/workouts';
import { useStore } from './store';
import { logDay, plannedWorkout } from './training';
import { useToday } from './useToday';

/** The open workout, or the planned one if nothing has been done today. */
export const useTodaysWorkout = () => {
  const { state } = useStore();
  const today = useToday();
  const { profile, active, logs } = state;
  const doneToday = logs.some((log) => logDay(log) === today);
  const workoutId = active?.workoutId ?? (doneToday || !profile ? null : plannedWorkout(profile, today));
  return { today, doneToday, workoutId, workout: workoutId ? WORKOUTS[workoutId] : undefined };
};
