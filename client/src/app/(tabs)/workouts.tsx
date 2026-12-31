import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Choice, Screen, Txt } from '@/components/ui';
import { useStartWorkout } from '@/components/useStartWorkout';
import { workoutIcon } from '@/data/areas';
import { Goal } from '@/data/types';
import { WORKOUTS } from '@/data/workouts';
import { GOAL_TEXT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { space } from '@/lib/theme';
import { workoutMinutes } from '@/lib/training';

const GOALS: Goal[] = ['home', 'gym', 'physique', 'hybrid'];

export default function Workouts() {
  const { state, t } = useStore();
  const startWorkout = useStartWorkout();
  const params = useLocalSearchParams<{ goal?: string }>();
  const goal = GOALS.find((g) => g === params.goal) ?? state.profile?.goal ?? 'home';

  return (
    <Screen>
      <Txt kind="title">{t.chooseWorkout}</Txt>
      <View style={styles.chips}>
        {GOALS.map((g) => (
          <Choice
            key={g}
            label={GOAL_TEXT[g].name[state.language]}
            selected={g === goal}
            onPress={() => router.setParams({ goal: g })}
          />
        ))}
      </View>
      <Txt kind="muted">{GOAL_TEXT[goal].about[state.language]}</Txt>
      {Object.entries(WORKOUTS)
        .filter(([, workout]) => workout.goal === goal)
        .map(([id, workout]) => (
          <Choice
            key={id}
            icon={workoutIcon(workout)}
            label={workout.title[state.language]}
            hint={t.exercisesAndTime(workout.items.length, workoutMinutes(workout))}
            selected={state.active?.workoutId === id}
            onPress={() => startWorkout(id)}
          />
        ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s }
});
