import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '@/lib/store';
import { color } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

const Screens = () => {
  const { state, t } = useStore();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: color.background },
        headerTintColor: color.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: color.background }
      }}
    >
      <Stack.Protected guard={state.profile === null}>
        <Stack.Screen name="welcome" />
      </Stack.Protected>
      <Stack.Protected guard={state.profile !== null}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="workout" options={{ gestureEnabled: false }} />
        <Stack.Screen name="done" />
        <Stack.Screen name="choose" options={{ headerShown: true, title: t.otherWorkout }} />
        <Stack.Screen name="plan" options={{ headerShown: true, title: t.myPlan }} />
        <Stack.Screen name="membership" options={{ headerShown: true, title: t.membership }} />
      </Stack.Protected>
    </Stack>
  );
};

export default function RootLayout() {
  const onReady = useCallback(() => {
    SplashScreen.hideAsync();
  }, []);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <StoreProvider onReady={onReady}>
        <Screens />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
