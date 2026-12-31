import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { toDay } from './dates';

/** Stays right when the app is left open past midnight. */
export const useToday = (): string => {
  const [today, setToday] = useState(() => toDay(new Date()));
  useEffect(() => {
    const check = () => setToday(toDay(new Date()));
    const timer = setInterval(check, 60_000);
    const subscription = AppState.addEventListener('change', check);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return today;
};
