import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { showDate, toDay } from '@/lib/dates';
import { membershipDaysLeft, WARN_DAYS_BEFORE } from '@/lib/training';
import { Button, Card, CardTitle } from './ui';

export const MembershipCard = () => {
  const { state, t } = useStore();
  const { membership } = state;
  const open = () => router.push('/membership');

  if (!membership) {
    return (
      <Card>
        <CardTitle icon="membership" title={t.membership} hint={t.membershipAdd} />
        <Button label={t.add} kind="soft" onPress={open} />
      </Card>
    );
  }

  const left = membershipDaysLeft(membership, toDay(new Date()));
  const status = left < 0 ? t.ended : left === 0 ? t.endsToday : t.daysLeft(left);
  return (
    <Card>
      <CardTitle
        icon="membership"
        title={status}
        hint={[membership.gymName || t.membership, left >= 0 && t.endsOn(showDate(membership.endDate))].filter(Boolean).join('\n')}
        warn={left <= WARN_DAYS_BEFORE[0]!}
      />
      <Button label={t.change} kind="soft" onPress={open} />
    </Card>
  );
};
