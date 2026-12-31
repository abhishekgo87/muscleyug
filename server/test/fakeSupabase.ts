// A small stand-in for Supabase: the project's real migrations on an in-memory Postgres,
// behind the few PostgREST calls the repositories make. Tests never touch the real database.
import fs from 'fs';
import http from 'http';
import path from 'path';
import { AddressInfo } from 'net';
import { PGlite } from '@electric-sql/pglite';

export const ANON_KEY = 'test-anon-key';
export const SERVICE_KEY = 'test-service-key';

const MIGRATIONS = path.join(__dirname, '../../supabase/migrations');
const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

export const startFakeSupabase = async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    grant usage on schema public to anon, authenticated, service_role;
  `);

  const pending = fs.readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
  const migrateTo = async (last: string) => {
    while (pending.length && pending[0]! <= `${last}~`) {
      await db.exec(fs.readFileSync(path.join(MIGRATIONS, pending.shift()!), 'utf8'));
    }
  };

  const handle = async (req: http.IncomingMessage, body: string) => {
    const url = new URL(req.url!, 'http://localhost');
    const table = `public.${quote(url.pathname.replace('/rest/v1/', ''))}`;
    const role = req.headers.apikey === SERVICE_KEY ? 'service_role' : 'anon';
    const params: unknown[] = [];
    const param = (value: unknown) => {
      params.push(value !== null && typeof value === 'object' ? JSON.stringify(value) : value);
      return `$${params.length}`;
    };

    const filters: string[] = [];
    let tail = '';
    for (const [key, value] of url.searchParams) {
      if (key === 'limit') tail += ` limit ${Number(value)}`;
      else if (key === 'order') {
        const cols = value.split(',').map((c) => {
          const [name, dir] = c.split('.');
          return `${quote(name!)} ${dir === 'desc' ? 'desc' : 'asc'}`;
        });
        tail = ` order by ${cols.join(', ')}${tail}`;
      } else if (value.startsWith('eq.')) filters.push(`${quote(key)}::text = ${param(value.slice(3))}`);
    }
    const where = filters.length ? ` where ${filters.join(' and ')}` : '';

    let sql = '';
    if (req.method === 'GET') sql = `select to_jsonb(t) as row from (select * from ${table}${where}${tail}) t`;
    if (req.method === 'DELETE') sql = `delete from ${table}${where}`;
    if (req.method === 'PATCH') {
      const sets = Object.entries(JSON.parse(body)).map(([k, v]) => `${quote(k)} = ${param(v)}`);
      sql = `update ${table} set ${sets.join(', ')}${where}`;
    }
    if (req.method === 'POST') {
      const rows = [JSON.parse(body)].flat() as Record<string, unknown>[];
      const cols = Object.keys(rows[0]!);
      const values = rows.map((r) => `(${cols.map((c) => param(r[c] ?? null)).join(', ')})`);
      sql = `insert into ${table} (${cols.map(quote).join(', ')}) values ${values.join(', ')}`;
      const conflict = url.searchParams.get('on_conflict');
      if (conflict) {
        const keys = conflict.split(',');
        const sets = cols.filter((c) => !keys.includes(c)).map((c) => `${quote(c)} = excluded.${quote(c)}`);
        sql += ` on conflict (${keys.map(quote).join(', ')}) do update set ${sets.join(', ')}`;
      }
    }
    return db.transaction(async (tx) => {
      await tx.exec(`set local role ${role}`);
      return (await tx.query<{ row: unknown }>(sql, params)).rows.map((r) => r.row);
    });
  };

  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', async () => {
      res.setHeader('content-type', 'application/json');
      try {
        const rows = await handle(req, body);
        res.statusCode = req.method === 'GET' ? 200 : req.method === 'POST' ? 201 : 204;
        res.end(req.method === 'GET' ? JSON.stringify(rows) : undefined);
      } catch (err) {
        const { code, message } = err as { code?: string; message: string };
        res.statusCode = code === '23505' ? 409 : code === '42501' ? 403 : 400;
        res.end(JSON.stringify({ code, message, details: null, hint: null }));
      }
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    db,
    migrateTo,
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    stop: async () => {
      server.closeAllConnections();
      server.close();
      await db.close();
    }
  };
};
