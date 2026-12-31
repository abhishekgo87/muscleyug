import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Intro } from '@/components/Intro';
import { takeIntroTurn } from '@/lib/intro';
import { StoreProvider, useStore } from '@/lib/store';
import { color, font } from '@/lib/theme';
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';

SplashScreen.preventAutoHideAsync();

const Screens = () => {
  const { state, t } = useStore();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: color.background },
        headerTintColor: color.text,
        headerTitleStyle: { fontFamily: font.semibold, fontSize: 18 },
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
        <Stack.Screen name="plan" options={{ headerShown: true, title: t.myPlan }} />
        <Stack.Screen name="membership" options={{ headerShown: true, title: t.membership }} />
      </Stack.Protected>
    </Stack>
  );
};

export default function RootLayout() {
  const [dataReady, setDataReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });
  // Null until it is known whether today's opening animation is still due.
  const [intro, setIntro] = useState<boolean | null>(null);
  const onReady = useCallback(() => setDataReady(true), []);
  const endIntro = useCallback(() => setIntro(false), []);
  // Without the font the phone's own font is used, so an error must not keep the app closed.
  const fontsReady = fontsLoaded || fontError !== null;

  const ready = dataReady && fontsReady;

  useEffect(() => {
    takeIntroTurn().then(setIntro);
  }, []);

  // The animation hides the start screen itself, once its picture is there.
  useEffect(() => {
    if (ready && intro === false) SplashScreen.hideAsync();
  }, [ready, intro]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <StoreProvider onReady={onReady}>
        {fontsReady && <Screens />}
      </StoreProvider>
      {ready && intro && <Intro onDone={endIntro} />}
    </SafeAreaProvider>
  );
}
