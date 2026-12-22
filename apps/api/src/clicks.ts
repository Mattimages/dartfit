/**
 * How often visitors go on to a shop, for the server log: totals only, per shop, per month and per country.
 * No fit, no person, no time of day.
 */
import type { Db } from './db.js';

export async function clickStats(db: Db): Promise<string[]> {
  const rows = await db.query<{ retailer: string; month: string; country: string; n: number; darts: number }>(
    `SELECT retailer, to_char(created_at, 'YYYY-MM') AS month, coalesce(country, '?') AS country,
       count(*)::int AS n, count(DISTINCT variant_id)::int AS darts
     FROM clicks GROUP BY 1, 2, 3 ORDER BY 2, 1, 4 DESC`,
  );
  const lines = new Map<string, { n: number; from: string[] }>();
  for (const r of rows) {
    const key = `${r.month} ${r.retailer}`;
    const line = lines.get(key) ?? { n: 0, from: [] };
    line.n += r.n;
    line.from.push(`${r.country} ${r.n} (${r.darts} darts)`);
    lines.set(key, line);
  }
  const total = rows.reduce((sum, r) => sum + r.n, 0);
  // Which button they used: a dart's own page or a search (the app), or a link on a static page (auto).
  const kinds = await db.query<{ month: string; kind: string; n: number }>(
    `SELECT to_char(created_at, 'YYYY-MM') AS month, split_part(offer_id, ':', 1) AS kind, count(*)::int AS n
     FROM clicks GROUP BY 1, 2 ORDER BY 1, 3 DESC, 2`,
  );
  const months = [...new Set(kinds.map((k) => k.month))];
  return [
    `shop clicks: ${total} in all`,
    ...months.map(
      (m) =>
        `shop clicks, ${m} by link: ${kinds
          .filter((k) => k.month === m)
          .map((k) => `${k.kind} ${k.n}`)
          .join(', ')}`,
    ),
    ...[...lines].map(([key, l]) => `shop clicks, ${key}: ${l.n}, from ${l.from.join(', ')}`),
  ];
}

/** True once per release: the first server that starts with it writes its name down. */
export async function firstStartOf(db: Db, release: string | undefined): Promise<boolean> {
  if (!release) return false;
  const rows = await db.query(
    `INSERT INTO meta(key, value) VALUES ('stats_logged', $1)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = now() WHERE meta.value <> excluded.value
     RETURNING key`,
    [release],
  );
  return rows.length > 0;
}
