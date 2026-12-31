import AsyncStorage from '@react-native-async-storage/async-storage';
import { AccessibilityInfo, Platform } from 'react-native';
import { toDay } from './dates';

const STORAGE_KEY = 'muscleyug.intro.v1';

/** The opening animation plays once a day, and never for people who turned animations off or use a screen reader. */
export const takeIntroTurn = async (): Promise<boolean> => {
  try {
    const today = toDay(new Date());
    if ((await AsyncStorage.getItem(STORAGE_KEY)) === today) return false;
    const [lessMotion, screenReader] = await Promise.all([
      AccessibilityInfo.isReduceMotionEnabled(),
      AccessibilityInfo.isScreenReaderEnabled()
    ]);
    // Browsers cannot tell whether a screen reader is on and always answer true.
    if (lessMotion || (screenReader && Platform.OS !== 'web')) return false;
    await AsyncStorage.setItem(STORAGE_KEY, today);
    return true;
  } catch (err) {
    console.warn('Opening animation skipped', err);
    return false;
  }
};
