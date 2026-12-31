import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { useStore } from '@/lib/store';
import { color } from '@/lib/theme';

const icon = (name: ComponentProps<typeof Ionicons>['name']) =>
  function TabIcon({ color: tint, size }: { color: any; size: number }) {
    return <Ionicons name={name} color={tint} size={size} />;
  };

export default function TabsLayout() {
  const { t } = useStore();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.accent,
        tabBarInactiveTintColor: color.muted,
        tabBarStyle: { backgroundColor: color.surface, borderTopColor: color.raised },
        tabBarLabelStyle: { fontSize: 13, lineHeight: 19 },
        sceneStyle: { backgroundColor: color.background }
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.today, tabBarIcon: icon('barbell') }} />
      <Tabs.Screen name="progress" options={{ title: t.progress, tabBarIcon: icon('stats-chart') }} />
      <Tabs.Screen name="profile" options={{ title: t.profile, tabBarIcon: icon('person') }} />
    </Tabs>
  );
}
