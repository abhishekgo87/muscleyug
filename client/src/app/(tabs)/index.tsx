import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MembershipCard } from '@/components/MembershipCard';
import { Button, Card, Row, Screen, Txt } from '@/components/ui';
import { useStartWorkout } from '@/components/useStartWorkout';
import { WORKOUTS } from '@/data/workouts';
import { toDay } from '@/lib/dates';
import { WEEKDAYS } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { color, space } from '@/lib/theme';
import { logDay, plannedWorkout, streak, weekDays, workoutMinutes } from '@/lib/training';
import { useToday } from '@/lib/useToday';

export default function Today() {
  const { state, t } = useStore();
  const startWorkout = useStartWorkout();
  const today = useToday();
  const { profile, language, logs, active } = state;
  if (!profile) return null;

  const doneDays = new Set(logs.map(logDay));
  const inARow = streak(logs, today);
  const doneToday = doneDays.has(today);
  const workoutId = active?.workoutId ?? (doneToday ? null : plannedWorkout(profile, today));
  const workout = workoutId ? WORKOUTS[workoutId] : undefined;

  return (
    <Screen>
      <Row>
        <Txt kind="title">{t.today}</Txt>
        <Txt kind="muted" style={styles.streak}>{inARow ? t.streak(inARow) : t.streakZero}</Txt>
      </Row>

      <Row>
        {weekDays(today).map((day, i) => {
          const done = doneDays.has(day);
          const planned = plannedWorkout(profile, day) !== null;
          return (
            <View key={day} style={styles.day}>
              <Txt kind="muted" style={day === today && { color: color.accent, fontWeight: '700' }}>
                {WEEKDAYS[language][i]}
              </Txt>
              <View style={[styles.dot, planned && styles.planned, done && styles.done]}>
                {done && <Ionicons name="checkmark" size={18} color={color.background} />}
              </View>
            </View>
          );
        })}
      </Row>

      {workout && workoutId ? (
        <Card>
          <Txt kind="title">{workout.title[language]}</Txt>
          <Txt kind="muted">{t.exercisesAndTime(workout.items.length, workoutMinutes(workout))}</Txt>
          <Button label={active ? t.continueWorkout : t.startWorkout} onPress={() => startWorkout(workoutId)} />
          <Button label={t.otherWorkout} kind="link" onPress={() => router.push('/choose')} />
        </Card>
      ) : (
        <Card>
          <Txt kind="title">{doneToday ? t.doneToday : t.restDay}</Txt>
          <Txt kind="muted">{doneToday ? t.doneHint : t.restHint}</Txt>
          <Button label={t.trainAnyway} kind="soft" onPress={() => router.push('/choose')} />
        </Card>
      )}

      {(profile.goal !== 'home' || state.membership) && <MembershipCard />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  streak: { flexShrink: 1, textAlign: 'right' },
  day: { alignItems: 'center', gap: space.s / 2 },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  planned: { borderWidth: 2, borderColor: color.accent },
  done: { backgroundColor: color.done, borderColor: color.done }
});
