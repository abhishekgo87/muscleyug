import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LoginButton } from '@/components/LoginButton';
import { MembershipCard } from '@/components/MembershipCard';
import { Button, Card, Choice, Screen, Txt } from '@/components/ui';
import { LOGIN_AVAILABLE } from '@/lib/config';
import { confirm, tell } from '@/lib/confirm';
import { GOAL_TEXT } from '@/lib/i18n';
import { askPermission } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { space } from '@/lib/theme';

const REMINDER_HOURS = [6, 7, 8, 17, 18, 19, 20];

const showHour = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

export default function ProfileScreen() {
  const { state, t, update, updateSettings, logout, deleteAccount } = useStore();
  const { profile, language, reminderHour, user } = state;
  const [busy, setBusy] = useState(false);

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
        <Card>
          <Txt kind="muted">{t.myPlan}</Txt>
          <Txt kind="heading">{GOAL_TEXT[profile.goal].name[language]}, {t.days(profile.daysPerWeek)}</Txt>
          <Button label={t.change} kind="soft" onPress={() => router.push('/plan')} />
        </Card>
      )}

      <MembershipCard />

      <Card>
        <Txt kind="heading">{t.reminder}</Txt>
        <Txt kind="muted">{t.reminderHint}</Txt>
        <View style={styles.chips}>
          <Choice label={t.off} selected={reminderHour === null} onPress={() => pickReminder(null)} />
          {REMINDER_HOURS.map((hour) => (
            <Choice key={hour} label={showHour(hour)} selected={reminderHour === hour} onPress={() => pickReminder(hour)} />
          ))}
        </View>
      </Card>

      <Card>
        <Txt kind="heading">{t.language}</Txt>
        <View style={styles.chips}>
          <Choice label="हिंदी" selected={language === 'hi'} onPress={() => updateSettings({ language: 'hi' })} />
          <Choice label="English" selected={language === 'en'} onPress={() => updateSettings({ language: 'en' })} />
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s }
});
