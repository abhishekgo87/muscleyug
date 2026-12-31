import { ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Goal, Profile } from '@/data/types';
import { daysFor } from '@/data/workouts';
import { GOAL_TEXT } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { space } from '@/lib/theme';
import { Button, Choice, Txt } from './ui';

const GOALS: Goal[] = ['home', 'gym', 'physique', 'hybrid'];
const USUAL_DAYS = 3;

export const PlanPicker = ({ initial, action, onDone, footer }: {
  initial: Profile | null;
  action: string;
  onDone: (profile: Profile) => void;
  footer?: ReactNode;
}) => {
  const { state, t } = useStore();
  const [goal, setGoal] = useState<Goal | null>(initial?.goal ?? null);
  const [days, setDays] = useState(initial?.daysPerWeek ?? USUAL_DAYS);

  const pickGoal = (next: Goal) => {
    setGoal(next);
    if (!daysFor(next).includes(days)) setDays(USUAL_DAYS);
  };

  return (
    <>
      <View>
        <Txt kind="title">{t.welcome}</Txt>
        <Txt kind="muted">{t.welcomeHint}</Txt>
      </View>
      <View style={styles.list}>
        {GOALS.map((g) => (
          <Choice
            key={g}
            icon={g}
            label={GOAL_TEXT[g].name[state.language]}
            hint={GOAL_TEXT[g].about[state.language]}
            selected={goal === g}
            onPress={() => pickGoal(g)}
          />
        ))}
      </View>
      {goal && (
        <>
          <View>
            <Txt kind="heading">{goal === 'hybrid' ? t.howManyGymDays : t.howManyDays}</Txt>
            {goal === 'hybrid' && <Txt kind="muted">{t.hybridDaysHint}</Txt>}
            <Txt kind="muted">{t.newHint}</Txt>
          </View>
          <View style={styles.chips}>
            {daysFor(goal).map((n) => (
              <Choice key={n} label={t.days(n)} selected={days === n} onPress={() => setDays(n)} />
            ))}
          </View>
          <Button label={action} onPress={() => onDone({ goal, daysPerWeek: days })} />
        </>
      )}
      {footer}
    </>
  );
};

const styles = StyleSheet.create({
  list: { gap: space.s },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s }
});
