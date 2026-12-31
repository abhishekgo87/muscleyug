import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStartWorkout } from '@/components/useStartWorkout';
import { useStore } from '@/lib/store';
import { color, font } from '@/lib/theme';
import { useTodaysWorkout } from '@/lib/useTodaysWorkout';

const BAR_HEIGHT = 62;

const icon = (name: ComponentProps<typeof Ionicons>['name']) =>
  function TabIcon({ color: tint }: { color: any }) {
    return <Ionicons name={name} color={tint} size={23} />;
  };

const StartIcon = () => (
  <View style={styles.start}>
    <Ionicons name="play" size={24} color={color.onAccent} style={styles.play} />
  </View>
);

export default function TabsLayout() {
  const { t } = useStore();
  const insets = useSafeAreaInsets();
  const startWorkout = useStartWorkout();
  const { workoutId } = useTodaysWorkout();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.accentText,
        tabBarInactiveTintColor: color.muted,
        tabBarStyle: {
          backgroundColor: color.surface,
          borderTopColor: color.line,
          height: BAR_HEIGHT + insets.bottom,
          paddingTop: 6
        },
        tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11, lineHeight: 18 },
        sceneStyle: { backgroundColor: color.background }
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.today, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="workouts" options={{ title: t.workouts, tabBarIcon: icon('barbell') }} />
      <Tabs.Screen
        name="start"
        options={{ title: t.startWorkout, tabBarAccessibilityLabel: t.startWorkout, tabBarLabel: () => null, tabBarIcon: StartIcon }}
        listeners={{
          tabPress: (event) => {
            event.preventDefault();
            if (workoutId) startWorkout(workoutId);
            else router.navigate('/workouts');
          }
        }}
      />
      <Tabs.Screen name="progress" options={{ title: t.progress, tabBarIcon: icon('stats-chart') }} />
      <Tabs.Screen name="profile" options={{ title: t.profile, tabBarIcon: icon('person') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  start: { width: 50, height: 50, borderRadius: 25, backgroundColor: color.accent, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  play: { marginLeft: 3 }
});
