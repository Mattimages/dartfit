import { readdirSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Db {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
  kind: 'pg' | 'pglite';
}

/** Postgres in production (DATABASE_URL), embedded PGlite in dev/test. Same SQL either way. */
export async function openDb(opts: { url?: string; pgliteDir?: string }): Promise<Db> {
  if (opts.url) {
    const pg = await import('pg');
    const pool = new pg.default.Pool({
      connectionString: verifiedSsl(opts.url),
      max: 5,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 20_000,
    });
    // The hosted database goes to sleep when it is quiet and drops idle connections. Without a
    // listener that is an uncaught error, which takes the whole server down.
    pool.on('error', (e) => console.warn('idle database connection dropped:', e.message));
    // numeric → number (all our numerics are small specs and prices)
    pg.default.types.setTypeParser(1700, (v: string) => Number(v));
    pg.default.types.setTypeParser(20, (v: string) => Number(v));
    return {
      kind: 'pg',
      async query(sql, params) {
        return (await pool.query(sql, params as unknown[])).rows;
      },
      async exec(sql) {
        await pool.query(sql);
      },
      close: () => pool.end(),
    };
  }
  const { PGlite, types } = await import('@electric-sql/pglite');
  if (opts.pgliteDir) mkdirSync(opts.pgliteDir, { recursive: true });
  const db = new PGlite(opts.pgliteDir, {
    parsers: { [types.NUMERIC]: (v: string) => Number(v), [types.INT8]: (v: string) => Number(v) },
  });
  await db.waitReady;
  return {
    kind: 'pglite',
    async query(sql, params) {
      return (await db.query(sql, params as unknown[])).rows as never;
    },
    async exec(sql) {
      await db.exec(sql);
    },
    close: () => db.close(),
  };
}

/**
 * `sslmode=require` already means full certificate checks in today's driver; saying so keeps it that
 * way when the next major version changes the meaning (and stops a warning in the log per start).
 */
export const verifiedSsl = (url: string) =>
  url.replace(/([?&]sslmode=)(prefer|require|verify-ca)\b/, '$1verify-full');

/**
 * A database that opens on the first query instead of at start-up, so everything that doesn't need
 * it (photos, the visitor's country, shop links) answers at once. A failed start is tried again by
 * the next query.
 */
export function lazyDb(kind: Db['kind'], open: () => Promise<Db>): Db {
  let opening: Promise<Db> | null = null;
  const db = () => {
    opening ??= open().catch((e: unknown) => {
      opening = null;
      throw e;
    });
    return opening;
  };
  return {
    kind,
    query: async (sql, params) => (await db()).query(sql, params),
    exec: async (sql) => (await db()).exec(sql),
    close: async () => void (opening && (await opening).close()),
  };
}

const MIGRATIONS = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');

export async function migrate(db: Db): Promise<string[]> {
  await db.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
  );
  const done = new Set(
    (await db.query<{ name: string }>('SELECT name FROM schema_migrations')).map((r) => r.name),
  );
  const applied: string[] = [];
  for (const file of readdirSync(MIGRATIONS)
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    if (done.has(file)) continue;
    await db.exec(readFileSync(join(MIGRATIONS, file), 'utf8'));
    await db.query('INSERT INTO schema_migrations(name) VALUES ($1) ON CONFLICT DO NOTHING', [file]);
    applied.push(file);
  }
  return applied;
}
