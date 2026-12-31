import { router } from 'expo-router';
import { PlanPicker } from '@/components/PlanPicker';
import { Screen } from '@/components/ui';
import { useStore } from '@/lib/store';

export default function Plan() {
  const { state, t, updateSettings } = useStore();
  return (
    <Screen top={false}>
      <PlanPicker
        initial={state.profile}
        action={t.save}
        onDone={(profile) => {
          updateSettings({ profile });
          router.back();
        }}
      />
    </Screen>
  );
}
