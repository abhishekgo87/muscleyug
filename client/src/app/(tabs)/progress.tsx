import { StyleSheet, View } from 'react-native';
import { Card, Row, Screen, Txt } from '@/components/ui';
import { EXERCISES } from '@/data/exercises';
import { WORKOUTS } from '@/data/workouts';
import { showDate } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { color, space } from '@/lib/theme';
import { logDay, streak, weightProgress } from '@/lib/training';
import { useToday } from '@/lib/useToday';

const SHOWN_WEIGHTS = 8;
const SHOWN_WORKOUTS = 30;

export default function Progress() {
  const { state, t } = useStore();
  const today = useToday();
  const { logs, language } = state;
  const weights = weightProgress(logs).slice(0, SHOWN_WEIGHTS);
  const latest = [...logs].sort((a, b) => b.performedAt.localeCompare(a.performedAt)).slice(0, SHOWN_WORKOUTS);
  const numbers: [number, string][] = [
    [streak(logs, today), t.inARow],
    [logs.filter((l) => logDay(l).slice(0, 7) === today.slice(0, 7)).length, t.thisMonth],
    [logs.length, t.totalWorkouts]
  ];

  return (
    <Screen>
      <Txt kind="title">{t.progress}</Txt>
      <Card>
        <View style={styles.numbers}>
          {numbers.map(([value, label]) => (
            <View key={label} style={styles.number}>
              <Txt style={styles.value}>{value}</Txt>
              <Txt kind="muted">{label}</Txt>
            </View>
          ))}
        </View>
      </Card>

      <Txt kind="heading">{t.weights}</Txt>
      <Card>
        {weights.length === 0 && <Txt kind="muted">{t.weightsEmpty}</Txt>}
        {weights.map(({ exerciseId, first, best }) => (
          <Row key={exerciseId}>
            <View style={styles.grow}>
              <Txt>{EXERCISES[exerciseId]!.name}</Txt>
              <Txt kind="muted">{t.from(first)}</Txt>
            </View>
            <Txt kind="heading" style={best > first && { color: color.done }}>{best} kg</Txt>
          </Row>
        ))}
      </Card>

      <Txt kind="heading">{t.history}</Txt>
      <Card>
        {latest.length === 0 && <Txt kind="muted">{t.historyEmpty}</Txt>}
        {latest.map((log) => (
          <Row key={log.id}>
            <Txt style={styles.grow}>{WORKOUTS[log.workoutId]?.title[language] ?? log.workoutId}</Txt>
            <Txt kind="muted">{showDate(logDay(log))}</Txt>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  numbers: { flexDirection: 'row', gap: space.m },
  number: { flex: 1 },
  value: { fontSize: 34, lineHeight: 44, fontWeight: '800' },
  grow: { flex: 1 }
});
