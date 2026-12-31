export interface User {
  id: string;
  name: string;
  email: string;
  password: string | null;
  google_id?: string | null;
  created_at: string;
}

export type SafeUser = Omit<User, 'password' | 'google_id'>;

export const GOALS = ['physique', 'gym', 'home', 'hybrid'] as const;
export const LANGUAGES = ['hi', 'en'] as const;

export interface Membership {
  gymName: string;
  startDate: string;
  endDate: string;
}

export interface Profile {
  goal: (typeof GOALS)[number];
  daysPerWeek: number;
  language: (typeof LANGUAGES)[number];
  membership: Membership | null;
}

export interface LoggedExercise {
  exerciseId: string;
  sets: { reps: number; weight: number }[];
}

export interface WorkoutLog {
  id: string;
  workoutId: string;
  performedAt: string;
  durationSeconds: number;
  exercises: LoggedExercise[];
}
