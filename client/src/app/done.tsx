import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { ComponentRef, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { LoginButton } from '@/components/LoginButton';
import { Button, Card, Screen, Txt } from '@/components/ui';
import { WORKOUTS } from '@/data/workouts';
import { LOGIN_AVAILABLE } from '@/lib/config';
import { tell } from '@/lib/confirm';
import { toDay } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { workoutIcon } from '@/data/areas';
import { Icon } from '@/components/Icon';
import { color, font, radius, space } from '@/lib/theme';
import { streak } from '@/lib/training';

export default function Done() {
  const { state, t } = useStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const card = useRef<ComponentRef<typeof View>>(null);
  const log = state.logs.find((l) => l.id === id);

  const share = async () => {
    try {
      const file = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' });
      await Sharing.shareAsync(file, { mimeType: 'image/png', dialogTitle: t.shareText });
    } catch (err) {
      console.warn('Share failed', err);
      tell(t.shareFailed);
    }
  };

  const numbers: [number, string][] = [
    [Math.max(1, Math.round((log?.durationSeconds ?? 0) / 60)), t.minutes],
    [log?.exercises.reduce((n, e) => n + e.sets.length, 0) ?? 0, t.sets],
    [streak(state.logs, toDay(new Date())), t.inARow]
  ];

  return (
    <Screen>
      <View ref={card} collapsable={false} style={styles.card}>
        <Icon name={log && WORKOUTS[log.workoutId] ? workoutIcon(WORKOUTS[log.workoutId]!) : 'flame'} size={80} />
        <Txt kind="muted">{t.wellDone}</Txt>
        <Txt style={styles.name}>{log && WORKOUTS[log.workoutId]?.title[state.language]}</Txt>
        <View style={styles.numbers}>
          {numbers.map(([value, label]) => (
            <View key={label}>
              <Txt style={styles.value}>{value}</Txt>
              <Txt kind="muted">{label}</Txt>
            </View>
          ))}
        </View>
        <Txt kind="heading" style={{ color: color.accentText }}>MuscleYug</Txt>
      </View>
      {Platform.OS !== 'web' && <Button label={t.share} onPress={share} />}
      {LOGIN_AVAILABLE && !state.user && (
        <Card>
          <Txt>{t.keepSafe}</Txt>
          <LoginButton />
        </Card>
      )}
      <Button label={t.close} kind="soft" onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderRadius: radius, padding: space.l, gap: space.l },
  name: { fontFamily: font.bold, fontSize: 26, lineHeight: 40 },
  numbers: { flexDirection: 'row', gap: space.l },
  value: { fontFamily: font.bold, fontSize: 28, lineHeight: 40, color: color.done }
});
