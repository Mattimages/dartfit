/**
 * Anonymous hand samples: one row per fitting, kept to calibrate the scan and improve the engine.
 * Only rounded numbers and multiple-choice answers; no account, no fit id, no timestamp finer than
 * the month, no free text. See migrations/003_hand_samples.sql.
 */
import { config, median, type Answers, type Fit, type Measurements } from '@dartfit/engine';
import type { Db } from './db.js';

const r0 = (v: number | undefined | null) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null;
const r1 = (v: number | undefined | null) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 10) / 10 : null;

/** The answers that describe how someone throws; nothing typed, nothing about their current shop. */
const KEEP: Array<keyof Answers> = [
  'tip',
  'hold',
  'fingers',
  'throwStyle',
  'moisture',
  'gripFeel',
  'thickness',
  'budgetUsd',
];

export function sampleRow(
  f: Fit,
  body: { measurements?: Measurements; answers: Answers },
  country: string | null,
  bestVariantId: string | null,
  now = new Date(),
) {
  const m = body.measurements;
  const a = body.answers;
  const source = m ? ((m.samples ?? 0) > 0 ? 'scan' : 'manual') : a.heightCm ? 'height' : 'none';
  const wide = Object.entries(m?.fingerMm ?? {}).map(
    ([f, mm]) => (mm * config.fingers.breadthMm.index) / config.fingers.breadthMm[f as 'index'],
  );
  const answers: Record<string, unknown> = {};
  for (const k of KEEP) if (a[k] !== undefined) answers[k] = a[k];
  if (a.current?.weightG) answers.currentWeightG = r1(a.current.weightG);
  return {
    month: now.toISOString().slice(0, 7),
    country,
    source,
    hand_length_mm: r0(m?.handLengthMm),
    palm_width_mm: r0(m?.palmWidthMm),
    index_length_mm: r0(m?.indexLengthMm),
    middle_length_mm: r0(m?.middleLengthMm),
    thumb_index_span_mm: r0(m?.thumbIndexSpanMm),
    finger_width_mm: wide.length ? r0(median(wide)) : null,
    height_cm: r0(a.heightCm),
    forearm_cm: r0(a.forearmCm),
    answers,
    ideal_weight_g: r1(f.barrel.massG),
    ideal_length_mm: r1(f.barrel.lengthMm),
    ideal_diameter_mm: r1(f.barrel.diameterMm),
    best_variant_id: bestVariantId,
  };
}

export async function saveHandSample(
  db: Db,
  f: Fit,
  body: { measurements?: Measurements; answers: Answers },
  country: string | null,
  bestVariantId: string | null,
  engineVersion = f.engineVersion,
) {
  const s = sampleRow(f, body, country, bestVariantId);
  await db.query(
    `INSERT INTO hand_samples(month, country, engine_version, source, hand_length_mm, palm_width_mm, index_length_mm,
       middle_length_mm, thumb_index_span_mm, height_cm, forearm_cm, answers, ideal_weight_g, ideal_length_mm,
       ideal_diameter_mm, best_variant_id, finger_width_mm)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
    [
      s.month,
      s.country,
      engineVersion,
      s.source,
      s.hand_length_mm,
      s.palm_width_mm,
      s.index_length_mm,
      s.middle_length_mm,
      s.thumb_index_span_mm,
      s.height_cm,
      s.forearm_cm,
      JSON.stringify(s.answers),
      s.ideal_weight_g,
      s.ideal_length_mm,
      s.ideal_diameter_mm,
      s.best_variant_id,
      s.finger_width_mm,
    ],
  );
}

const COLS = [
  'month',
  'country',
  'engine_version',
  'source',
  'hand_length_mm',
  'palm_width_mm',
  'index_length_mm',
  'middle_length_mm',
  'thumb_index_span_mm',
  'finger_width_mm',
  'height_cm',
  'forearm_cm',
  'hold',
  'fingers',
  'throwStyle',
  'moisture',
  'gripFeel',
  'thickness',
  'currentWeightG',
  'ideal_weight_g',
  'ideal_length_mm',
  'ideal_diameter_mm',
  'best_variant_id',
];

/** Flat CSV, one sample per line, answers spread into their own columns. */
export function handSamplesCsv(rows: Record<string, unknown>[]): string {
  const cell = (v: unknown) => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map((r) => {
    const a = (typeof r.answers === 'string' ? JSON.parse(r.answers) : r.answers) as Record<string, unknown>;
    return COLS.map((c) => cell(c in r ? r[c] : a?.[c])).join(',');
  });
  return [COLS.join(','), ...lines].join('\n') + '\n';
}

/** Medians only over at least this many hands, so a line never describes one person. */
const MIN_HANDS = 5;

/**
 * How the scanned hands compare with each other, one line per engine version and way of scanning:
 * medians (and the middle half) of their proportions. The engine reads a scan against a reference
 * hand; when real hands sit far from it, every visitor gets the same "very slender" advice, and
 * nobody notices from the site itself. Someone who scans five times counts once: samples carry no
 * person, so the same country and height is taken as the same hand. Those repeats also show how far
 * two scans of one hand differ ("repeat", in %). A hand measured with a card is also set against what
 * its owner's height predicts: people differ by ±4% there, so a middle half much wider than that means
 * the scan is off. Ends up in the server log.
 */
export async function handStats(db: Db): Promise<string[]> {
  const q = (x: string) =>
    `percentile_cont(ARRAY[0.25, 0.5, 0.75]) WITHIN GROUP (ORDER BY ${x})::text AS ${x}`;
  const m = (x: string, as: string) => `percentile_cont(0.5) WITHIN GROUP (ORDER BY ${x}) AS ${as}`;
  const rows = await db.query<Record<string, number | string>>(
    `WITH hands AS (
       SELECT engine_version AS v, (hand_length_mm = $1) AS free, count(*)::int AS scans,
         ${m('middle_length_mm::float8 / palm_width_mm', 'middle_palm')},
         ${m('palm_width_mm::float8 / hand_length_mm', 'palm_hand')},
         ${m('index_length_mm::float8 / hand_length_mm', 'index_hand')},
         ${m('middle_length_mm::float8 / hand_length_mm', 'middle_hand')},
         ${m('finger_width_mm::float8 / hand_length_mm', 'finger_hand')},
         ${m('hand_length_mm::float8', 'hand')},
         ${m('hand_length_mm::float8 / (10 * height_cm * $2::float8)', 'height')},
         coalesce(var_samp(ln(middle_length_mm::float8 / palm_width_mm)), 0) AS wobble
       FROM hand_samples
       WHERE source = 'scan' AND hand_length_mm > 0 AND palm_width_mm > 0 AND index_length_mm > 0 AND middle_length_mm > 0
       GROUP BY 1, 2, country, height_cm)
     SELECT v, free, count(*)::int AS n, sum(scans)::int AS scans,
       round((100 * sqrt(sum(wobble * (scans - 1)) / nullif(sum(scans - 1), 0)))::numeric, 1)::text AS repeat,
       ${['middle_palm', 'palm_hand', 'index_hand', 'middle_hand', 'finger_hand', 'hand', 'height'].map(q).join(', ')}
     FROM hands GROUP BY 1, 2 HAVING count(*) >= ${MIN_HANDS} ORDER BY 1, 2`,
    // A scan without a card is stored at the reference length: only its proportions are real.
    [config.reference.handLength.mu, config.body.handPerHeight],
  );
  const show = (x: unknown) =>
    String(x)
      .replace(/[{}]/g, '')
      .split(',')
      .map((y) => Number(Number(y).toFixed(3)))
      .join('/');
  return rows.map(
    (r) =>
      `hand samples, engine ${r.v}, ${r.free ? 'no card' : 'card'}, n=${r.n} (${r.scans} scans): middle/palm ${show(r.middle_palm)}, palm/hand ${show(r.palm_hand)}, index/hand ${show(r.index_hand)}, middle/hand ${show(r.middle_hand)}${r.finger_hand === null ? '' : `, finger width/hand ${show(r.finger_hand)}`}, hand ${show(r.hand)} mm${r.free || r.height === null ? '' : ` (${show(r.height)} of what height predicts)`}, repeat ±${r.repeat ?? '?'}%`,
  );
}
