import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Button, Choice, Screen, Txt } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { addMonths, parseTypedDate, showDate, toDay, typeDate } from '@/lib/dates';
import { askPermission } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { color, font, radius, space } from '@/lib/theme';

const MONTHS = [1, 3, 6, 12];

export default function MembershipScreen() {
  const { state, t, updateSettings } = useStore();
  const { membership } = state;
  const [gymName, setGymName] = useState(membership?.gymName ?? '');
  const [typed, setTyped] = useState(showDate(membership?.startDate ?? toDay(new Date())));
  const [months, setMonths] = useState(
    () => (membership && MONTHS.find((n) => addMonths(membership.startDate, n) === membership.endDate)) || 1
  );
  const startDate = parseTypedDate(typed);
  const endDate = startDate && addMonths(startDate, months);

  const save = async () => {
    if (!startDate || !endDate) return;
    // Asked first: reminders are set as soon as the membership is saved.
    await askPermission();
    updateSettings({ membership: { gymName: gymName.trim(), startDate, endDate } });
    router.back();
  };

  const remove = async () => {
    if (!(await confirm(t.removeMembership, t.remove, t.cancel))) return;
    updateSettings({ membership: null });
    router.back();
  };

  return (
    <Screen top={false}>
      <View>
        <Txt kind="muted">{t.gymName}</Txt>
        <TextInput
          accessibilityLabel={t.gymName}
          value={gymName}
          onChangeText={setGymName}
          maxLength={80}
          style={styles.input}
        />
      </View>
      <View>
        <Txt kind="muted">{t.startedOn}</Txt>
        <TextInput
          accessibilityLabel={t.startedOn}
          value={typed}
          onChangeText={(text) => setTyped(typeDate(text))}
          keyboardType="number-pad"
          style={styles.input}
        />
      </View>
      <View style={styles.chips}>
        {MONTHS.map((n) => (
          <Choice key={n} label={t.months(n)} selected={months === n} onPress={() => setMonths(n)} />
        ))}
      </View>
      {endDate ? (
        <Txt kind="heading">{t.endsOn(showDate(endDate))}</Txt>
      ) : (
        <Txt style={{ color: color.warning }}>{t.badDate}</Txt>
      )}
      <Button label={t.save} disabled={!endDate} onPress={save} />
      {membership && <Button label={t.remove} kind="danger" onPress={remove} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { backgroundColor: color.surface, color: color.text, borderRadius: radius, padding: space.m, fontFamily: font.medium, fontSize: 15, minHeight: 48 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s }
});
