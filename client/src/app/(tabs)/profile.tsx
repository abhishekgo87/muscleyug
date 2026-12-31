import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LoginButton } from '@/components/LoginButton';
import { MembershipCard } from '@/components/MembershipCard';
import { Icon } from '@/components/Icon';
import { Ring } from '@/components/Ring';
import { Button, Card, CardTitle, Choice, HeroCard, Screen, Txt } from '@/components/ui';
import { LOGIN_AVAILABLE } from '@/lib/config';
import { confirm, tell } from '@/lib/confirm';
import { GOAL_TEXT } from '@/lib/i18n';
import { askPermission } from '@/lib/reminders';
import { toDay } from '@/lib/dates';
import { plannedWorkout, weekDays } from '@/lib/training';
import { useStore } from '@/lib/store';
import { color, font, space } from '@/lib/theme';

const REMINDER_HOURS = [6, 7, 8, 17, 18, 19, 20];

const showHour = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

export default function ProfileScreen() {
  const { state, t, update, updateSettings, logout, deleteAccount } = useStore();
  const { profile, language, reminderHour, user } = state;
  const [busy, setBusy] = useState(false);
  // Hybrid has running days on top of the chosen gym days.
  const trainingDays = profile ? weekDays(toDay(new Date())).filter((day) => plannedWorkout(profile, day)).length : 0;

  const pickReminder = async (hour: number | null) => {
    if (hour !== null && !(await askPermission())) return tell(t.noPermission);
    update((s) => ({ ...s, reminderHour: hour }));
  };

  const pressLogout = async () => {
    const message = state.active ? `${t.logoutConfirm} ${t.logoutActive}` : t.logoutConfirm;
    if (!(await confirm(message, t.logout, t.cancel))) return;
    setBusy(true);
    const saved = await logout();
    if (!saved && (await confirm(t.logoutUnsent, t.logoutAnyway, t.cancel))) await logout(true);
    setBusy(false);
  };

  const pressDelete = async () => {
    if (!(await confirm(t.deleteConfirm, t.delete, t.cancel))) return;
    setBusy(true);
    try {
      await deleteAccount();
    } catch (err) {
      console.warn('Delete failed', err);
      tell(t.deleteFailed);
    }
    setBusy(false);
  };

  return (
    <Screen>
      <Txt kind="title">{t.profile}</Txt>

      {profile && (
        <HeroCard>
          <View style={styles.plan}>
            <Ring size={112} progress={1} light={0.7}>
              <Icon name={profile.goal} size={58} />
            </Ring>
            <View style={styles.grow}>
              <Txt style={styles.planLabel}>{user?.name ?? t.myPlan}</Txt>
              <Txt style={styles.planName}>{GOAL_TEXT[profile.goal].name[language]}</Txt>
              <Txt style={styles.planDays}>{t.daysAWeek(trainingDays)}</Txt>
            </View>
          </View>
          <Button label={t.change} onPress={() => router.push('/plan')} />
        </HeroCard>
      )}

      <MembershipCard />

      <Card>
        <CardTitle icon="reminder" title={t.reminder} hint={t.reminderHint} />
        <View style={styles.chips}>
          <Choice label={t.off} style={styles.quarter} selected={reminderHour === null} onPress={() => pickReminder(null)} />
          {REMINDER_HOURS.map((hour) => (
            <Choice
              key={hour}
              label={showHour(hour)}
              style={styles.quarter}
              selected={reminderHour === hour}
              onPress={() => pickReminder(hour)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <CardTitle icon="globe" title={t.language} />
        <View style={styles.chips}>
          <Choice label="हिंदी" style={styles.half} selected={language === 'hi'} onPress={() => updateSettings({ language: 'hi' })} />
          <Choice label="English" style={styles.half} selected={language === 'en'} onPress={() => updateSettings({ language: 'en' })} />
        </View>
      </Card>

      {user ? (
        <Card>
          <Txt kind="heading">{user.name}</Txt>
          <Txt kind="muted">{user.email}</Txt>
          <Txt kind="muted">{state.settingsUnsent || state.unsentLogIds.length ? t.waiting : t.backedUp}</Txt>
          <Button label={t.logout} kind="soft" disabled={busy} onPress={pressLogout} />
          <Button label={t.deleteAccount} kind="danger" disabled={busy} onPress={pressDelete} />
        </Card>
      ) : (
        LOGIN_AVAILABLE && (
          <Card>
            <Txt kind="heading">{t.account}</Txt>
            <Txt kind="muted">{t.keepSafe}</Txt>
            <LoginButton />
          </Card>
        )
      )}
      <Txt kind="muted">{t.safety}</Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  plan: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  grow: { flex: 1 },
  planLabel: { color: color.heroLabel, fontFamily: font.semibold },
  planName: { fontFamily: font.bold, fontSize: 28, lineHeight: 42 },
  planDays: { color: color.heroText },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s, marginTop: space.s },
  quarter: { flexBasis: '21%', flexGrow: 1, paddingHorizontal: 0 },
  half: { flex: 1 }
});
