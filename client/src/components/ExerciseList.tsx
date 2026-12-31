import { StyleSheet, View } from 'react-native';
import { exerciseIcon } from '@/data/areas';
import { EXERCISES } from '@/data/exercises';
import { Workout } from '@/data/types';
import { useStore } from '@/lib/store';
import { space } from '@/lib/theme';
import { applySwaps, plannedReps } from '@/lib/training';
import { showTime } from '@/lib/useNow';
import { IconCircle } from './Icon';
import { Card, Txt } from './ui';

/** Shows what is coming before the user starts. */
export const ExerciseList = ({ workout }: { workout: Workout }) => {
  const { state, t } = useStore();
  return (
    <Card>
      <Txt kind="heading">{t.whatYouWillDo}</Txt>
      {workout.items.map((item, i) => {
        const id = applySwaps(item.exerciseId, state.swaps);
        const reps = plannedReps(item, id);
        const { unit } = EXERCISES[id]!;
        const amount = unit === 'seconds' ? showTime(reps) : unit === 'steps' ? t.stepCount(reps) : String(reps);
        return (
          <View key={i} style={styles.row}>
            <IconCircle name={exerciseIcon(id)} size={40} />
            <Txt style={styles.name}>{EXERCISES[id]!.name}</Txt>
            <Txt kind="muted">{item.sets > 1 ? `${item.sets} × ${amount}` : amount}</Txt>
          </View>
        );
      })}
    </Card>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: space.s / 2 },
  name: { flex: 1 }
});
