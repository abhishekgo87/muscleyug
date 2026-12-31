import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WorkoutLog } from '../src/data/types';
import { PLANS, WORKOUTS } from '../src/data/workouts';
import { addDays, addMonths, daysBetween, parseTypedDate, showDate, toDay, typeDate, weekdayOf } from '../src/lib/dates';
import { afterLogin, finishWorkout, initialState, markSettingsSent, mergeLogs, mergeSettings, recordSet, settleTimer } from '../src/lib/state';
import { applySwaps, lastSet, membershipDaysLeft, plannedReps, plannedWorkout, streak, weekDays, weightProgress, workoutMinutes } from '../src/lib/training';

const log = (day: string, weight = 0, id = day): WorkoutLog => ({
  id,
  workoutId: 'gym-full-a',
  performedAt: new Date(`${day}T18:00:00`).toISOString(),
  durationSeconds: 1800,
  exercises: [{ exerciseId: 'bench-press', sets: [{ reps: 6, weight }] }]
});

test('dates', () => {
  assert.equal(weekdayOf('2026-12-28'), 0);
  assert.equal(weekdayOf('2027-01-03'), 6);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2026-12-31', 12), '2027-12-31');
  assert.equal(daysBetween('2026-12-31', '2027-01-07'), 7);
  assert.equal(toDay(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
  assert.deepEqual(weekDays('2026-12-31')[0], '2026-12-28');
  assert.equal(parseTypedDate('31-12-2026'), '2026-12-31');
  for (const bad of ['30-02-2026', '31-13-2026', '1-1-2026', '']) assert.equal(parseTypedDate(bad), null);
  assert.equal(typeDate('31122026'), '31-12-2026');
  assert.equal(typeDate('31-1'), '31-1');
  assert.equal(showDate('2026-12-31'), '31-12-2026');
});

test('the plan gives the right workout for the day', () => {
  const hybrid = { goal: 'hybrid', daysPerWeek: 3 } as const;
  assert.equal(plannedWorkout(hybrid, '2026-12-28'), 'hybrid-legs');
  assert.equal(plannedWorkout(hybrid, '2026-12-31'), null);
  assert.equal(plannedWorkout({ goal: 'gym', daysPerWeek: 9 }, '2026-12-28'), null);
  for (const workout of Object.values(WORKOUTS)) {
    const minutes = workoutMinutes(workout);
    assert.ok(minutes >= 5 && minutes <= 90, `${workout.title.en}: ${minutes}`);
  }
});

test('streak survives rest days and ends after a long gap', () => {
  assert.equal(streak([], '2026-12-31'), 0);
  assert.equal(streak([log('2026-12-31'), log('2026-12-29'), log('2026-12-28')], '2026-12-31'), 3);
  assert.equal(streak([log('2026-12-31', 0, 'a'), log('2026-12-31', 0, 'b')], '2026-12-31'), 1);
  assert.equal(streak([log('2026-12-30'), log('2026-12-20')], '2026-12-31'), 1);
  assert.equal(streak([log('2026-12-20')], '2026-12-31'), 0);
});

test('following any plan exactly never breaks the streak', () => {
  for (const plans of Object.values(PLANS)) {
    for (const week of Object.values(plans)) {
      const days = Array.from({ length: 28 }, (_, i) => addDays('2026-11-30', i)).filter((d) => week[weekdayOf(d)]);
      assert.equal(streak(days.map((d) => log(d)), '2026-12-27'), days.length);
    }
  }
});

test('last weight, progress and swaps', () => {
  const logs = [log('2026-12-30', 45), log('2026-12-28', 40), log('2026-12-29', 50)];
  assert.equal(lastSet(logs, 'bench-press')?.weight, 45);
  assert.equal(lastSet(logs, 'deadlift'), null);
  assert.deepEqual(weightProgress(logs), [{ exerciseId: 'bench-press', first: 40, best: 50 }]);
  const swaps = { 'bench-press': 'chest-press-machine', 'chest-press-machine': 'incline-push-up' };
  assert.equal(applySwaps('bench-press', swaps), 'chest-press-machine', 'another choice must not change this one');
  assert.equal(applySwaps('back-squat', { 'back-squat': 'removed-exercise' }), 'back-squat');
});

test('membership days left', () => {
  const membership = { gymName: 'Iron', startDate: '2026-12-01', endDate: '2027-01-01' };
  assert.equal(membershipDaysLeft(membership, '2026-12-31'), 1);
  assert.equal(membershipDaysLeft(membership, '2027-01-03'), -2);
});

test('finishing keeps only completed sets and queues the workout for backup', () => {
  const active = {
    id: 'w1', workoutId: 'gym-full-a', startedAt: '2026-12-31T10:00:00.000Z', current: 0, targets: [null, null],
    timer: null, lastSetAt: Date.parse('2026-12-31T10:25:00Z'),
    sets: [[{ reps: 6, weight: 40 }, null], [null, null]]
  };
  const done = finishWorkout({ ...initialState, active }, ['back-squat', 'bench-press'], new Date('2026-12-31T10:30:00Z'));
  assert.deepEqual(done.log?.exercises, [{ exerciseId: 'back-squat', sets: [{ reps: 6, weight: 40 }] }]);
  assert.equal(done.log?.durationSeconds, 1500);
  const nextDay = finishWorkout({ ...initialState, active }, ['back-squat', 'bench-press'], new Date('2027-01-01T08:00:00Z'));
  assert.equal(nextDay.log?.performedAt, '2026-12-31T10:25:00.000Z', 'counts for the day it was done');
  assert.deepEqual(done.state.unsentLogIds, ['w1']);
  assert.equal(done.state.active, null);

  const nothing = finishWorkout({ ...initialState, active: { ...active, sets: [[null], [null]] } }, ['back-squat', 'bench-press'], new Date());
  assert.equal(nothing.log, null);
  assert.equal(nothing.state.logs.length, 0);
});

test('a timer that ends while the app is closed still counts', () => {
  const active = {
    id: 'w', workoutId: 'home-core', startedAt: new Date(0).toISOString(), current: 0, targets: [null], lastSetAt: null,
    sets: [[null, null]], timer: { kind: 'work', item: 0, setIndex: 0, seconds: 40, endsAt: 40_000 } as const
  };
  assert.equal(settleTimer(active, 30, 39_000), active);
  const resting = settleTimer(active, 30, 45_000);
  assert.deepEqual(resting.sets, [[{ reps: 40, weight: 0 }, null]]);
  assert.deepEqual([resting.timer?.kind, resting.timer?.endsAt, resting.lastSetAt], ['rest', 70_000, 40_000]);
  assert.equal(settleTimer(active, 30, 3_600_000).timer, null);
  assert.equal(recordSet({ ...active, timer: null, sets: [[null]] }, 0, 0, { reps: 180, weight: 0 }, 60, 0).timer, null);
});

test('light replacements get enough reps', () => {
  assert.equal(plannedReps({ exerciseId: 'deadlift', reps: 5 }, 'glute-bridge'), 12);
  assert.equal(plannedReps({ exerciseId: 'deadlift', reps: 5 }, 'romanian-deadlift'), 5);
  assert.equal(plannedReps({ exerciseId: 'leg-extension', reps: 15 }, 'wall-sit'), 30);
  assert.equal(plannedReps({ exerciseId: 'easy-run', reps: 1500 }, 'brisk-walk'), 1500);
});

test('reading the same settings again changes nothing', () => {
  const remote = { goal: 'gym', daysPerWeek: 3, language: 'hi', membership: null } as const;
  const once = mergeSettings(initialState, remote, true);
  const twice = mergeSettings(once, { ...remote }, false);
  assert.equal(twice.profile, once.profile);
});

test('logging in keeps guest data but never mixes two people', () => {
  const guest = { ...initialState, logs: [log('2026-12-30')], unsentLogIds: ['2026-12-30'] };
  const a = afterLogin(guest, { id: 'a', name: 'A', email: 'a@x.com' });
  assert.equal(a.logs.length, 1);
  const expired = { ...a, user: null };
  assert.equal(afterLogin(expired, { id: 'a', name: 'A', email: 'a@x.com' }).logs.length, 1);
  const b = afterLogin(expired, { id: 'b', name: 'B', email: 'b@x.com' });
  assert.equal(b.logs.length, 0);
  assert.equal(b.unsentLogIds.length, 0);
});

test('settings: the account wins on a new phone, unsent local changes win later', () => {
  const membership = { gymName: 'Iron', startDate: '2026-12-01', endDate: '2027-01-01' };
  const remote = { goal: 'hybrid', daysPerWeek: 3, language: 'en', membership } as const;
  const local = { ...initialState, profile: { goal: 'home', daysPerWeek: 3 } as const, settingsUnsent: true };
  assert.equal(mergeSettings(local, remote, true).profile?.goal, 'hybrid');
  assert.deepEqual(mergeSettings(local, remote, true).membership, membership);
  assert.equal(mergeSettings(local, remote, false).profile?.goal, 'home');
  const kept = mergeSettings({ ...local, membership }, { ...remote, membership: null }, true);
  assert.deepEqual([kept.membership, kept.settingsUnsent], [membership, true]);
  assert.equal(mergeSettings(local, null, true).settingsUnsent, true);
});

test('a change made while saving stays queued', () => {
  const sent = { ...initialState, profile: { goal: 'home', daysPerWeek: 3 } as const, settingsUnsent: true };
  assert.equal(markSettingsSent(sent, sent).settingsUnsent, false);
  assert.equal(markSettingsSent({ ...sent, language: 'en' }, sent).settingsUnsent, true);
  assert.equal(mergeLogs({ ...sent, logs: [log('2026-12-30')] }, [log('2026-12-30'), log('2026-12-29')]).logs.length, 2);
});
