import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, IconCircle } from '@/components/Icon';
import { Ring } from '@/components/Ring';
import { HeroCard, Screen, Txt } from '@/components/ui';
import { useStartWorkout } from '@/components/useStartWorkout';
import { WeekPlan } from '@/components/WeekPlan';
import { workoutIcon } from '@/data/areas';
import { Goal, Workout } from '@/data/types';
import { WORKOUTS } from '@/data/workouts';
import { GOAL_TEXT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { color, font, glow, radius, space } from '@/lib/theme';
import { workoutMinutes } from '@/lib/training';
import { useTodaysWorkout } from '@/lib/useTodaysWorkout';

const GOALS: Goal[] = ['home', 'gym', 'physique', 'hybrid'];

export default function Workouts() {
  const { state, t } = useStore();
  const { language, active } = state;
  const startWorkout = useStartWorkout();
  const { workoutId: nextId } = useTodaysWorkout();
  const params = useLocalSearchParams<{ goal?: string }>();
  const goal = GOALS.find((g) => g === params.goal) ?? state.profile?.goal ?? 'home';
  const workouts = Object.entries(WORKOUTS).filter(([, workout]) => workout.goal === goal);
  const bodyParts = workouts.filter(([, workout]) => workout.bodyPart);
  const others = workouts.filter(([, workout]) => !workout.bodyPart);

  const row = ([id, workout]: [string, Workout]) => {
    const isNext = id === nextId;
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        onPress={() => startWorkout(id)}
        style={({ pressed }) => [styles.workout, isNext && styles.workoutNext, pressed && styles.pressed]}
      >
        <IconCircle name={workoutIcon(workout)} size={46} />
        <View style={styles.grow}>
          {isNext && <Txt style={styles.nextLabel}>{active ? t.continueWorkout : t.today}</Txt>}
          <Txt style={styles.name}>{workout.title[language]}</Txt>
          <View style={styles.facts}>
            <Fact icon="barbell-outline" text={t.exerciseCount(workout.items.length)} />
            <Fact icon="time-outline" text={t.shortMinutes(workoutMinutes(workout))} />
          </View>
        </View>
        <View style={[styles.play, isNext && styles.playNext]}>
          <Ionicons name="play" size={16} color={isNext ? color.onAccent : color.accentText} style={styles.playIcon} />
        </View>
      </Pressable>
    );
  };

  return (
    <Screen>
      <Txt kind="title">{t.chooseWorkout}</Txt>

      <View style={styles.goals}>
        {GOALS.map((g) => (
          <Pressable
            key={g}
            accessibilityRole="radio"
            aria-checked={g === goal}
            onPress={() => router.setParams({ goal: g })}
            style={[styles.goal, g === goal && styles.goalOn]}
          >
            <Icon name={g} size={30} />
            <Txt numberOfLines={1} style={[styles.goalLabel, g === goal && { color: color.text }]}>
              {GOAL_TEXT[g].name[language]}
            </Txt>
          </Pressable>
        ))}
      </View>

      <HeroCard>
        <View style={styles.hero}>
          <Ring size={88} progress={1} light={0.7}>
            <Icon name={goal} size={44} />
          </Ring>
          <View style={styles.grow}>
            <Txt style={styles.heroName}>{GOAL_TEXT[goal].name[language]}</Txt>
            <Txt style={styles.heroText}>{GOAL_TEXT[goal].about[language]}</Txt>
          </View>
        </View>
      </HeroCard>

      <WeekPlan key={goal} goal={goal} />

      {bodyParts.length > 0 && <Txt kind="heading">{t.byBodyPart}</Txt>}
      {bodyParts.map(row)}
      {bodyParts.length > 0 && <Txt kind="heading">{t.moreWorkouts}</Txt>}
      {others.map(row)}
    </Screen>
  );
}

const Fact = ({ icon, text }: { icon: 'barbell-outline' | 'time-outline'; text: string }) => (
  <View style={styles.fact}>
    <Ionicons name={icon} size={14} color={color.accentText} />
    <Txt kind="muted" style={styles.factText}>{text}</Txt>
  </View>
);

const styles = StyleSheet.create({
  grow: { flex: 1 },
  goals: { flexDirection: 'row', gap: space.s },
  goal: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.surface
  },
  goalOn: { backgroundColor: color.raised, borderColor: color.accentText, boxShadow: glow },
  goalLabel: { color: color.muted, fontFamily: font.semibold, fontSize: 12, lineHeight: 19 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  heroName: { fontFamily: font.bold, fontSize: 22, lineHeight: 34 },
  heroText: { color: color.heroText },
  workout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.surface
  },
  workoutNext: { borderColor: color.accentText, boxShadow: glow },
  pressed: { opacity: 0.6 },
  nextLabel: { color: color.accentText, fontFamily: font.semibold, fontSize: 12, lineHeight: 19 },
  name: { fontFamily: font.semibold, fontSize: 15 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  factText: { fontSize: 12 },
  play: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: color.raised },
  playNext: { backgroundColor: color.accent },
  playIcon: { marginLeft: 2 }
});
