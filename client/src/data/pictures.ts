import { ImageSourcePropType } from 'react-native';

/** Our own renders: the start and the end of each movement, or one picture for a hold. */
export const PICTURES: Record<string, readonly ImageSourcePropType[]> = {
  'back-squat': [require('../../assets/exercises/back-squat-1.webp'), require('../../assets/exercises/back-squat-2.webp')],
  'goblet-squat': [require('../../assets/exercises/goblet-squat-1.webp'), require('../../assets/exercises/goblet-squat-2.webp')],
  'leg-press': [require('../../assets/exercises/leg-press-1.webp'), require('../../assets/exercises/leg-press-2.webp')],
  deadlift: [require('../../assets/exercises/deadlift-1.webp'), require('../../assets/exercises/deadlift-2.webp')],
  'romanian-deadlift': [require('../../assets/exercises/romanian-deadlift-1.webp'), require('../../assets/exercises/romanian-deadlift-2.webp')],
  'leg-curl': [require('../../assets/exercises/leg-curl-1.webp'), require('../../assets/exercises/leg-curl-2.webp')],
  'leg-extension': [require('../../assets/exercises/leg-extension-1.webp'), require('../../assets/exercises/leg-extension-2.webp')],
  'calf-raise': [require('../../assets/exercises/calf-raise-1.webp'), require('../../assets/exercises/calf-raise-2.webp')],
  'bench-press': [require('../../assets/exercises/bench-press-1.webp'), require('../../assets/exercises/bench-press-2.webp')],
  'dumbbell-press': [require('../../assets/exercises/dumbbell-press-1.webp'), require('../../assets/exercises/dumbbell-press-2.webp')],
  'chest-press-machine': [require('../../assets/exercises/chest-press-machine-1.webp'), require('../../assets/exercises/chest-press-machine-2.webp')],
  'incline-press': [require('../../assets/exercises/incline-press-1.webp'), require('../../assets/exercises/incline-press-2.webp')],
  'shoulder-press': [require('../../assets/exercises/shoulder-press-1.webp'), require('../../assets/exercises/shoulder-press-2.webp')],
  'shoulder-press-machine': [require('../../assets/exercises/shoulder-press-machine-1.webp'), require('../../assets/exercises/shoulder-press-machine-2.webp')],
  'lateral-raise': [require('../../assets/exercises/lateral-raise-1.webp'), require('../../assets/exercises/lateral-raise-2.webp')],
  'chest-fly': [require('../../assets/exercises/chest-fly-1.webp'), require('../../assets/exercises/chest-fly-2.webp')],
  'triceps-pushdown': [require('../../assets/exercises/triceps-pushdown-1.webp'), require('../../assets/exercises/triceps-pushdown-2.webp')],
  'pull-up': [require('../../assets/exercises/pull-up-1.webp'), require('../../assets/exercises/pull-up-2.webp')],
  'lat-pulldown': [require('../../assets/exercises/lat-pulldown-1.webp'), require('../../assets/exercises/lat-pulldown-2.webp')],
  'barbell-row': [require('../../assets/exercises/barbell-row-1.webp'), require('../../assets/exercises/barbell-row-2.webp')],
  'face-pull': [require('../../assets/exercises/face-pull-1.webp'), require('../../assets/exercises/face-pull-2.webp')],
  'biceps-curl': [require('../../assets/exercises/biceps-curl-1.webp'), require('../../assets/exercises/biceps-curl-2.webp')],
  'hammer-curl': [require('../../assets/exercises/hammer-curl-1.webp'), require('../../assets/exercises/hammer-curl-2.webp')],
  'bodyweight-squat': [require('../../assets/exercises/bodyweight-squat-1.webp'), require('../../assets/exercises/bodyweight-squat-2.webp')],
  'chair-squat': [require('../../assets/exercises/chair-squat-1.webp'), require('../../assets/exercises/chair-squat-2.webp')],
  'push-up': [require('../../assets/exercises/push-up-1.webp'), require('../../assets/exercises/push-up-2.webp')],
  'knee-push-up': [require('../../assets/exercises/knee-push-up-1.webp'), require('../../assets/exercises/knee-push-up-2.webp')],
  plank: [require('../../assets/exercises/plank-1.webp')],
  'jump-squat': [require('../../assets/exercises/jump-squat-1.webp'), require('../../assets/exercises/jump-squat-2.webp')]
};
