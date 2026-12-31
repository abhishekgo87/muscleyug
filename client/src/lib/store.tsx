import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as Phone } from 'react-native';
import { LoadFailed } from '@/components/LoadFailed';
import { api, ApiError } from './api';
import { LOGIN_AVAILABLE } from './config';
import { getGoogleToken, googleSignOut } from './google';
import { getStrings, Strings } from './i18n';
import { askPermission, updateReminders } from './reminders';
import {
  afterLogin,
  AppState,
  initialState,
  markLogsSent,
  markSettingsSent,
  mergeLogs,
  mergeSettings
} from './state';
import { clearToken, readToken, saveToken } from './token';

const STORAGE_KEY = 'muscleyug.state.v1';
const LOGS_PER_REQUEST = 50;

type Update = (change: (state: AppState) => AppState) => void;

interface Store {
  state: AppState;
  t: Strings;
  update: Update;
  /** Like update, for the plan, membership and language, which are backed up online. */
  updateSettings: (change: Partial<Pick<AppState, 'profile' | 'membership' | 'language'>>) => void;
  /** False when the user closed the Google window. */
  login: () => Promise<boolean>;
  /** False when some changes could not be backed up first; `force` logs out and loses them. */
  logout: (force?: boolean) => Promise<boolean>;
  deleteAccount: () => Promise<void>;
}

const StoreContext = createContext<Store | null>(null);

export const useStore = (): Store => {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
};

/** Throws when the phone cannot read its storage: starting empty then would overwrite the history. */
const load = async (): Promise<AppState> => {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (!saved) return initialState;
  try {
    return { ...initialState, ...JSON.parse(saved) };
  } catch (err) {
    console.warn('Saved data is damaged; a copy is kept', err);
    await AsyncStorage.setItem(`${STORAGE_KEY}.damaged`, saved);
    return initialState;
  }
};

export const StoreProvider = ({ children, onReady }: { children: ReactNode; onReady: () => void }) => {
  const [state, setState] = useState<AppState | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // The newest state, for code that runs after an await.
  const latest = useRef<AppState>(initialState);
  const syncing = useRef<Promise<void> | null>(null);

  const update = useCallback<Update>((change) => {
    const next = change(latest.current);
    if (next === latest.current) return;
    latest.current = next;
    setState(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((err) => console.warn('Not saved', err));
  }, []);

  const start = useCallback(async () => {
    try {
      const loaded = await load();
      latest.current = loaded;
      setState(loaded);
      setLoadFailed(false);
    } catch (err) {
      console.warn('Saved data could not be read', err);
      setLoadFailed(true);
    }
    onReady();
  }, [onReady]);

  useEffect(() => {
    start();
  }, [start]);

  const runSync = useCallback(
    async (firstLogin: boolean) => {
      if (!latest.current.user) return;
      const token = await readToken();
      if (!token) return update((s) => ({ ...s, user: null }));
      try {
        const me = await api.getMe(token);
        await saveToken(me.token);
        update((s) => mergeSettings(s, me.profile, firstLogin));

        const sent = latest.current;
        if (sent.settingsUnsent && sent.profile) {
          await api.putProfile(me.token, { ...sent.profile, language: sent.language, membership: sent.membership });
          update((s) => markSettingsSent(s, sent));
        }

        const unsent = latest.current.logs.filter((l) => latest.current.unsentLogIds.includes(l.id));
        for (let i = 0; i < unsent.length; i += LOGS_PER_REQUEST) {
          const batch = unsent.slice(i, i + LOGS_PER_REQUEST);
          await api.postWorkouts(me.token, batch);
          update((s) => markLogsSent(s, batch.map((l) => l.id)));
        }

        const { workouts } = await api.getWorkouts(me.token);
        update((s) => mergeLogs(s, workouts));
      } catch (err) {
        // No internet: everything stays queued. An expired login only needs a new one.
        if (err instanceof ApiError && err.status === 401) {
          await clearToken();
          update((s) => ({ ...s, user: null }));
        } else console.warn('Backup will be tried again', err);
      }
    },
    [update]
  );

  const sync = useCallback(
    (firstLogin = false): Promise<void> => {
      if (!LOGIN_AVAILABLE) return Promise.resolve();
      // Waits for a running sync, then runs again, so changes made meanwhile are sent too.
      const next = (syncing.current ?? Promise.resolve()).then(() => runSync(firstLogin));
      syncing.current = next;
      return next;
    },
    [runSync]
  );

  const ready = state !== null;
  const waiting = state !== null && (state.settingsUnsent || state.unsentLogIds.length > 0);
  const { profile, membership, language, user } = state ?? initialState;
  const unsentCount = state?.unsentLogIds.length ?? 0;

  useEffect(() => {
    if (!ready) return;
    sync();
    const subscription = Phone.addEventListener('change', (status) => {
      if (status === 'active') sync();
    });
    return () => subscription.remove();
  }, [ready, sync]);

  useEffect(() => {
    if (waiting && user) sync();
  }, [waiting, user, profile, membership, language, unsentCount, sync]);

  useEffect(() => {
    if (ready) updateReminders(latest.current);
  }, [ready, profile, membership, language, state?.reminderHour]);

  const store = useMemo<Store | null>(() => {
    if (!state) return null;
    const forgetUser = async () => {
      await clearToken();
      await googleSignOut();
      update((s) => ({ ...initialState, language: s.language }));
    };
    return {
      state,
      t: getStrings(state.language),
      update,
      updateSettings: (change) => update((s) => ({ ...s, ...change, settingsUnsent: true })),
      login: async () => {
        const idToken = await getGoogleToken();
        if (!idToken) return false;
        const result = await api.googleLogin(idToken);
        await saveToken(result.token);
        // Marked as not needing a send until the account's own settings have been read.
        update((s) => ({ ...afterLogin(s, result.user), settingsUnsent: false }));
        await sync(true);
        // A membership that came from the account needs permission before it can warn on this phone.
        if (latest.current.membership && (await askPermission())) updateReminders(latest.current);
        return true;
      },
      logout: async (force = false) => {
        if (!force) {
          await sync();
          if (latest.current.unsentLogIds.length > 0 || latest.current.settingsUnsent) return false;
        }
        await forgetUser();
        return true;
      },
      deleteAccount: async () => {
        const token = await readToken();
        if (!token) throw new Error('Not logged in');
        await api.deleteMe(token);
        await forgetUser();
      }
    };
  }, [state, update, sync]);

  if (loadFailed) return <LoadFailed onRetry={start} />;
  return store && <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
};
