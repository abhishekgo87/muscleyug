import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { EXERCISES } from '@/data/exercises';
import { Goal, Workout } from '@/data/types';
import { daysFor, WORKOUTS } from '@/data/workouts';
import { Strings, WEEKDAYS } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { color, font, space } from '@/lib/theme';
import { applySwaps, logDay, plannedReps, plannedWorkout, weekDays, workoutMinutes } from '@/lib/training';
import { useTodaysWorkout } from '@/lib/useTodaysWorkout';
import { ExerciseThumb } from './ExercisePicture';
import { Button, Card, Row, Txt } from './ui';
import { useStartWorkout } from './useStartWorkout';

const SUGGESTED_DAYS = 5;

const showSeconds = (seconds: number, t: Strings) =>
  seconds % 60 === 0 ? t.shortMinutes(seconds / 60) : t.seconds(seconds);

/** The user's own week, or a suggested one when they look at another goal. A tapped day shows its exercises. */
export const WeekPlan = ({ goal }: { goal: Goal }) => {
  const { state, t } = useStore();
  const startWorkout = useStartWorkout();
  const { today, doneToday } = useTodaysWorkout();
  const [openDay, setOpenDay] = useState<string | null>(null);
  const { language, active, logs } = state;

  const own = state.profile?.goal === goal ? state.profile : null;
  const plan = own ?? { goal, daysPerWeek: Math.min(SUGGESTED_DAYS, Math.max(...daysFor(goal))) };
  const week = weekDays(today);
  const doneOn = new Map(own && logs.map((log) => [logDay(log), log.workoutId]));
  const trainingDays = week.filter((day) => plannedWorkout(plan, day)).length;

  return (
    <Card>
      <View>
        <Txt kind="heading">{own ? t.myWeek : t.suggestedWeek}</Txt>
        <Txt kind="muted">{t.daysAWeek(trainingDays)} · {t.tapDay}</Txt>
      </View>
      <View>
        {week.map((day, i) => {
          // An open workout comes first, as on the Today tab; a finished day shows what was really done.
          const isToday = own !== null && day === today;
          const id = isToday && active ? active.workoutId : (doneOn.get(day) ?? plannedWorkout(plan, day));
          const workout = id ? WORKOUTS[id] : undefined;
          const isOpen = workout !== undefined && day === openDay;
          const name = workout ? workout.title[language] : t.rest;
          const minutes = workout && t.shortMinutes(workoutMinutes(workout));
          const note = isToday && (active ? t.continueWorkout : doneToday ? t.doneToday : t.today);
          return (
            <View key={day} style={[styles.day, isToday && styles.today]}>
              <Pressable
                accessibilityRole={workout ? 'button' : 'text'}
                accessibilityLabel={[WEEKDAYS[language][i], note, name, minutes].filter(Boolean).join(', ')}
                {...(workout && { 'aria-expanded': isOpen })}
                disabled={!workout}
                onPress={() => setOpenDay(isOpen ? null : day)}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Txt style={[styles.dayName, isToday && styles.todayText]}>{WEEKDAYS[language][i]}</Txt>
                <View style={styles.grow}>
                  {note && <Txt style={styles.note}>{note}</Txt>}
                  <Txt style={workout ? styles.name : styles.restName}>{name}</Txt>
                </View>
                {doneOn.has(day) && <Ionicons name="checkmark-circle" size={18} color={color.done} />}
                {minutes && <Txt style={styles.minutes}>{minutes}</Txt>}
                {workout && <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={16} color={color.muted} />}
              </Pressable>
              {isOpen && (
                <View style={styles.details}>
                  <Exercises workout={workout} />
                  <Button label={active?.workoutId === id ? t.continueWorkout : t.startWorkout} onPress={() => startWorkout(id!)} />
                </View>
              )}
            </View>
          );
        })}
      </View>
    </Card>
  );
};

const Exercises = ({ workout }: { workout: Workout }) => {
  const { state, t } = useStore();
  return (
    <>
      {workout.items.map((item, i) => {
        const id = applySwaps(item.exerciseId, state.swaps);
        const reps = plannedReps(item, id);
        const { name, unit } = EXERCISES[id]!;
        const amount = unit === 'seconds' ? showSeconds(reps, t) : unit === 'steps' ? t.stepCount(reps) : String(reps);
        return (
          <Row key={i}>
            <ExerciseThumb id={id} width={60} />
            <Txt style={[styles.grow, styles.exercise]}>{name}</Txt>
            <Txt style={styles.exercise}>{item.sets > 1 ? `${item.sets} × ${amount}` : amount}</Txt>
          </Row>
        );
      })}
      {workout.restSeconds > 0 && <Txt kind="muted">{t.restBetweenSets(showSeconds(workout.restSeconds, t))}</Txt>}
    </>
  );
};

const styles = StyleSheet.create({
  grow: { flex: 1 },
  day: { marginHorizontal: -space.s, paddingHorizontal: space.s, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  today: { backgroundColor: color.raised, borderColor: color.accentText },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 44, paddingVertical: 4 },
  pressed: { opacity: 0.6 },
  dayName: { width: 38, color: color.muted, fontFamily: font.semibold, fontSize: 13 },
  todayText: { color: color.accentText },
  note: { color: color.accentText, fontFamily: font.semibold, fontSize: 12, lineHeight: 19 },
  name: { fontFamily: font.semibold },
  restName: { color: color.muted },
  minutes: { color: color.muted, fontSize: 12 },
  details: { gap: 6, paddingTop: 4, paddingBottom: 12 },
  exercise: { fontSize: 13, lineHeight: 20 }
});
