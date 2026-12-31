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

const bodyPart = (...details: Parameters<typeof workout>): Workout => ({ ...workout(...details), bodyPart: true });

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
  ]),
  // Gym: a few big lifts, 5-8 reps
  'gym-full-a': workout('gym', 'Full Body A', 'पूरा शरीर A', 120, [
    ['back-squat', 3, 6], ['bench-press', 3, 6], ['barbell-row', 3, 8], ['plank', 3, 30]
  ]),
  'gym-full-b': workout('gym', 'Full Body B', 'पूरा शरीर B', 120, [
    ['deadlift', 3, 5], ['shoulder-press', 3, 8], ['lat-pulldown', 3, 8], ['leg-raise', 3, 10]
  ]),
  'gym-full-c': workout('gym', 'Full Body C', 'पूरा शरीर C', 120, [
    ['leg-press', 3, 8], ['dumbbell-press', 3, 8], ['seated-row', 3, 8], ['farmers-carry', 3, 40]
  ]),
  'gym-upper-a': workout('gym', 'Upper Body A', 'ऊपरी शरीर A', 120, [
    ['bench-press', 4, 6], ['barbell-row', 4, 6], ['shoulder-press', 3, 8], ['biceps-curl', 2, 10]
  ]),
  'gym-lower-a': workout('gym', 'Legs A', 'पैर A', 120, [
    ['back-squat', 4, 6], ['romanian-deadlift', 3, 8], ['calf-raise', 3, 12], ['plank', 3, 30]
  ]),
  'gym-upper-b': workout('gym', 'Upper Body B', 'ऊपरी शरीर B', 120, [
    ['pull-up', 3, 6], ['incline-press', 3, 8], ['seated-row', 3, 8], ['triceps-pushdown', 2, 10]
  ]),
  'gym-lower-b': workout('gym', 'Legs B', 'पैर B', 120, [
    ['deadlift', 3, 5], ['leg-press', 3, 8], ['leg-curl', 3, 10], ['leg-raise', 3, 10]
  ]),
  // Gym, one body part a day. Not part of any weekly plan.
  'gym-chest': bodyPart('gym', 'Chest', 'छाती', 120, [
    ['bench-press', 4, 6], ['incline-press', 3, 8], ['chest-fly', 3, 12], ['push-up', 2, 10]
  ]),
  'gym-back': bodyPart('gym', 'Back', 'पीठ', 120, [
    ['lat-pulldown', 4, 8], ['barbell-row', 3, 8], ['seated-row', 3, 10], ['superman', 3, 12]
  ]),
  'gym-shoulders': bodyPart('gym', 'Shoulders', 'कंधे', 90, [
    ['shoulder-press', 4, 8], ['shoulder-press-machine', 3, 10], ['lateral-raise', 3, 12], ['face-pull', 3, 15]
  ]),
  'gym-thighs': bodyPart('gym', 'Thighs', 'जांघें', 120, [
    ['back-squat', 4, 6], ['romanian-deadlift', 3, 8], ['leg-press', 3, 8], ['leg-curl', 3, 10], ['leg-extension', 3, 12]
  ]),
  'gym-arms': bodyPart('gym', 'Arms', 'बाजू', 60, [
    ['biceps-curl', 3, 10], ['triceps-pushdown', 3, 10], ['hammer-curl', 3, 12], ['farmers-carry', 3, 40]
  ]),
  'gym-abs': bodyPart('gym', 'Abs', 'पेट', 45, [
    ['leg-raise', 3, 10], ['crunch', 3, 15], ['mountain-climber', 3, 30], ['plank', 3, 40]
  ]),
  // Home: no equipment
  'home-legs': workout('home', 'Legs at Home', 'पैरों की exercise, घर पर', 45, [
    ['bodyweight-squat', 3, 15], ['lunge', 3, 12], ['glute-bridge', 3, 15], ['wall-sit', 3, 30], ['calf-raise', 3, 20]
  ]),
  'home-upper': workout('home', 'Chest, Arms and Back at Home', 'छाती, बाजू और पीठ की exercise, घर पर', 45, [
    ['push-up', 3, 10], ['bag-row', 3, 12], ['superman', 3, 12], ['pike-push-up', 2, 8], ['plank', 3, 30]
  ]),
  'home-core': workout('home', 'Stomach and Stamina', 'पेट और स्टैमिना', 30, [
    ['jumping-jack', 3, 40], ['crunch', 3, 15], ['mountain-climber', 3, 30], ['leg-raise', 3, 10], ['plank', 3, 30]
  ]),
  // Home, one body part a day: the 5-day plan
  'home-chest': bodyPart('home', 'Chest', 'छाती', 60, [
    ['push-up', 3, 8], ['close-push-up', 2, 6], ['knee-push-up', 2, 10], ['incline-push-up', 3, 12]
  ]),
  'home-back': bodyPart('home', 'Back', 'पीठ', 45, [
    ['bag-row', 4, 12], ['superman', 3, 12], ['bird-dog', 3, 10], ['glute-bridge', 3, 12]
  ]),
  'home-thighs': bodyPart('home', 'Thighs', 'जांघें', 45, [
    ['bodyweight-squat', 3, 15], ['lunge', 3, 12], ['squat-pulse', 2, 15], ['wall-sit', 3, 30]
  ]),
  'home-shoulders-arms': bodyPart('home', 'Shoulders and Arms', 'कंधे और बाजू', 60, [
    ['pike-push-up', 3, 6], ['chair-dip', 3, 8], ['bag-curl', 3, 12], ['close-push-up', 2, 6]
  ]),
  'home-abs': bodyPart('home', 'Abs', 'पेट', 45, [
    ['leg-raise', 3, 8], ['crunch', 3, 12], ['mountain-climber', 3, 20], ['plank', 3, 20]
  ]),
  // Hybrid: strength plus running
  'hybrid-full': workout('hybrid', 'Full Body Strength', 'पूरे शरीर की ताकत', 120, [
    ['back-squat', 3, 6], ['bench-press', 3, 6], ['lat-pulldown', 3, 8], ['shoulder-press', 2, 8], ['plank', 3, 30]
  ]),
  'hybrid-legs': workout('hybrid', 'Leg Strength', 'पैरों की ताकत', 120, [
    ['back-squat', 4, 6], ['romanian-deadlift', 3, 8], ['lunge', 3, 12], ['calf-raise', 3, 15]
  ]),
  'hybrid-upper': workout('hybrid', 'Upper Body Strength', 'ऊपरी शरीर की ताकत', 90, [
    ['bench-press', 4, 6], ['pull-up', 3, 6], ['shoulder-press', 3, 8], ['barbell-row', 3, 8], ['plank', 3, 40]
  ]),
  'hybrid-power': workout('hybrid', 'Full Body and Jumps', 'पूरा शरीर और जंप', 90, [
    ['box-jump', 3, 5], ['jump-squat', 3, 6], ['deadlift', 3, 5], ['kettlebell-swing', 3, 12], ['farmers-carry', 3, 40]
  ]),
  'hybrid-easy-run': workout('hybrid', 'Easy Run', 'हल्की दौड़', 0, [['easy-run', 1, 25 * MIN]]),
  'hybrid-intervals': workout('hybrid', 'Fast Run Intervals', 'तेज़ दौड़, रुक-रुक कर', 90, [
    ['easy-run', 1, 5 * MIN], ['fast-run', 6, MIN], ['brisk-walk', 1, 5 * MIN]
  ]),
  'hybrid-row': workout('hybrid', 'Rowing and SkiErg', 'रोइंग और SkiErg', 60, [
    ['rowing', 3, 5 * MIN], ['ski-erg', 3, 2 * MIN]
  ]),
  'hybrid-circuit': workout('hybrid', 'Race Circuit', 'रेस सर्किट', 60, [
    ['rowing', 1, 4 * MIN], ['sled-push', 3, 30], ['burpee-broad-jump', 3, 8], ['farmers-carry', 3, 60], ['sandbag-lunge', 3, 12], ['wall-ball', 3, 12]
  ])
};

type Week = readonly (string | null)[];

const spread: Record<number, readonly number[]> = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5]
};

const week = (...workoutIds: string[]): Week => {
  const days: (string | null)[] = Array(7).fill(null);
  spread[workoutIds.length]!.forEach((day, i) => (days[day] = workoutIds[i]!));
  return days;
};

/** Monday first. The key is the number of days the user picked. */
export const PLANS: Record<Goal, Record<number, Week>> = {
  physique: {
    3: week('physique-push', 'physique-pull', 'physique-legs'),
    4: week('physique-push', 'physique-pull', 'physique-legs', 'physique-arms'),
    5: week('physique-push', 'physique-pull', 'physique-legs', 'physique-upper', 'physique-legs'),
    6: week('physique-push', 'physique-pull', 'physique-legs', 'physique-push', 'physique-pull', 'physique-legs')
  },
  gym: {
    2: week('gym-full-a', 'gym-full-b'),
    3: week('gym-full-a', 'gym-full-b', 'gym-full-c'),
    4: week('gym-upper-a', 'gym-lower-a', 'gym-upper-b', 'gym-lower-b')
  },
  home: {
    3: week('home-legs', 'home-upper', 'home-core'),
    4: week('home-legs', 'home-upper', 'home-core', 'home-legs'),
    5: week('home-chest', 'home-back', 'home-thighs', 'home-shoulders-arms', 'home-abs'),
    6: week('home-legs', 'home-upper', 'home-core', 'home-legs', 'home-upper', 'home-core')
  },
  // Jumps need about 48 hours between them, so hybrid-power is never the day before Saturday.
  hybrid: {
    2: ['hybrid-full', 'hybrid-easy-run', null, 'hybrid-power', null, 'hybrid-intervals', null],
    3: ['hybrid-legs', 'hybrid-easy-run', 'hybrid-power', null, 'hybrid-upper', 'hybrid-intervals', null],
    4: ['hybrid-legs', 'hybrid-upper', 'hybrid-easy-run', 'hybrid-power', 'hybrid-upper', 'hybrid-intervals', null]
  }
};

export const daysFor = (goal: Goal): number[] => Object.keys(PLANS[goal]).map(Number);
