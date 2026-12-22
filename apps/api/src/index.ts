/**
 * Vercel entry: the API as a function. Vercel's Express support takes the default export; there is
 * no port to open and no in-process worker. Background jobs (link checks, retention, price alerts)
 * run when Vercel Cron calls /api/cron/jobs (see vercel.json). `src/main.ts` stays the entry for
 * Docker and local development.
 */
import { createApp } from './app.js';
import { syncCatalogue } from './catalogue.js';
import { lazyDb, migrate, openDb, type Db } from './db.js';
import { loadEnv } from './env.js';
import { anthropicClient } from './explain.js';
import { announceVariants, runDueJobs, scheduleDaily, webPusher } from './jobs.js';
import { createMailer } from './mail.js';
import { handStats } from './samples.js';

const env = loadEnv();
// Opened by the first query, so a server that has just started answers photos, the visitor's country
// and shop links at once. Production requires DATABASE_URL (loadEnv enforces it); /tmp is the only
// writable place otherwise.
const db = lazyDb(env.DATABASE_URL ? 'pg' : 'pglite', async () => {
  const opened = await openDb({ url: env.DATABASE_URL, pgliteDir: env.PGLITE_DIR ?? '/tmp/pglite' });
  // Preview deployments share the live database: they may read it, but never change its tables or
  // put an unreleased catalogue in it.
  if (process.env.VERCEL_ENV !== 'preview') {
    await migrate(opened);
    // The first start after a release with new darts also logs how the scanned hands compare.
    if (await syncCatalogue(opened, (ids) => announceVariants(opened, ids))) await logHandStats(opened);
  }
  return opened;
});

const mailer = createMailer(db, env);
const explainClient = env.ANTHROPIC_API_KEY
  ? await anthropicClient(env.ANTHROPIC_API_KEY, env.EXPLAIN_MODEL)
  : null;

async function runJobs() {
  await scheduleDaily(db);
  await runDueJobs({
    db,
    env,
    mailer,
    pusher: await webPusher(env),
    fetchStatus: async (url: string) =>
      (await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10_000) })).status,
  });
  await logHandStats(db);
}

async function logHandStats(on: Db) {
  for (const line of await handStats(on)) console.info(line);
}

export default createApp({ db, env, mailer, explainClient, runJobs });
