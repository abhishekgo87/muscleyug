import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
export const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '';

const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/** Google login needs native code, so it is hidden on web, in Expo Go, and until it is set up. */
export const LOGIN_AVAILABLE = Platform.OS !== 'web' && !inExpoGo && API_URL !== '' && GOOGLE_CLIENT_ID !== '';
