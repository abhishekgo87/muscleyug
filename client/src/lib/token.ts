import * as SecureStore from 'expo-secure-store';

const KEY = 'muscleyug.token';

export const readToken = (): Promise<string | null> => SecureStore.getItemAsync(KEY).catch(() => null);
export const saveToken = (token: string): Promise<void> => SecureStore.setItemAsync(KEY, token);
export const clearToken = (): Promise<void> => SecureStore.deleteItemAsync(KEY).catch(() => {});
