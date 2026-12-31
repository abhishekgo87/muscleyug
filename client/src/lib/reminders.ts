import type * as NotificationsModule from 'expo-notifications';
import { Platform } from 'react-native';
import { WORKOUTS } from '../data/workouts';
import { addDays, fromDay, toDay, weekdayOf } from './dates';
import { getStrings } from './i18n';
import { AppState } from './state';
import { plannedWorkout, WARN_DAYS_BEFORE, weekDays } from './training';

const CHANNEL = 'reminders';
const MEMBERSHIP_HOUR = 9;

const load = () => require('expo-notifications') as typeof NotificationsModule;

export const askPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return true;
  const Notifications = load();
  if (Platform.OS === 'android') {
    // Android 13 shows the permission question only once a channel exists.
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'MuscleYug',
      importance: Notifications.AndroidImportance.HIGH
    });
  }
  return (await Notifications.requestPermissionsAsync()).granted;
};

const schedule = async (state: AppState): Promise<void> => {
  const Notifications = load();
  for (const { identifier } of await Notifications.getAllScheduledNotificationsAsync()) {
    if (identifier !== TIMER_ID) await Notifications.cancelScheduledNotificationAsync(identifier);
  }
  if (!(await Notifications.getPermissionsAsync()).granted) return;

  const t = getStrings(state.language);
  const { profile, membership, reminderHour } = state;

  if (profile && reminderHour !== null) {
    for (const day of weekDays(toDay(new Date()))) {
      const workoutId = plannedWorkout(profile, day);
      if (!workoutId) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: t.remindTitle, body: WORKOUTS[workoutId]!.title[state.language] },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          channelId: CHANNEL,
          // Ours counts from Monday = 0, the library from Sunday = 1.
          weekday: ((weekdayOf(day) + 1) % 7) + 1,
          hour: reminderHour,
          minute: 0
        }
      });
    }
  }

  if (membership) {
    for (const daysBefore of WARN_DAYS_BEFORE) {
      const date = fromDay(addDays(membership.endDate, -daysBefore));
      date.setHours(MEMBERSHIP_HOUR);
      if (date.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: membership.gymName || t.membershipTitle, body: t.membershipSoon(daysBefore) },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, channelId: CHANNEL, date }
      });
    }
  }
};

const TIMER_ID = 'workout-timer';

/** Tells the user when a timer ends while the phone is locked. Pass null to cancel. */
export const setTimerAlert = async (timer: { endsAt: number; title: string; body: string } | null): Promise<void> => {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = load();
    await Notifications.cancelScheduledNotificationAsync(TIMER_ID);
    if (!timer || timer.endsAt <= Date.now() || !(await Notifications.getPermissionsAsync()).granted) return;
    await Notifications.scheduleNotificationAsync({
      identifier: TIMER_ID,
      content: { title: timer.title, body: timer.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, channelId: CHANNEL, date: new Date(timer.endsAt) }
    });
  } catch (err) {
    console.warn('Timer alert not set', err);
  }
};

let queue: Promise<void> = Promise.resolve();

/** One at a time, so two quick changes cannot leave duplicate reminders behind. */
export const updateReminders = (state: AppState): void => {
  if (Platform.OS === 'web') return;
  queue = queue.then(() => schedule(state)).catch((err) => console.warn('Reminders not set', err));
};
