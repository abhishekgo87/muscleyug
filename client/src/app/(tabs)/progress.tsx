import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, StyleSheet, View } from 'react-native';
import { Icon, IconCircle } from '@/components/Icon';
import { MetalNumber } from '@/components/MetalNumber';
import { Ring, RING_INSIDE } from '@/components/Ring';
import { Card, HeroCard, Row, Screen, Txt } from '@/components/ui';
import { exerciseIcon, workoutIcon } from '@/data/areas';
import { EXERCISES } from '@/data/exercises';
import { IconName } from '@/data/icons';
import { WORKOUTS } from '@/data/workouts';
import { showDate } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { color, font, space } from '@/lib/theme';
import { logDay, plannedWorkout, streak, weekDays, weightProgress } from '@/lib/training';
import { useToday } from '@/lib/useToday';

const SHOWN_WEIGHTS = 8;
const SHOWN_WORKOUTS = 30;
const RING = 136;

export default function Progress() {
  const { state, t } = useStore();
  const today = useToday();
  const { logs, language, profile } = state;
  if (!profile) return null;

  const weights = weightProgress(logs).slice(0, SHOWN_WEIGHTS);
  const latest = [...logs].sort((a, b) => b.performedAt.localeCompare(a.performedAt)).slice(0, SHOWN_WORKOUTS);

  const doneDays = new Set(logs.map(logDay));
  const week = weekDays(today);
  const planned = week.filter((day) => plannedWorkout(profile, day)).length;
  const done = week.filter((day) => doneDays.has(day)).length;

  const seconds = logs.filter((l) => week.includes(logDay(l))).reduce((total, l) => total + l.durationSeconds, 0);
  const minutes = Math.round(seconds / 60);

  const numbers: [IconName, number, string][] = [
    ['flame', streak(logs, today), t.inARow],
    ['plan', logs.filter((l) => logDay(l).slice(0, 7) === today.slice(0, 7)).length, t.thisMonth],
    ['gym', logs.length, t.totalWorkouts]
  ];

  return (
    <Screen>
      <Txt kind="title">{t.progress}</Txt>

      <HeroCard>
        <View style={styles.week}>
          <Ring size={RING} progress={Math.min(1, done / planned)}>
            <Image source={require('../../../assets/man.webp')} style={styles.man} />
          </Ring>
          <View style={styles.grow}>
            <Txt style={styles.weekLabel}>{t.thisWeek}</Txt>
            <MetalNumber value={`${done}/${planned}`} size={52} label={t.weekDone(done, planned)} />
            <Txt style={styles.weekText}>{logs.length ? `${minutes} ${t.minutes}` : t.streakZero}</Txt>
          </View>
        </View>
      </HeroCard>

      <View style={styles.numbers}>
        {numbers.map(([icon, value, label]) => (
          <Card key={icon} style={styles.number}>
            <Icon name={icon} size={34} />
            <MetalNumber value={value} size={32} centered />
            <Txt kind="muted" style={styles.numberLabel}>{label}</Txt>
          </Card>
        ))}
      </View>

      <Txt kind="heading">{t.weights}</Txt>
      <Card style={styles.list}>
        {weights.length === 0 && <Empty icon="legs" text={t.weightsEmpty} />}
        {weights.map(({ exerciseId, first, best }, i) => (
          <Row key={exerciseId} style={i > 0 ? styles.nextRow : styles.firstRow}>
            <IconCircle name={exerciseIcon(exerciseId)} size={52} />
            <View style={styles.grow}>
              <Txt style={styles.name}>{EXERCISES[exerciseId]!.name}</Txt>
              <Txt kind="muted">{t.from(first)}</Txt>
            </View>
            <View style={styles.weight}>
              <Txt style={styles.best}>{best} kg</Txt>
              {best > first && <Txt style={styles.gain}>+{Number((best - first).toFixed(2))} kg</Txt>}
            </View>
          </Row>
        ))}
      </Card>

      <Txt kind="heading">{t.history}</Txt>
      <Card style={styles.list}>
        {latest.length === 0 && <Empty icon="flame" text={t.historyEmpty} />}
        {latest.map((log, i) => (
          <Row key={log.id} style={i > 0 ? styles.nextRow : styles.firstRow}>
            <IconCircle name={WORKOUTS[log.workoutId] ? workoutIcon(WORKOUTS[log.workoutId]!) : 'gym'} size={52} />
            <View style={styles.grow}>
              <Txt style={styles.name}>{WORKOUTS[log.workoutId]?.title[language] ?? log.workoutId}</Txt>
              <Txt kind="muted">{showDate(logDay(log))}</Txt>
            </View>
            <Ionicons name="checkmark-circle" size={26} color={color.done} />
          </Row>
        ))}
      </Card>
    </Screen>
  );
}

const Empty = ({ icon, text }: { icon: IconName; text: string }) => (
  <View style={styles.empty}>
    <Icon name={icon} size={56} />
    <Txt kind="muted" style={styles.emptyText}>{text}</Txt>
  </View>
);

const styles = StyleSheet.create({
  grow: { flex: 1 },
  week: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  man: { width: RING * RING_INSIDE, height: RING * RING_INSIDE },
  weekLabel: { color: color.heroLabel, fontFamily: font.semibold, fontSize: 16 },
  weekText: { color: color.heroText },
  numbers: { flexDirection: 'row', gap: space.s },
  number: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  numberLabel: { textAlign: 'center' },
  list: { paddingVertical: 4, gap: 0 },
  firstRow: { paddingVertical: 12, gap: 12 },
  nextRow: { paddingVertical: 12, gap: 12, borderTopWidth: 1, borderTopColor: color.line },
  name: { fontFamily: font.semibold, fontSize: 16 },
  weight: { alignItems: 'flex-end' },
  best: { fontFamily: font.bold, fontSize: 20, lineHeight: 30 },
  gain: { color: color.done, fontFamily: font.semibold, fontSize: 14, lineHeight: 22 },
  empty: { alignItems: 'center', gap: space.s, paddingVertical: space.m },
  emptyText: { textAlign: 'center' }
});
