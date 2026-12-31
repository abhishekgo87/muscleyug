import { IconName } from './icons';
import { Workout } from './types';

/** What each exercise trains; it decides the icon. Every exercise is listed once. */
export const AREAS = {
  legs: [
    'back-squat', 'goblet-squat', 'leg-press', 'deadlift', 'romanian-deadlift', 'leg-curl', 'leg-extension', 'calf-raise',
    'bodyweight-squat', 'chair-squat', 'lunge', 'glute-bridge', 'wall-sit', 'glute-hold', 'squat-pulse', 'step-up',
    'kettlebell-swing', 'sandbag-lunge', 'wall-ball'
  ],
  push: [
    'bench-press', 'dumbbell-press', 'chest-press-machine', 'incline-press', 'chest-fly',
    'push-up', 'knee-push-up', 'incline-push-up', 'close-push-up'
  ],
  shoulders: ['shoulder-press', 'shoulder-press-machine', 'lateral-raise', 'pike-push-up'],
  pull: ['pull-up', 'lat-pulldown', 'barbell-row', 'seated-row', 'face-pull', 'bag-row'],
  arms: ['triceps-pushdown', 'biceps-curl', 'hammer-curl', 'farmers-carry', 'chair-dip', 'bag-curl'],
  abs: ['crunch', 'leg-raise', 'dead-bug'],
  core: ['superman', 'bird-dog', 'plank', 'knee-plank'],
  cardio: ['mountain-climber', 'jumping-jack', 'march', 'sled-push', 'step-back-burpee', 'rowing', 'ski-erg'],
  hybrid: ['easy-run', 'fast-run', 'brisk-walk', 'incline-walk'],
  jump: ['jump-squat', 'box-jump', 'burpee-broad-jump']
} satisfies Partial<Record<IconName, string[]>>;

const ICON_OF = new Map(Object.entries(AREAS).flatMap(([icon, ids]) => ids.map((id) => [id, icon as IconName] as const)));

export const exerciseIcon = (exerciseId: string): IconName => ICON_OF.get(exerciseId) ?? 'gym';

/** The first exercise after the warm-up says best what the workout is about. */
export const workoutIcon = (workout: Workout): IconName =>
  exerciseIcon((workout.items.find((item) => item.exerciseId !== 'march') ?? workout.items[0]!).exerciseId);
