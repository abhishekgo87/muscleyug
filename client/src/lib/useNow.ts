import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** The current time, refreshed while `running` and when the user comes back to the app. */
export const useNow = (running: boolean): number => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const check = () => setNow(Date.now());
    check();
    const interval = setInterval(check, 250);
    const subscription = AppState.addEventListener('change', check);
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [running]);
  return now;
};

export const showTime = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
