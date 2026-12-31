import Ionicons from '@expo/vector-icons/Ionicons';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, TextInput, Vibration, View } from 'react-native';
import { Button, Card, Row, Screen, Txt } from '@/components/ui';
import { IconCircle } from '@/components/Icon';
import { exerciseIcon } from '@/data/areas';
import { EXERCISES } from '@/data/exercises';
import { LoggedSet } from '@/data/types';
import { WORKOUTS } from '@/data/workouts';
import { confirm } from '@/lib/confirm';
import { askPermission, setTimerAlert } from '@/lib/reminders';
import { ActiveWorkout, finishWorkout, recordSet, settleTimer, Timer } from '@/lib/state';
import { useStore } from '@/lib/store';
import { color, font, radius, space } from '@/lib/theme';
import { applySwaps, lastSet, plannedReps } from '@/lib/training';
import { showTime, useNow } from '@/lib/useNow';

const WEIGHT_STEP = 2.5;
const LONG_TIMER = 120;
const MAX_VALUE = 999;
/** Runs this long are done with the phone in a pocket, so it is worth asking to send an alert. */
const ALERT_FROM_SECONDS = 300;
const JUST_ENDED_MS = 2000;

const replaceAt = <T,>(list: T[], index: number, value: T): T[] => list.map((item, i) => (i === index ? value : item));

const Stepper = ({ label, value, shown, step, min, onChange }: {
  label: string;
  value: number;
  shown?: string;
  step: number;
  min: number;
  onChange: (value: number) => void;
}) => {
  const { t } = useStore();
  // What is being typed, so "42." is not turned into "42" halfway through.
  const [typed, setTyped] = useState<string | null>(null);

  const type = (text: string) => {
    setTyped(text);
    const number = Number(text.replace(',', '.'));
    if (text.trim() === '' || !Number.isFinite(number)) return;
    const allowed = Math.min(MAX_VALUE, Math.max(min, number));
    onChange(Number.isInteger(step) ? Math.round(allowed) : allowed);
  };

  const stepBy = (amount: number) => {
    // The box keeps focus on Android after this tap, so what was typed must be dropped here.
    setTyped(null);
    onChange(Math.min(Math.max(min, value + amount), shown ? Infinity : MAX_VALUE));
  };

  return (
    <View style={styles.stepper}>
      <Txt kind="muted">{label}</Txt>
      <Row>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${t.less}`}
          style={styles.step}
          onPress={() => stepBy(-step)}
        >
          <Ionicons name="remove" size={26} color={color.text} />
        </Pressable>
        {shown ? (
          <Txt kind="heading">{shown}</Txt>
        ) : (
          <TextInput
            accessibilityLabel={label}
            keyboardType="decimal-pad"
            selectTextOnFocus
            maxLength={6}
            value={typed ?? String(value)}
            onChangeText={type}
            onBlur={() => setTyped(null)}
            style={styles.input}
          />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${t.more}`}
          style={styles.step}
          onPress={() => stepBy(step)}
        >
          <Ionicons name="add" size={26} color={color.text} />
        </Pressable>
      </Row>
    </View>
  );
};

export default function WorkoutScreen() {
  useKeepAwake();
  const { state, t, update } = useStore();
  const leaving = useRef(false);

  const { active, swaps, language, logs } = state;
  const workout = active ? WORKOUTS[active.workoutId] : undefined;
  const timer = active?.timer ?? null;
  const now = useNow(timer !== null);
  const restSeconds = workout?.restSeconds ?? 0;

  useEffect(() => {
    if (!timer || timer.endsAt > now) return;
    if (now - timer.endsAt < JUST_ENDED_MS) Vibration.vibrate(500);
    update((s) => (s.active ? { ...s, active: settleTimer(s.active, restSeconds, now) } : s));
  }, [timer, now, restSeconds, update]);

  const timerName = timer && workout && EXERCISES[applySwaps(workout.items[timer.item]!.exerciseId, swaps)]!.name;
  useEffect(() => {
    setTimerAlert(timer && { endsAt: timer.endsAt, title: t.timerDone, body: timerName ?? '' });
  }, [timer, timerName, t]);

  // Android's back button goes to Today; the workout stays open and can be continued.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      router.dismissTo('/');
      return true;
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!workout && !leaving.current) router.dismissTo('/');
  }, [workout]);

  if (!active || !workout) return null;

  const index = Math.min(active.current, workout.items.length - 1);
  const item = workout.items[index]!;
  const exerciseId = applySwaps(item.exerciseId, swaps);
  const exercise = EXERCISES[exerciseId]!;
  const isTimed = exercise.unit === 'seconds';
  const sets = active.sets[index]!;
  const isLast = index === workout.items.length - 1;
  const target: LoggedSet = active.targets[index] ?? {
    reps: plannedReps(item, exerciseId),
    weight: exercise.weighted ? (lastSet(logs, exerciseId)?.weight ?? 0) : 0
  };

  const change = (edit: (a: ActiveWorkout) => ActiveWorkout) =>
    update((s) => (s.active ? { ...s, active: edit(s.active) } : s));

  const setTarget = (next: LoggedSet) => change((a) => ({ ...a, targets: replaceAt(a.targets, index, next) }));

  const markSet = (setIndex: number, value: LoggedSet | null) =>
    change((a) => recordSet(a, index, setIndex, value, restSeconds, Date.now()));

  const setTimer = (next: Timer | null) => change((a) => ({ ...a, timer: next }));
  const runningSet = timer?.kind === 'work' && timer.item === index ? timer.setIndex : null;
  const secondsLeft = timer ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : 0;

  const pressSet = async (setIndex: number) => {
    if (runningSet !== null) return;
    if (sets[setIndex]) return markSet(setIndex, null);
    if (!isTimed) return markSet(setIndex, target);
    if (target.reps >= ALERT_FROM_SECONDS) await askPermission();
    const seconds = target.reps;
    setTimer({ kind: 'work', item: index, setIndex, seconds, endsAt: Date.now() + seconds * 1000 });
  };

  const finishTimedSet = () => {
    if (runningSet === null || !timer) return;
    const seconds = Math.min(timer.seconds, Math.round(timer.seconds - (timer.endsAt - Date.now()) / 1000));
    if (seconds > 0) markSet(runningSet, { reps: seconds, weight: 0 });
    else setTimer(null);
  };

  const go = (next: number) => change((a) => ({ ...a, current: next, timer: null }));

  const swap = (next: string | null) => {
    update((s) => {
      const { [item.exerciseId]: _old, ...others } = s.swaps;
      const swapped = next ? { ...s.swaps, [item.exerciseId]: next } : others;
      if (!s.active) return { ...s, swaps: swapped };
      return {
        ...s,
        swaps: swapped,
        // Sets of the old exercise do not count for the new one.
        active: {
          ...s.active,
          sets: replaceAt(s.active.sets, index, Array(item.sets).fill(null)),
          targets: replaceAt(s.active.targets, index, null),
          timer: null
        }
      };
    });
  };

  const finish = async () => {
    const anyDone = active.sets.some((list) => list.some((set) => set !== null));
    if (!anyDone && !(await confirm(t.nothingDone, t.leave, t.cancel))) return;
    const allDone = active.sets.every((list) => list.every((set) => set !== null));
    if (anyDone && !allDone && !(await confirm(t.finishEarly, t.finish, t.cancel))) return;
    leaving.current = true;
    update((s) => finishWorkout(s, workout.items.map((i) => applySwaps(i.exerciseId, s.swaps)), new Date()).state);
    if (anyDone) router.replace({ pathname: '/done', params: { id: active.id } });
    else router.dismissTo('/');
  };

  return (
    <Screen>
      <Row>
        <Txt kind="muted">{t.exerciseOf(index + 1, workout.items.length)}</Txt>
        <Pressable accessibilityRole="button" accessibilityLabel={t.close} hitSlop={12} onPress={() => router.dismissTo('/')}>
          <Ionicons name="close" size={28} color={color.text} />
        </Pressable>
      </Row>
      <View style={styles.bar}>
        {workout.items.map((_, i) => {
          const complete = active.sets[i]!.every((set) => set !== null);
          return <View key={i} style={[styles.barPart, i === index && styles.barNow, complete && styles.barDone]} />;
        })}
      </View>

      <View style={styles.title}>
        <IconCircle name={exerciseIcon(exerciseId)} size={72} />
        <Txt kind="title" style={styles.name}>{exercise.name}</Txt>
      </View>
      <Txt>{exercise.how[language]}</Txt>

      <Card>
        <View style={styles.steppers}>
          {exercise.weighted && (
            <Stepper
              key={`weight-${index}-${exerciseId}`}
              label={t.weight}
              value={target.weight}
              step={WEIGHT_STEP}
              min={0}
              onChange={(weight) => setTarget({ ...target, weight })}
            />
          )}
          <Stepper
            key={`reps-${index}-${exerciseId}`}
            label={isTimed ? t.time : exercise.unit === 'steps' ? t.steps : t.reps}
            value={target.reps}
            {...(isTimed && { shown: showTime(target.reps) })}
            step={isTimed ? (target.reps > LONG_TIMER ? 60 : 5) : 1}
            min={isTimed ? 5 : 1}
            onChange={(reps) => setTarget({ ...target, reps })}
          />
        </View>
        {exercise.weighted && target.weight === 0 && <Txt>{t.firstWeight}</Txt>}
        <Txt kind="muted">{isTimed ? t.tapTimer : t.tapSet}</Txt>
        <View style={styles.sets}>
          {sets.map((set, i) => (
            <Pressable
              key={i}
              accessibilityRole="checkbox"
              aria-checked={set !== null}
              accessibilityLabel={t.set(i + 1)}
              onPress={() => pressSet(i)}
              style={[styles.set, set !== null && styles.setDone, runningSet === i && styles.setRunning]}
            >
              {set ? <Ionicons name="checkmark" size={32} color={color.background} /> : <Txt kind="heading">{i + 1}</Txt>}
            </Pressable>
          ))}
        </View>
      </Card>

      {timer?.kind === 'work' && (
        <Card>
          <Txt style={styles.clock}>{showTime(secondsLeft)}</Txt>
          <Button label={t.finishSet} kind="soft" onPress={finishTimedSet} />
        </Card>
      )}
      {timer?.kind === 'rest' && (
        <Card>
          <Row>
            <Txt kind="heading">{t.rest} {showTime(secondsLeft)}</Txt>
            <Button label={t.skip} kind="link" onPress={() => setTimer(null)} />
          </Row>
        </Card>
      )}

      {exercise.easier && <Button label={t.cantDo} kind="soft" onPress={() => swap(exercise.easier!)} />}
      {exerciseId !== item.exerciseId && (
        <Button label={t.useOriginal(EXERCISES[item.exerciseId]!.name)} kind="link" onPress={() => swap(null)} />
      )}

      <View style={styles.bottom}>
        {!isLast && <Button label={t.next} onPress={() => go(index + 1)} />}
        <Button label={t.finish} kind={isLast ? 'main' : 'link'} onPress={finish} />
        {index > 0 && <Button label={t.back} kind="link" onPress={() => go(index - 1)} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 4 },
  barPart: { flex: 1, height: 6, borderRadius: 3, backgroundColor: color.raised },
  title: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { flex: 1, fontSize: 23, lineHeight: 34 },
  barNow: { backgroundColor: color.accentText },
  barDone: { backgroundColor: color.done },
  steppers: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  stepper: { flexGrow: 1, flexBasis: 180 },
  step: { width: 48, height: 48, borderRadius: radius, backgroundColor: color.raised, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, minHeight: 48, padding: 0, color: color.text, fontFamily: font.semibold, fontSize: 19, textAlign: 'center' },
  sets: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  set: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: color.muted, alignItems: 'center', justifyContent: 'center' },
  setDone: { backgroundColor: color.done, borderColor: color.done },
  setRunning: { borderColor: color.accentText },
  clock: { fontFamily: font.bold, fontSize: 50, lineHeight: 66, textAlign: 'center', fontVariant: ['tabular-nums'] },
  bottom: { marginTop: 'auto', gap: space.s }
});
