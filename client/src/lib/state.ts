import { Language, LoggedSet, Membership, Profile, WorkoutLog } from '../data/types';

export interface User {
  id: string;
  name: string;
  email: string;
}

/** Saved with the workout, so it keeps running when the screen or the app is closed. */
export interface Timer {
  kind: 'work' | 'rest';
  item: number;
  setIndex: number;
  seconds: number;
  endsAt: number;
}

export interface ActiveWorkout {
  id: string;
  workoutId: string;
  startedAt: string;
  current: number;
  /** One list per exercise in the workout, one entry per set; null means not done yet. */
  sets: (LoggedSet | null)[][];
  /** Set only for exercises changed during this workout. */
  targets: (LoggedSet | null)[];
  timer: Timer | null;
  lastSetAt: number | null;
}

export interface AppState {
  language: Language;
  profile: Profile | null;
  membership: Membership | null;
  /** Hour of the day for the workout reminder. */
  reminderHour: number | null;
  swaps: Record<string, string>;
  logs: WorkoutLog[];
  active: ActiveWorkout | null;
  user: User | null;
  /** Whose data this is, kept when a login expires so another account never receives it. */
  ownerId: string | null;
  unsentLogIds: string[];
  settingsUnsent: boolean;
}

export const initialState: AppState = {
  language: 'hi',
  profile: null,
  membership: null,
  reminderHour: null,
  swaps: {},
  logs: [],
  active: null,
  user: null,
  ownerId: null,
  unsentLogIds: [],
  settingsUnsent: false
};

export interface RemoteSettings extends Profile {
  language: Language;
  membership: Membership | null;
}

/** Another person's data on this phone must not mix with the account that just logged in. */
export const afterLogin = (state: AppState, user: User): AppState =>
  state.ownerId && state.ownerId !== user.id
    ? { ...initialState, language: state.language, user, ownerId: user.id }
    : { ...state, user, ownerId: user.id };

/** `firstLogin` prefers the account's saved settings over the ones just picked on a new phone. */
export const mergeSettings = (state: AppState, remote: RemoteSettings | null, firstLogin: boolean): AppState => {
  if (!remote) return { ...state, settingsUnsent: state.profile !== null };
  if (state.settingsUnsent && !firstLogin) return state;
  const sameProfile = state.profile?.goal === remote.goal && state.profile.daysPerWeek === remote.daysPerWeek;
  const sameMembership = JSON.stringify(state.membership) === JSON.stringify(remote.membership);
  const keepLocalMembership = firstLogin && !remote.membership && state.membership !== null;
  return {
    ...state,
    language: remote.language,
    // Equal values keep the old objects: a new object looks like a change and would start another sync.
    profile: sameProfile ? state.profile : { goal: remote.goal, daysPerWeek: remote.daysPerWeek },
    membership: keepLocalMembership || sameMembership ? state.membership : remote.membership,
    settingsUnsent: keepLocalMembership
  };
};

export const mergeLogs = (state: AppState, remote: WorkoutLog[]): AppState => {
  const known = new Set(state.logs.map((l) => l.id));
  const added = remote.filter((l) => !known.has(l.id));
  return added.length ? { ...state, logs: [...state.logs, ...added] } : state;
};

export const markLogsSent = (state: AppState, ids: string[]): AppState => ({
  ...state,
  unsentLogIds: state.unsentLogIds.filter((id) => !ids.includes(id))
});

/** Clears the flag only if nothing changed while the request was on its way. */
export const markSettingsSent = (state: AppState, sent: AppState): AppState =>
  state.profile === sent.profile && state.membership === sent.membership && state.language === sent.language
    ? { ...state, settingsUnsent: false }
    : state;

export const recordSet = (
  active: ActiveWorkout,
  item: number,
  setIndex: number,
  value: LoggedSet | null,
  restSeconds: number,
  now: number
): ActiveWorkout => {
  const sets = active.sets.map((list, i) => (i === item ? list.map((s, j) => (j === setIndex ? value : s)) : list));
  // Nothing to rest for after a warm-up or a single long run.
  const rests = value !== null && restSeconds > 0 && sets[item]!.length > 1;
  return {
    ...active,
    sets,
    timer: rests ? { kind: 'rest', item, setIndex, seconds: restSeconds, endsAt: now + restSeconds * 1000 } : null,
    lastSetAt: value ? now : active.lastSetAt
  };
};

/** Applies a timer that ran out, even if that happened while the app was closed. */
export const settleTimer = (active: ActiveWorkout, restSeconds: number, now: number): ActiveWorkout => {
  const { timer } = active;
  if (!timer || timer.endsAt > now) return active;
  if (timer.kind === 'rest') return { ...active, timer: null };
  const done = recordSet(active, timer.item, timer.setIndex, { reps: timer.seconds, weight: 0 }, restSeconds, timer.endsAt);
  return settleTimer(done, restSeconds, now);
};

export const finishWorkout = (
  state: AppState,
  exerciseIds: string[],
  now: Date
): { state: AppState; log: WorkoutLog | null } => {
  const { active } = state;
  if (!active) return { state, log: null };
  const exercises = exerciseIds
    .map((exerciseId, i) => ({ exerciseId, sets: (active.sets[i] ?? []).filter((s) => s !== null) }))
    .filter((e) => e.sets.length > 0);
  if (exercises.length === 0) return { state: { ...state, active: null }, log: null };
  // The last set, not the tap on Finish: people close the app and finish the next morning.
  const end = active.lastSetAt ?? now.getTime();
  const seconds = Math.round((end - Date.parse(active.startedAt)) / 1000);
  const log: WorkoutLog = {
    id: active.id,
    workoutId: active.workoutId,
    performedAt: new Date(end).toISOString(),
    // A workout paused for a long time should not count as hours of training.
    durationSeconds: Math.min(Math.max(seconds, 0), 3 * 3600),
    exercises
  };
  return {
    state: { ...state, active: null, logs: [...state.logs, log], unsentLogIds: [...state.unsentLogIds, log.id] },
    log
  };
};
