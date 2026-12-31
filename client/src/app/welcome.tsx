import { LoginButton } from '@/components/LoginButton';
import { PlanPicker } from '@/components/PlanPicker';
import { Choice, Row, Screen, Txt } from '@/components/ui';
import { LOGIN_AVAILABLE } from '@/lib/config';
import { useStore } from '@/lib/store';
import { color } from '@/lib/theme';

export default function Welcome() {
  const { state, t, update, updateSettings } = useStore();
  return (
    <Screen>
      <Row>
        <Txt kind="heading" style={{ color: color.accent }}>MuscleYug</Txt>
        <Row>
          <Choice label="हिंदी" selected={state.language === 'hi'} onPress={() => update((s) => ({ ...s, language: 'hi' }))} />
          <Choice label="English" selected={state.language === 'en'} onPress={() => update((s) => ({ ...s, language: 'en' }))} />
        </Row>
      </Row>
      <PlanPicker
        initial={null}
        action={t.start}
        onDone={(profile) => updateSettings({ profile })}
        footer={
          <>
            {LOGIN_AVAILABLE && <LoginButton label={t.haveAccount} kind="link" />}
            <Txt kind="muted">{t.safety}</Txt>
          </>
        }
      />
    </Screen>
  );
}
