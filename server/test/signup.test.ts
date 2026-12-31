import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ANON_KEY } from './fakeSupabase';
import { startServer } from './helpers';

const valid = { name: '  Asha ', email: ' ASHA@Example.com ', password: 'secret1' };
let s: Awaited<ReturnType<typeof startServer>>;

// Begins as the project was before login existed: anon key, first three migrations.
before(async () => {
  s = await startServer({ key: ANON_KEY, migration: '003' });
});
after(() => s.stop());

const signup = (body?: unknown) => s.call('POST', '/api/auth/signup', body);

test('signup works on the old database with the old key', async () => {
  const res = await signup(valid);
  assert.equal(res.status, 201);
  assert.equal(res.json.message, 'User successfully created!');
  assert.deepEqual(Object.keys(res.json.user), ['id', 'name', 'email', 'created_at']);
  assert.equal(res.json.user.name, 'Asha');
  assert.equal(res.json.user.email, 'asha@example.com');
  const { rows } = await s.supabase.db.query<{ password: string }>('select password from users');
  assert.match(rows[0]!.password, /^\$2[aby]\$10\$/);
});

test('signup still works with the old key after migrations 004 and 005', async () => {
  await s.supabase.migrateTo('005');
  assert.equal((await signup({ ...valid, email: 'second@example.com' })).status, 201);
});

test('after 005 the public key cannot tie a Google account to someone else\'s email', async () => {
  const insert = (body: object) =>
    fetch(`${s.supabase.url}/rest/v1/users`, { method: 'POST', headers: { apikey: ANON_KEY }, body: JSON.stringify(body) });
  const row = { name: 'x', email: 'victim@example.com', password: 'x' };
  assert.equal((await insert({ ...row, google_id: 'attacker' })).status, 403);
});

test('the same email cannot sign up twice', async () => {
  const res = await signup(valid);
  assert.equal(res.status, 409);
  assert.equal(res.json.message, 'An account with this email already exists');
});

test('bad input gets a 400 with a message', async () => {
  const bad = [
    undefined,
    {},
    { ...valid, name: 5 },
    { ...valid, name: '   ' },
    { ...valid, name: 'a\u0000b' },
    { ...valid, name: '\ud83d' },
    { ...valid, email: 'a\u0000b@x.com' },
    { ...valid, email: 'not-an-email' },
    { ...valid, password: '12345' },
    { ...valid, password: 'x'.repeat(73) },
    '{broken'
  ];
  for (const body of bad) {
    const res = await signup(body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(res.json.success, false);
    assert.ok(res.json.message);
  }
});

test('a database failure does not leak details', async (t) => {
  t.mock.method(console, 'error', () => {});
  await s.supabase.migrateTo('006');
  const res = await signup({ ...valid, email: 'third@example.com' });
  assert.equal(res.status, 500);
  assert.deepEqual(res.json, { success: false, message: 'Server error' });
});
