import { router } from 'expo-router';
import { useStore } from '@/lib/store';
import { showDate, toDay } from '@/lib/dates';
import { color } from '@/lib/theme';
import { membershipDaysLeft, WARN_DAYS_BEFORE } from '@/lib/training';
import { Button, Card, Txt } from './ui';

export const MembershipCard = () => {
  const { state, t } = useStore();
  const { membership } = state;
  const open = () => router.push('/membership');

  if (!membership) {
    return (
      <Card>
        <Txt kind="heading">{t.membership}</Txt>
        <Txt kind="muted">{t.membershipAdd}</Txt>
        <Button label={t.add} kind="soft" onPress={open} />
      </Card>
    );
  }

  const left = membershipDaysLeft(membership, toDay(new Date()));
  const status = left < 0 ? t.ended : left === 0 ? t.endsToday : t.daysLeft(left);
  return (
    <Card>
      <Txt kind="muted">{membership.gymName || t.membership}</Txt>
      <Txt kind="heading" style={left <= WARN_DAYS_BEFORE[0]! && { color: color.warning }}>{status}</Txt>
      {left >= 0 && <Txt kind="muted">{t.endsOn(showDate(membership.endDate))}</Txt>}
      <Button label={t.change} kind="soft" onPress={open} />
    </Card>
  );
};
