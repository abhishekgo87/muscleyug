import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';
import { startServer } from './helpers';

let s: Awaited<ReturnType<typeof startServer>>;
before(async () => {
  s = await startServer();
});
after(() => s.stop());

const profile = {
  goal: 'hybrid',
  daysPerWeek: 3,
  language: 'hi',
  membership: { gymName: 'Iron Gym', startDate: '2026-12-01', endDate: '2027-01-01' }
};
const workout = (id: string = randomUUID(), weight = 40) => ({
  id,
  workoutId: 'gym-legs',
  performedAt: '2026-12-30T10:00:00.000Z',
  durationSeconds: 1800,
  exercises: [{ exerciseId: 'squat', sets: [{ reps: 10, weight }] }]
});

test('first Google login creates one account, later logins reuse it', async () => {
  const google = { sub: 'g1', email: 'Ravi@Gmail.com', name: 'Ravi' };
  const [first, second] = await Promise.all([s.login(google), s.login(google)]);
  assert.equal(first.user.email, 'ravi@gmail.com');
  assert.equal(first.user.id, second.user.id);
  assert.equal((await s.login({ ...google, email: 'new@gmail.com' })).user.id, first.user.id);
  assert.deepEqual(Object.keys(first.user), ['id', 'name', 'email', 'created_at']);
});

test('Google login takes over an email signup and drops its unproven password', async () => {
  const body = { name: 'Rude name', email: 'meena@gmail.com', password: 'secret1' };
  const { user } = (await s.call('POST', '/api/auth/signup', body)).json;
  const linked = (await s.login({ sub: 'g2', email: body.email, name: 'Meena' })).user;
  assert.deepEqual([linked.id, linked.name], [user.id, 'Meena']);
  const { rows } = await s.supabase.db.query('select name, password, google_id from users where id = $1', [user.id]);
  assert.deepEqual(rows, [{ name: 'Meena', password: null, google_id: 'g2' }]);
  const other = await s.call('POST', '/api/auth/google', { idToken: JSON.stringify({ sub: 'g3', email: body.email }) });
  assert.equal(other.status, 409);
});

test('Google tokens that are missing, invalid or unverified are refused', async (t) => {
  t.mock.method(console, 'warn', () => {});
  assert.equal((await s.call('POST', '/api/auth/google', {})).status, 400);
  assert.equal((await s.call('POST', '/api/auth/google', { idToken: 'junk' })).status, 401);
  const unverified = JSON.stringify({ sub: 'g4', email: 'x@gmail.com', email_verified: false });
  assert.equal((await s.call('POST', '/api/auth/google', { idToken: unverified })).status, 401);
  assert.equal((s.verify.mock.calls.at(-1)!.arguments[0] as any).audience, 'test-client-id');
});

test('private routes need a valid token', async () => {
  const { user } = await s.login({ sub: 'g5', email: 'five@gmail.com' });
  const secret = process.env.JWT_SECRET!;
  const badTokens = [
    undefined,
    'junk',
    jwt.sign({}, 'another-secret-another-secret-another', { subject: user.id }),
    jwt.sign({}, secret, { subject: user.id, expiresIn: -1 }),
    jwt.sign({}, '', { subject: user.id, algorithm: 'none' })
  ];
  for (const token of badTokens) {
    assert.equal((await s.call('GET', '/api/me', undefined, token)).status, 401);
    assert.equal((await s.call('GET', '/api/me/workouts', undefined, token)).status, 401);
    assert.equal((await s.call('DELETE', '/api/me', undefined, token)).status, 401);
  }
});

test('profile is saved, replaced and returned', async () => {
  const { token } = await s.login({ sub: 'g6', email: 'six@gmail.com' });
  assert.equal((await s.call('GET', '/api/me', undefined, token)).json.profile, null);
  assert.equal((await s.call('PUT', '/api/me/profile', profile, token)).status, 200);
  const me = (await s.call('GET', '/api/me', undefined, token)).json;
  assert.deepEqual(me.profile, profile);
  assert.equal((await s.call('GET', '/api/me', undefined, me.token)).status, 200);

  await s.call('PUT', '/api/me/profile', { ...profile, goal: 'home', membership: null }, token);
  assert.deepEqual((await s.call('GET', '/api/me', undefined, token)).json.profile, {
    ...profile,
    goal: 'home',
    membership: null
  });

  const membership = profile.membership;
  for (const bad of [
    {},
    { ...profile, goal: 'yoga' },
    { ...profile, daysPerWeek: 7 },
    { ...profile, membership: { ...membership, gymName: 'a\u0000b' } },
    { ...profile, membership: { ...membership, endDate: '2026-02-30' } },
    { ...profile, membership: { ...membership, endDate: '2026-11-01' } }
  ]) {
    assert.equal((await s.call('PUT', '/api/me/profile', bad, token)).status, 400);
  }
});

test('workouts sent twice are stored once, newest first', async () => {
  const { token } = await s.login({ sub: 'g7', email: 'seven@gmail.com' });
  const first = workout();
  const newer = { ...workout(), performedAt: '2026-12-31T10:00:00.000Z' };
  assert.equal((await s.call('POST', '/api/me/workouts', { workouts: [first, first] }, token)).status, 201);
  assert.equal((await s.call('POST', '/api/me/workouts', { workouts: [first, newer] }, token)).status, 201);
  const { workouts } = (await s.call('GET', '/api/me/workouts', undefined, token)).json;
  assert.deepEqual(workouts, [newer, first]);

  const set = { reps: -1, weight: 5 };
  for (const workouts of [
    [],
    'x',
    [{ ...first, id: '1' }],
    [{ ...first, performedAt: 'soon' }],
    [{ ...first, performedAt: '+010000-01-01T00:00:00.000Z' }],
    [{ ...first, performedAt: '0000-01-01T00:00:00.000Z' }],
    [{ ...first, exercises: [{ exerciseId: 'squat', sets: [set] }] }],
    Array.from({ length: 51 }, () => workout())
  ]) {
    assert.equal((await s.call('POST', '/api/me/workouts', { workouts }, token)).status, 400);
  }
});

test('one user cannot see or overwrite another user\'s workout', async () => {
  const a = await s.login({ sub: 'g8', email: 'eight@gmail.com' });
  const b = await s.login({ sub: 'g9', email: 'nine@gmail.com' });
  const mine = workout();
  await s.call('POST', '/api/me/workouts', { workouts: [mine] }, a.token);
  assert.deepEqual((await s.call('GET', '/api/me/workouts', undefined, b.token)).json.workouts, []);
  await s.call('POST', '/api/me/workouts', { workouts: [workout(mine.id, 999)] }, b.token);
  assert.deepEqual((await s.call('GET', '/api/me/workouts', undefined, a.token)).json.workouts, [mine]);
});

test('deleting an account removes its data and only its data', async () => {
  const a = await s.login({ sub: 'g10', email: 'ten@gmail.com' });
  const b = await s.login({ sub: 'g11', email: 'eleven@gmail.com' });
  for (const { token } of [a, b]) {
    await s.call('PUT', '/api/me/profile', profile, token);
    await s.call('POST', '/api/me/workouts', { workouts: [workout()] }, token);
  }
  assert.equal((await s.call('DELETE', '/api/me', undefined, a.token)).status, 200);
  for (const table of ['profiles', 'workout_logs']) {
    const { rows } = await s.supabase.db.query(`select 1 from ${table} where user_id = $1`, [a.user.id]);
    assert.equal(rows.length, 0);
  }
  assert.equal((await s.call('GET', '/api/me', undefined, a.token)).status, 401);
  assert.equal((await s.call('PUT', '/api/me/profile', profile, a.token)).status, 401);
  assert.equal((await s.call('POST', '/api/me/workouts', { workouts: [workout()] }, a.token)).status, 401);
  assert.equal((await s.call('GET', '/api/me/workouts', undefined, b.token)).json.workouts.length, 1);
});

test('the public key can reach no table once every migration has run', async () => {
  for (const table of ['users', 'profiles', 'workout_logs']) {
    const res = await fetch(`${s.supabase.url}/rest/v1/${table}?select=*`, { headers: { apikey: 'public' } });
    assert.equal(res.status, 403, table);
  }
  const insert = await fetch(`${s.supabase.url}/rest/v1/users`, {
    method: 'POST',
    headers: { apikey: 'public' },
    body: JSON.stringify({ name: 'x', email: 'x@x.com', password: 'x' })
  });
  assert.equal(insert.status, 403);
});

test('unknown routes return JSON and the home page still answers', async () => {
  assert.equal((await s.call('GET', '/nope')).json.message, 'Not found');
  assert.equal((await s.call('GET', '/')).text, 'Muscleyug backend is running!');
});

test('login attempts are limited', async () => {
  const statuses = await Promise.all(
    Array.from({ length: 110 }, () => s.call('POST', '/api/auth/google', {}).then((r) => r.status))
  );
  assert.ok(statuses.includes(429));
  assert.equal((await s.call('GET', '/')).status, 200);
});
