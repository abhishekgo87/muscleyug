import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Href, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { ExerciseList } from '@/components/ExerciseList';
import { Icon, IconCircle } from '@/components/Icon';
import { MembershipCard } from '@/components/MembershipCard';
import { Button, Card, Row, Screen, Txt } from '@/components/ui';
import { useStartWorkout } from '@/components/useStartWorkout';
import { workoutIcon } from '@/data/areas';
import { IconName } from '@/data/icons';
import { GOAL_TEXT, WEEKDAYS } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { color, font, radius, space } from '@/lib/theme';
import { logDay, plannedWorkout, streak, weekDays, workoutMinutes } from '@/lib/training';
import { useTodaysWorkout } from '@/lib/useTodaysWorkout';

export default function Today() {
  const { state, t } = useStore();
  const startWorkout = useStartWorkout();
  const { today, workoutId, workout, doneToday } = useTodaysWorkout();
  const { profile, language, logs, active } = state;
  if (!profile) return null;

  const doneDays = new Set(logs.map(logDay));
  const inARow = streak(logs, today);
  const week = weekDays(today);
  const planned = week.filter((day) => plannedWorkout(profile, day)).length;
  const done = week.filter((day) => doneDays.has(day)).length;

  const tiles: [IconName, string, Href][] = [
    ['home', GOAL_TEXT.home.name[language], '/workouts?goal=home'],
    ['gym', GOAL_TEXT.gym.name[language], '/workouts?goal=gym'],
    ['physique', GOAL_TEXT.physique.name[language], '/workouts?goal=physique'],
    ['hybrid', GOAL_TEXT.hybrid.name[language], '/workouts?goal=hybrid'],
    ['plan', t.tilePlan, '/plan'],
    ['progress', t.progress, '/progress'],
    ['membership', t.tileMembership, '/membership'],
    ['reminder', t.tileReminder, '/profile']
  ];

  return (
    <Screen>
      <Row>
        <Txt kind="heading">MuscleYug</Txt>
        <View style={styles.streak} accessible accessibilityLabel={inARow ? t.streak(inARow) : t.streakZero}>
          <Icon name="flame" size={22} />
          <Txt style={styles.streakNumber}>{inARow}</Txt>
        </View>
      </Row>

      <LinearGradient colors={['#5A1218', '#2A0B10', '#141416']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.hero}>
        <View style={styles.heroIcon}>
          <Icon name={workout ? workoutIcon(workout) : doneToday ? 'flame' : 'cardio'} size={118} />
        </View>
        <Txt style={styles.heroLabel}>{t.today}</Txt>
        <Txt style={styles.heroTitle}>{workout ? workout.title[language] : doneToday ? t.doneToday : t.restDay}</Txt>
        <Txt style={styles.heroText}>
          {workout ? t.exercisesAndTime(workout.items.length, workoutMinutes(workout)) : doneToday ? t.doneHint : t.restHint}
        </Txt>
        {workoutId ? (
          <Button label={active ? t.continueWorkout : t.startWorkout} onPress={() => startWorkout(workoutId)} />
        ) : (
          <Button label={t.trainAnyway} onPress={() => router.navigate('/workouts')} />
        )}
      </LinearGradient>

      <Card>
        <Row>
          <Txt kind="heading">{t.thisWeek}</Txt>
          <Txt kind="muted">{t.weekDone(done, planned)}</Txt>
        </Row>
        <Row style={styles.week}>
          {week.map((day, i) => {
            const isDone = doneDays.has(day);
            return (
              <View key={day} style={styles.day}>
                <Txt kind="muted" style={day === today && styles.today}>{WEEKDAYS[language][i]}</Txt>
                <View style={[styles.dot, plannedWorkout(profile, day) !== null && styles.planned, isDone && styles.done]}>
                  {isDone && <Ionicons name="checkmark" size={18} color={color.background} />}
                </View>
              </View>
            );
          })}
        </Row>
      </Card>

      <View style={styles.tiles}>
        {tiles.map(([icon, label, href]) => (
          <Pressable key={icon} accessibilityRole="button" style={styles.tile} onPress={() => router.navigate(href)}>
            <IconCircle name={icon} size={68} />
            <Txt numberOfLines={1} style={styles.tileLabel}>{label}</Txt>
          </Pressable>
        ))}
      </View>

      {state.membership && <MembershipCard />}
      {workout && <ExerciseList workout={workout} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: color.raised,
    borderRadius: 22,
    paddingHorizontal: 14,
    height: 40
  },
  streakNumber: { fontFamily: font.bold, fontSize: 17 },
  hero: { borderRadius: radius + 6, padding: space.l - 4, gap: space.s, overflow: 'hidden', borderWidth: 1, borderColor: color.line },
  heroIcon: { alignSelf: 'flex-end', marginBottom: -space.l * 2, marginTop: -space.s },
  heroLabel: { fontFamily: font.semibold, color: '#FFC9CB' },
  heroTitle: { fontFamily: font.bold, fontSize: 30, lineHeight: 46 },
  heroText: { color: '#E4D3D5', marginBottom: space.s },
  week: { gap: 2 },
  day: { alignItems: 'center', gap: space.s / 2 },
  today: { color: color.text, fontFamily: font.bold },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: color.raised },
  planned: { borderWidth: 2, borderColor: color.accentText },
  done: { backgroundColor: color.done, borderColor: color.done },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.m },
  tile: { width: '25%', alignItems: 'center', gap: 6 },
  tileLabel: { fontFamily: font.medium, fontSize: 13, lineHeight: 21, textAlign: 'center' }
});
