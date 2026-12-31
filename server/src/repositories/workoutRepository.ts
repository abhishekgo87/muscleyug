import { supabase } from '../config/supabaseClient';
import { WorkoutLog } from '../types/database.types';
import { throwIfError } from './repositoryError';

export const listWorkouts = async (userId: string, limit: number): Promise<WorkoutLog[]> => {
  const { data, error } = await supabase
    .from('workout_logs')
    .select('*')
    .eq('user_id', userId)
    .order('performed_at', { ascending: false })
    .limit(limit);
  throwIfError(error);
  return (data ?? []).map((row) => ({
    id: row.id,
    workoutId: row.workout_id,
    performedAt: new Date(row.performed_at).toISOString(),
    durationSeconds: row.duration_seconds,
    exercises: row.exercises
  }));
};

export const saveWorkouts = async (userId: string, workouts: WorkoutLog[]): Promise<void> => {
  const { error } = await supabase.from('workout_logs').upsert(
    workouts.map((w) => ({
      user_id: userId,
      id: w.id,
      workout_id: w.workoutId,
      performed_at: w.performedAt,
      duration_seconds: w.durationSeconds,
      exercises: w.exercises
    })),
    { onConflict: 'user_id,id' }
  );
  throwIfError(error);
};
