import { View } from 'react-native';
import { Choice, Screen, Txt } from '@/components/ui';
import { useStartWorkout } from '@/components/useStartWorkout';
import { Goal } from '@/data/types';
import { WORKOUTS } from '@/data/workouts';
import { GOAL_TEXT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { space } from '@/lib/theme';
import { workoutMinutes } from '@/lib/training';

const GOALS: Goal[] = ['home', 'gym', 'physique', 'hybrid'];

export default function Choose() {
  const { state, t } = useStore();
  const startWorkout = useStartWorkout();
  const mine = state.profile?.goal;
  // The user's own kind first, then home, which anyone can do anywhere.
  const goals = [...GOALS].sort((a, b) => Number(b === mine) - Number(a === mine));

  return (
    <Screen top={false}>
      {goals.map((goal) => (
        <View key={goal} style={{ gap: space.s }}>
          <Txt kind="heading">{GOAL_TEXT[goal].name[state.language]}</Txt>
          {Object.entries(WORKOUTS)
            .filter(([, workout]) => workout.goal === goal)
            .map(([id, workout]) => (
              <Choice
                key={id}
                label={workout.title[state.language]}
                hint={t.exercisesAndTime(workout.items.length, workoutMinutes(workout))}
                selected={state.active?.workoutId === id}
                onPress={() => startWorkout(id)}
              />
            ))}
        </View>
      ))}
    </Screen>
  );
}
