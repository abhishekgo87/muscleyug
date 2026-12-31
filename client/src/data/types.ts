export type Language = 'hi' | 'en';
export type Text = Record<Language, string>;
export type Goal = 'physique' | 'gym' | 'home' | 'hybrid';

export interface Exercise {
  name: string;
  how: Text;
  /** 'seconds' exercises run on a timer; their `reps` are seconds everywhere in the app. */
  unit: 'reps' | 'seconds' | 'steps';
  weighted: boolean;
  /** Offered when the user taps "I can't do this". */
  easier?: string;
}

export interface WorkoutItem {
  exerciseId: string;
  sets: number;
  reps: number;
}

export interface Workout {
  title: Text;
  goal: Goal;
  /** Trains one body part only; listed in its own group. */
  bodyPart?: boolean;
  restSeconds: number;
  items: WorkoutItem[];
}

export interface Profile {
  goal: Goal;
  /** For hybrid this counts gym days only; running days are added on top. */
  daysPerWeek: number;
}

export interface Membership {
  gymName: string;
  startDate: string;
  endDate: string;
}

export interface LoggedSet {
  reps: number;
  weight: number;
}

export interface WorkoutLog {
  id: string;
  workoutId: string;
  performedAt: string;
  durationSeconds: number;
  exercises: { exerciseId: string; sets: LoggedSet[] }[];
}
