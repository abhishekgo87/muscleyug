import { AddressInfo } from 'net';
import { mock } from 'node:test';
import { startFakeSupabase, SERVICE_KEY } from './fakeSupabase';

export interface GoogleUser {
  sub: string;
  email: string;
  name?: string;
  email_verified?: boolean;
}

/** Starts the real app against the fake Supabase. Call once per test file. */
export const startServer = async ({ key = SERVICE_KEY, migration = '999' } = {}) => {
  const supabase = await startFakeSupabase();
  await supabase.migrateTo(migration);
  // Set before the app loads: dotenv never overrides these, so a real .env cannot leak in.
  Object.assign(process.env, {
    SUPABASE_URL: supabase.url,
    SUPABASE_KEY: key,
    JWT_SECRET: 'test-secret-that-is-longer-than-32-characters',
    GOOGLE_CLIENT_ID: 'test-client-id',
    NODE_ENV: 'test'
  });
  const { default: app } = await import('../src/app');
  const { OAuth2Client } = await import('google-auth-library');

  // Stands in for Google: the "token" is the account itself, as JSON.
  const verify = mock.method(OAuth2Client.prototype, 'verifyIdToken', (async ({ idToken }: { idToken: string }) => ({
    getPayload: () => ({ email_verified: true, ...JSON.parse(idToken) })
  })) as never);

  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      ...(body !== undefined && { body: typeof body === 'string' ? body : JSON.stringify(body) })
    });
    const text = await res.text();
    let json: any = null;
    try {
      json = JSON.parse(text);
    } catch {
      // Not JSON: the test looks at text instead.
    }
    return { status: res.status, json, text, headers: res.headers };
  };

  return {
    supabase,
    verify,
    base,
    call,
    login: async (user: GoogleUser) => (await call('POST', '/api/auth/google', { idToken: JSON.stringify(user) })).json,
    stop: async () => {
      server.closeAllConnections();
      server.close();
      await supabase.stop();
    }
  };
};
