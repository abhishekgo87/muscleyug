import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { WORKOUTS } from '@/data/workouts';
import { confirm } from '@/lib/confirm';
import { useStore } from '@/lib/store';

export const useStartWorkout = () => {
  const { state, t, update } = useStore();

  return async (workoutId: string) => {
    const { active } = state;
    if (active && active.workoutId !== workoutId) {
      const hasSets = active.sets.some((sets) => sets.some((set) => set !== null));
      if (hasSets && !(await confirm(t.replaceActive, t.replace, t.cancel))) return;
    }
    if (active?.workoutId !== workoutId) {
      const { items } = WORKOUTS[workoutId]!;
      update((s) => ({
        ...s,
        active: {
          id: randomUUID(),
          workoutId,
          startedAt: new Date().toISOString(),
          current: 0,
          sets: items.map((item) => Array(item.sets).fill(null)),
          targets: items.map(() => null),
          timer: null,
          lastSetAt: null
        }
      }));
    }
    router.navigate('/workout');
  };
};
