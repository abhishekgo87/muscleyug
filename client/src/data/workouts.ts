import { Goal, Workout } from './types';

type Item = [exerciseId: string, sets: number, reps: number];

const MIN = 60;
const WARM_UP: Item = ['march', 1, 3 * MIN];
/** These start gently enough to be their own warm-up. */
const GENTLE_STARTS = ['easy-run', 'rowing'];

const workout = (goal: Goal, en: string, hi: string, restSeconds: number, items: Item[]): Workout => ({
  goal,
  title: { en, hi },
  restSeconds,
  items: (GENTLE_STARTS.includes(items[0]![0]) ? items : [WARM_UP, ...items]).map(([exerciseId, sets, reps]) => ({
    exerciseId,
    sets,
    reps
  }))
});

export const WORKOUTS: Record<string, Workout> = {
  // Physique: more exercises, 10-15 reps
  'physique-push': workout('physique', 'Chest, Shoulders, Triceps', 'छाती, कंधे, ट्राइसेप्स', 75, [
    ['bench-press', 4, 10], ['incline-press', 3, 10], ['shoulder-press', 3, 10], ['chest-fly', 3, 12], ['lateral-raise', 3, 15], ['triceps-pushdown', 3, 12]
  ]),
  'physique-pull': workout('physique', 'Back and Biceps', 'पीठ और बाइसेप्स', 75, [
    ['lat-pulldown', 4, 10], ['barbell-row', 3, 10], ['seated-row', 3, 12], ['face-pull', 3, 15], ['biceps-curl', 3, 12], ['hammer-curl', 2, 12]
  ]),
  'physique-legs': workout('physique', 'Legs', 'पैर', 90, [
    ['back-squat', 4, 10], ['romanian-deadlift', 3, 10], ['leg-press', 3, 12], ['leg-curl', 3, 12], ['leg-extension', 3, 15], ['calf-raise', 3, 15]
  ]),
  'physique-arms': workout('physique', 'Shoulders and Arms', 'कंधे और बाजू', 60, [
    ['shoulder-press', 3, 10], ['lateral-raise', 3, 15], ['biceps-curl', 3, 12], ['triceps-pushdown', 3, 12], ['hammer-curl', 3, 12], ['plank', 3, 40]
  ]),
  'physique-upper': workout('physique', 'Upper Body', 'ऊपरी शरीर', 75, [
    ['incline-press', 3, 10], ['seated-row', 3, 10], ['dumbbell-press', 3, 12], ['lat-pulldown', 3, 12], ['lateral-raise', 3, 15]
  ])
};
