import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { AREAS, workoutIcon } from '../src/data/areas';
import { EXERCISES } from '../src/data/exercises';
import { PLANS, WORKOUTS } from '../src/data/workouts';

const JUMPS = ['jump-squat', 'box-jump', 'burpee-broad-jump'];
const GYM_ONLY = ['goblet-squat', 'step-up', 'brisk-walk', 'incline-walk'];

test('every exercise has both languages and an easier option that exists', () => {
  for (const [id, exercise] of Object.entries(EXERCISES)) {
    assert.ok(exercise.how.en && exercise.how.hi, id);
    assert.match(id, /^[a-z0-9-]{1,60}$/, 'the server accepts only this form');
    if (exercise.easier) assert.ok(EXERCISES[exercise.easier], `${id} -> ${exercise.easier}`);
  }
});

test('"I can\'t do this" always ends, never loops', () => {
  for (const id of Object.keys(EXERCISES)) {
    const seen = new Set<string>();
    for (let next: string | undefined = id; next; next = EXERCISES[next]!.easier) {
      assert.ok(!seen.has(next), `${id} loops at ${next}`);
      seen.add(next);
    }
  }
});

test('jumps always have an easier option without jumping', () => {
  for (const id of JUMPS) assert.ok(EXERCISES[id]!.easier && !JUMPS.includes(EXERCISES[id]!.easier!), id);
});

test('every exercise has exactly one icon', () => {
  assert.deepEqual(Object.values(AREAS).flat().sort(), Object.keys(EXERCISES).sort());
});

test('workouts use known exercises and plans use workouts of their own type', () => {
  for (const [id, workout] of Object.entries(WORKOUTS)) {
    assert.ok(workout.title.en && workout.title.hi && workout.items.length, id);
    for (const item of workout.items) assert.ok(EXERCISES[item.exerciseId], `${id}: ${item.exerciseId}`);
  }
  for (const [goal, plans] of Object.entries(PLANS)) {
    for (const [days, week] of Object.entries(plans)) {
      assert.equal(week.length, 7);
      const used = week.filter((w) => w !== null);
      for (const id of used) assert.equal(WORKOUTS[id]?.goal, goal, id);
      const counted = goal === 'hybrid' ? used.filter((id) => !/run|intervals/.test(id)) : used;
      assert.equal(counted.length, Number(days), `${goal} ${days}`);
    }
  }
});

const BODY_PARTS = {
  gym: ['gym-chest', 'gym-back', 'gym-shoulders', 'gym-thighs', 'gym-arms', 'gym-abs'],
  home: ['home-chest', 'home-back', 'home-thighs', 'home-shoulders-arms', 'home-abs']
};

test('gym and home have a workout for each body part, each with its own icon', () => {
  const marked = Object.keys(WORKOUTS).filter((id) => WORKOUTS[id]!.bodyPart);
  assert.deepEqual(marked, [...BODY_PARTS.gym, ...BODY_PARTS.home]);
  for (const [goal, ids] of Object.entries(BODY_PARTS)) {
    for (const id of ids) assert.equal(WORKOUTS[id]!.goal, goal, id);
    assert.equal(new Set(ids.map((id) => workoutIcon(WORKOUTS[id]!))).size, ids.length, goal);
  }
});

test('five days at home train every body part once and never repeat an exercise the next day', () => {
  const week = PLANS.home[5]!;
  assert.deepEqual(week.filter((id) => id !== null), BODY_PARTS.home);
  const exercises = (id: string | null | undefined) =>
    id ? WORKOUTS[id]!.items.map((i) => i.exerciseId).filter((e) => e !== 'march') : [];
  week.forEach((id, day) => {
    const next = exercises(week[(day + 1) % 7]);
    for (const exercise of exercises(id)) assert.ok(!next.includes(exercise), `day ${day}: ${exercise}`);
  });
});

test('every workout starts gently', () => {
  for (const [id, workout] of Object.entries(WORKOUTS)) {
    assert.ok(['march', 'easy-run', 'rowing'].includes(workout.items[0]!.exerciseId), id);
  }
});

test('home workouts and their easier options need no equipment', () => {
  for (const workout of Object.values(WORKOUTS).filter((w) => w.goal === 'home')) {
    for (const item of workout.items) {
      for (let id: string | undefined = item.exerciseId; id; id = EXERCISES[id]!.easier) {
        assert.ok(!EXERCISES[id]!.weighted && !GYM_ONLY.includes(id), id);
      }
    }
  }
});

test('jump days, including the circuit a user may pick instead of intervals, are 48 hours apart', () => {
  const hasJumps = (id: string | null) =>
    id !== null && (id === 'hybrid-intervals' || WORKOUTS[id]!.items.some((i) => JUMPS.includes(i.exerciseId)));
  for (const week of Object.values(PLANS.hybrid)) {
    week.forEach((id, day) => assert.ok(!(hasJumps(id) && hasJumps(week[(day + 1) % 7]!)), `day ${day}`));
  }
});

test('every exercise has its picture, and no picture is left over', () => {
  const listed = readFileSync('src/data/pictures.ts', 'utf8');
  const files = readdirSync('assets/exercises');
  for (const id of Object.keys(EXERCISES)) {
    for (const kind of ['small', '1']) assert.ok(files.includes(`${id}-${kind}.webp`), `${id} ${kind}`);
  }
  for (const file of files) {
    assert.ok(EXERCISES[file.replace(/-(small|\d)\.webp$/, '')], file);
    assert.ok(listed.includes(`exercises/${file}'`), file);
  }
});
