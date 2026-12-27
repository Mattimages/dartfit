import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../src/app.js';
import { loadCatalogue } from '@dartfit/catalogue';
import { activeVariants, restock, shelf, syncCatalogue } from '../src/catalogue.js';
import { lazyDb, migrate, openDb, verifiedSsl, type Db } from '../src/db.js';
import { loadEnv, type Env } from '../src/env.js';
import type { ExplainClient } from '../src/explain.js';
import { announceVariants, runDueJobs, scheduleDaily, type Pusher } from '../src/jobs.js';
import { createMailer } from '../src/mail.js';
import { handStats } from '../src/samples.js';
import { clickStats, firstStartOf } from '../src/clicks.js';

const answers = {
  tip: 'steel',
  hold: 'middle',
  fingers: 3,
  throwStyle: 'unsure',
  moisture: 'normal',
  gripFeel: 3,
  thickness: 'auto',
};
const measurements = {
  handLengthMm: 185,
  palmWidthMm: 78,
  indexLengthMm: 78,
  middleLengthMm: 85,
  thumbIndexSpanMm: 120,
  spreadMm: 1.1,
  samples: 18,
  calibrated: false,
};

let db: Db;
let env: Env;
let app: Express;
let fakeAi: { next: string; calls: number } = { next: '', calls: 0 };
const pushes: object[] = [];

const client: ExplainClient = {
  async complete() {
    fakeAi.calls++;
    return fakeAi.next;
  },
};
const pusher: Pusher = {
  async send(_s, p) {
    pushes.push(p);
    return 'ok';
  },
};
const jobDeps = () => ({
  db,
  env,
  mailer: createMailer(db, env),
  pusher,
  fetchStatus: async (u: string) =>
    u.includes('rd-javelin-21') || u.includes('red-dragon-javelin-steel-tip-darts-21gm') ? 404 : 200,
});

async function outbox(to: string) {
  return db.query<{ subject: string; body_text: string; kind: string }>(
    'SELECT subject, body_text, kind FROM outbox WHERE to_email=$1 ORDER BY id',
    [to],
  );
}

async function signIn(agent: ReturnType<typeof request.agent>, email: string, extra: object = {}) {
  await agent
    .post('/api/auth/request')
    .send({ email, confirmsAge16: true, ...extra })
    .expect(200);
  const mails = await outbox(email);
  const link = mails.at(-1)!.body_text.match(/token=([\w-]+)/)![1];
  return agent.get(`/api/auth/verify?token=${link}`).expect(302);
}

beforeAll(async () => {
  env = loadEnv({ NODE_ENV: 'test', ADMIN_EMAILS: 'admin@example.com', PUBLIC_URL: 'http://localhost:3000' });
  db = await openDb({});
  await migrate(db);
  await syncCatalogue(db);
  app = createApp({ db, env, mailer: createMailer(db, env), explainClient: client });
});
afterAll(async () => db.close());

describe('fit', () => {
  it('returns bands, picks with offers and a pro twin, and stores only numbers', async () => {
    const r = await request(app).post('/api/fit').send({ measurements, answers, lang: 'nl' }).expect(200);
    expect(r.body.fit.weight.band).toEqual([21, 23]);
    expect(r.body.recommendation.picks[0].role).toBe('best');
    expect(r.body.recommendation.picks[0].offers.map((o: { retailer: string }) => o.retailer)).toEqual([
      'amazon_nl',
    ]);
    expect(r.body.proTwin.pro.name).toBeTruthy();
    const row = (
      await db.query<{ measurements: object }>('SELECT measurements FROM fits WHERE id=$1', [r.body.id])
    )[0]!;
    expect(Object.keys(row.measurements).sort()).toEqual(Object.keys(measurements).sort());
  });

  it('rejects out-of-range input', async () => {
    await request(app)
      .post('/api/fit')
      .send({ answers: { ...answers, fingers: 7 } })
      .expect(400);
    await request(app)
      .post('/api/fit')
      .send({ measurements: { ...measurements, handLengthMm: 900 }, answers })
      .expect(400);
  });

  it('uses the country header for local offers', async () => {
    const r = await request(app).post('/api/fit').set('cf-ipcountry', 'DE').send({ answers }).expect(200);
    expect(r.body.country).toBe('DE');
    const shops = r.body.recommendation.picks[0].offers.map((o: { retailer: string }) => o.retailer);
    // Darts specialists first, then the big marketplaces; never more than three.
    // Buy buttons are Amazon only: the visitor's tagged store.
    expect(shops).toEqual(['amazon_de']);
    expect(shops.length).toBeLessThanOrEqual(3);
  });

  it('returns the ideal barrel, physics and setup', async () => {
    const r = await request(app).post('/api/fit').send({ measurements, answers }).expect(200);
    expect(r.body.fit.barrel.gripZone).toHaveLength(2);
    expect(r.body.fit.physics.tungstenPct).toBe(90);
    expect(['short', 'inbetween', 'medium']).toContain(r.body.fit.setup.shaft);
  });

  it('fills a current dart picked from the catalogue from our own data', async () => {
    const r = await request(app)
      .post('/api/fit')
      .send({
        answers: {
          ...answers,
          current: { variantId: 'target-littler-g1-23', weightG: 30, feel: 'right', gripFeel: 'too_smooth' },
        },
      })
      .expect(200);
    const reason = r.body.fit.reasons.find((x: { code: string }) => x.code === 'grip_current');
    expect(reason.params.current).toBe(3);
    const w = r.body.fit.reasons.find((x: { code: string }) => x.code === 'weight_current');
    expect(w.params.current).toBe(23);
  });

  it('never recommends a listing whose weight does not fit its size', async () => {
    const r = await request(app)
      .post('/api/fit')
      .send({ answers: { ...answers, fingers: 4, hold: 'rear', throwStyle: 'arc' } })
      .expect(200);
    expect(r.body.recommendation.picks.map((p: { variant: { id: string } }) => p.variant.id)).not.toContain(
      'rd-furnace-24',
    );
    expect(r.body.recommendation.filteredOut.specCheck).toBeGreaterThan(0);
  });

  it('blocks cross-site POSTs, but not the page this API is served with', async () => {
    await request(app).post('/api/fit').set('Origin', 'https://evil.example').send({ answers }).expect(403);
    // A preview deployment has its own address: page and API share it.
    await request(app)
      .post('/api/fit')
      .set('Host', 'dartfit-preview.example')
      .set('Origin', 'https://dartfit-preview.example')
      .send({ answers })
      .expect(200);
  });

  it('gives an opened fit the shops of the country picked since', async () => {
    const fit = await request(app).post('/api/fit').send({ answers, country: 'NL' }).expect(200);
    const shop = async (q: string) => {
      const r = await request(app).get(`/api/fit/${fit.body.id}${q}`).expect(200);
      return [r.body.country, r.body.tiers.premium.offers[0].retailer];
    };
    expect(await shop('')).toEqual(['NL', 'amazon_nl']);
    expect(await shop('?country=de')).toEqual(['DE', 'amazon_de']);
    expect(await shop('?country=nonsense')).toEqual(['NL', 'amazon_nl']);
  });

  it('reads a scan stored by an older engine like a new one', async () => {
    const scan = { ...measurements, palmWidthMm: 69, indexLengthMm: 88, middleLengthMm: 95 };
    const { body } = await request(app).post('/api/fit').send({ answers, measurements: scan }).expect(200);
    const open = async () => (await request(app).get(`/api/fit/${body.id}`).expect(200)).body;
    expect((await open()).measurements.palmWidthMm).toBe(69);
    await db.query(`UPDATE fits SET engine_version='3.4.0' WHERE id=$1`, [body.id]);
    const old = await open();
    expect(old.measurements.palmWidthMm).toBeCloseTo(78, 0);
    expect(old.measurements.middleLengthMm).toBeCloseTo(84.6, 0);
    expect(old.fit.barrel.diameterMm).toBeGreaterThan(body.fit.barrel.diameterMm);
  });

  it('answers a broken request as one, and is not upset by a stray cookie', async () => {
    await request(app)
      .post('/api/fit')
      .set('Content-Type', 'application/json')
      .send('{"answers":')
      .expect(400);
    await request(app).get('/api/catalogue').set('Cookie', 'other=100%; df_session=nope%').expect(200);
  });

  it('sets a strict CSP that still allows WebAssembly', async () => {
    const r = await request(app).get('/api/health').expect(200);
    expect(r.headers['content-security-policy']).toContain("'wasm-unsafe-eval'");
    expect(r.headers['content-security-policy']).not.toContain("'unsafe-inline'");
  });
});

describe('explain', () => {
  it('accepts an AI answer whose numbers are all in the input', async () => {
    const fit = await request(app).post('/api/fit').send({ measurements, answers, lang: 'en' }).expect(200);
    const best = fit.body.recommendation.picks[0].variant;
    fakeAi = {
      next: `The ${best.brand} ${best.model} at ${best.weightG} g sits inside your 21–23 g band. It suits a three-finger middle grip.`,
      calls: 0,
    };
    const r = await request(app).post('/api/explain').send({ fitId: fit.body.id }).expect(200);
    expect(r.body.source).toBe('ai');
  });

  it('falls back to the grounded template when the AI invents numbers twice, and caches', async () => {
    const fit = await request(app)
      .post('/api/fit')
      .send({ measurements, answers: { ...answers, hold: 'front' }, lang: 'nl' })
      .expect(200);
    fakeAi = {
      next: 'Deze dart verbetert je gemiddelde met 12,5 punten en je release met 37 graden, gegarandeerd.',
      calls: 0,
    };
    const r = await request(app).post('/api/explain').send({ fitId: fit.body.id }).expect(200);
    expect(r.body.source).toBe('template');
    expect(fakeAi.calls).toBe(2);
    expect(r.body.text).toMatch(/Je houdt de dart vooraan vast/);
    await request(app).post('/api/explain').send({ fitId: fit.body.id }).expect(200);
    expect(fakeAi.calls).toBe(2); // cached
  });
});

describe('click-outs', () => {
  it('logs the click and redirects to a search at the local shop', async () => {
    const fit = await request(app).post('/api/fit').send({ answers }).expect(200);
    const offer = fit.body.recommendation.picks[0].offers.find(
      (o: { retailer: string }) => o.retailer === 'amazon_nl',
    );
    const r = await request(app).get(`${offer.goUrl}?fit=${fit.body.id}`).expect(302);
    expect(r.headers.location).toMatch(/^https:\/\/www\.amazon\.nl\/s\?k=/);
    const clicks = await db.query('SELECT * FROM clicks WHERE fit_id=$1', [fit.body.id]);
    expect(clicks).toHaveLength(1);
  });

  it('goes to the dart itself where the shop has it, tagged, and else to a search', async () => {
    const to = async (id: string, cty = 'NL') =>
      (
        await request(app)
          .get(`/go/${encodeURIComponent(id)}`)
          .set('x-vercel-ip-country', cty)
          .expect(302)
      ).headers.location as string;
    expect(await to('page:amazon_nl:target-littler-g1-23')).toMatch(
      /^https:\/\/www\.amazon\.nl\/dp\/B0\w{8}/,
    );
    // A page that is no longer on the list still ends in the shop.
    expect(await to('page:amazon_nl:one80-griptron-gt2-22')).toMatch(/^https:\/\/www\.amazon\.nl\/s\?k=/);
  });

  it('a static page sends every reader to the store of their own country', async () => {
    const to = async (cty: string, id = 'target-littler-g1-23') =>
      new URL(
        (await request(app).get(`/go/auto:${id}`).set('x-vercel-ip-country', cty).expect(302)).headers
          .location as string,
      );
    expect((await to('NL')).hostname).toBe('www.amazon.nl');
    expect((await to('GB')).hostname).toBe('www.amazon.co.uk');
    expect((await to('AT')).hostname).toBe('www.amazon.de');
    expect((await to('US')).hostname).toBe('www.amazon.com');
    // No store of ours there: the American one.
    expect((await to('AU')).hostname).toBe('www.amazon.com');
    // Not on amazon.nl, but amazon.de has it and ships to the Netherlands.
    expect((await to('NL', 'target-aspinall-95k-22')).href).toMatch(/^https:\/\/www\.amazon\.de\/dp\//);
    await request(app).get('/go/auto:nothing').expect(404);
  });

  it('never redirects to a shop without an affiliate programme', async () => {
    await request(app).get('/go/azdarts%3Atarget-littler-g1-23').expect(404);
  });

  it('only returns affiliate shop offers', async () => {
    const r = await request(app).post('/api/fit').set('cf-ipcountry', 'NL').send({ answers }).expect(200);
    expect(r.body.recommendation.picks.length).toBeGreaterThan(0);
    for (const p of r.body.recommendation.picks)
      expect(
        p.offers.every((o: { retailer: string }) =>
          ['dartscorner_eu', 'bol', 'amazon_nl', 'amazon_de', 'ebay_nl'].includes(o.retailer),
        ),
      ).toBe(true);
  });

  it('US visitors get Darting.com as their shop, and the partner banner redirects', async () => {
    const r = await request(app)
      .post('/api/fit')
      .set('x-vercel-ip-country', 'US')
      .send({ answers })
      .expect(200);
    const offers = r.body.recommendation.picks.flatMap(
      (p: { offers: Array<{ retailer: string }> }) => p.offers,
    );
    expect(offers.length).toBeGreaterThan(0);
    expect(offers.every((o: { retailer: string }) => ['darting_us', 'amazon_us'].includes(o.retailer))).toBe(
      true,
    );
    // Buy buttons are Amazon only; Darting.com stays as the US partner card.
    expect(r.body.recommendation.picks[0].offers.map((o: { retailer: string }) => o.retailer)).toEqual([
      'amazon_us',
    ]);
    const go = await request(app).get('/go/partner%3Adarting').expect(302);
    expect(go.headers.location).toMatch(/^https:\/\/www\.darting\.com\/\?AFFBanId=10025/);
  });

  it('every country links only to Amazon stores that have a tag: FR goes to amazon.de, BE to amazon.nl', async () => {
    const shopsFor = async (cty: string) => {
      const r = await request(app)
        .post('/api/fit')
        .set('x-vercel-ip-country', cty)
        .send({ answers })
        .expect(200);
      return new Set(
        r.body.recommendation.picks.flatMap((p: { offers: Array<{ retailer: string }> }) =>
          p.offers.map((o) => o.retailer),
        ),
      );
    };
    const fr = await shopsFor('FR');
    expect([...fr].filter((x) => String(x).startsWith('amazon_'))).toEqual(
      fr.has('amazon_de') ? ['amazon_de'] : [],
    );
    expect(fr.has('amazon_fr')).toBe(false);
    expect((await shopsFor('BE')).has('amazon_be')).toBe(false);
  });

  it('sends a buyer on to the shop when the database is down', async () => {
    const down: Db = {
      kind: 'pg',
      query: () => Promise.reject(new Error('database asleep')),
      exec: () => Promise.reject(new Error('database asleep')),
      close: async () => {},
    };
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const shop = createApp({ db: down, env, mailer: createMailer(down, env), explainClient: null });
    const r = await request(shop).get('/go/search:amazon_de:target-littler-g1-23').expect(302);
    expect(r.headers.location).toContain('amazon.de');
    // Also for someone who is signed in (their session can't be looked up now).
    await request(shop)
      .get('/go/search:amazon_de:target-littler-g1-23')
      .set('Cookie', 'df_session=whatever')
      .expect(302);
    await request(shop).get('/api/geo').set('x-vercel-ip-country', 'de').expect(200, { country: 'DE' });
    quiet.mockRestore();
  });

  it('does not count link checkers as clicks', async () => {
    const n = async () => (await db.query('SELECT 1 FROM clicks')).length;
    const before = await n();
    await request(app).head('/go/search:amazon_nl:target-littler-g1-23').expect(302);
    expect(await n()).toBe(before);
    await request(app).get('/go/search:amazon_nl:target-littler-g1-23').expect(302);
    expect(await n()).toBe(before + 1);
  });

  it('lets the shop see which site the buyer comes from, as Amazon asks', async () => {
    const r = await request(app).get('/go/search:amazon_nl:target-littler-g1-23').expect(302);
    expect(r.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  it('logs shop clicks as totals, once per release', async () => {
    const fresh = await openDb({});
    await migrate(fresh);
    expect(await clickStats(fresh)).toEqual(['shop clicks: 0 in all']);
    const add = (retailer: string, country: string, variant: string) =>
      fresh.query(
        "INSERT INTO clicks(offer_id, variant_id, retailer, country, created_at) VALUES ('page:' || $1::text,$1,$2,$3,'2026-12-05')",
        [variant, retailer, country],
      );
    await add('amazon_nl', 'NL', 'a');
    await add('amazon_nl', 'NL', 'b');
    await add('amazon_nl', 'BE', 'a');
    expect(await clickStats(fresh)).toEqual([
      'shop clicks: 3 in all',
      'shop clicks, 2026-12 by link: page 3',
      'shop clicks, 2026-12 amazon_nl: 3, from NL 2 (2 darts), BE 1 (1 darts)',
    ]);
    expect(await firstStartOf(fresh, 'one')).toBe(true);
    expect(await firstStartOf(fresh, 'one')).toBe(false);
    expect(await firstStartOf(fresh, 'two')).toBe(true);
    expect(await firstStartOf(fresh, undefined)).toBe(false);
    await fresh.close();
  });

  it('404s an unknown offer', async () => {
    await request(app).get('/go/nope').expect(404);
  });
});

describe('accounts, saving and alerts (Phase 4 end-to-end)', () => {
  const email = 'player@example.com';
  // Agents are created once the app exists (it is built in the top-level beforeAll).
  let user: ReturnType<typeof request.agent>;
  let admin: ReturnType<typeof request.agent>;
  let fitId = '';
  beforeAll(() => {
    user = request.agent(app);
    admin = request.agent(app);
  });

  it('fit → magic link (age gate + opt-in) → fit saved to the account', async () => {
    const fit = await user.post('/api/fit').send({ measurements, answers }).expect(200);
    fitId = fit.body.id;
    await user.post('/api/auth/request').send({ email, alertsEmail: true }).expect(400); // no age confirmation
    const res = await signIn(user, email, { fitId, alertsEmail: true, feedbackEmail: true });
    expect(res.headers.location).toBe(`/#/fit/${fitId}?saved=1`);
    const me = await user.get('/api/me').expect(200);
    expect(me.body.user.alerts_email).toBe(true);
    expect(me.body.fits[0].id).toBe(fitId);
    const consents = await db.query('SELECT kind, granted FROM consents');
    expect(consents).toEqual(expect.arrayContaining([{ kind: 'alerts_email', granted: true }]));
  });

  it('"keep me posted": alerts on straight away, no confirmation mail, no sign-in', async () => {
    const other = request.agent(app);
    const fit = await other.post('/api/fit').send({ measurements, answers }).expect(200);
    const mail = 'posted@example.com';
    await other
      .post('/api/auth/request')
      .send({ email: mail, fitId: fit.body.id, purpose: 'alerts', confirmsAge16: true, lang: 'en' })
      .expect(200);
    // One optional mail: confirm to keep the account; alerts are already on without it.
    const sent = await outbox(mail);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.subject).toBe('Confirm your email and keep your DartFit account');
    const [u] = await db.query<{ id: string; alerts_email: boolean }>(
      'SELECT id, alerts_email FROM users WHERE email=$1',
      [mail],
    );
    expect(u!.alerts_email).toBe(true);
    const [f] = await db.query<{ user_id: string }>('SELECT user_id FROM fits WHERE id=$1', [fit.body.id]);
    expect(f!.user_id).toBe(u!.id);
    // Not signed in by typing an address; the link does that.
    expect((await other.get('/api/me').expect(200)).body.user).toBeNull();
    const token = sent[0]!.body_text.match(/token=([\w-]+)/)![1];
    const r = await other.get(`/api/auth/verify?token=${token}`).expect(302);
    expect(r.headers.location).toBe(`/#/fit/${fit.body.id}?saved=1&alerts=1`);
    expect((await other.get('/api/me').expect(200)).body.user.email).toBe(mail);
  });

  it('"keep me posted" with an existing address does not move fits into that account', async () => {
    const stranger = request.agent(app);
    const fit = await stranger.post('/api/fit').send({ measurements, answers }).expect(200);
    await stranger
      .post('/api/auth/request')
      .send({ email, fitId: fit.body.id, purpose: 'alerts', confirmsAge16: true })
      .expect(200);
    const [f] = await db.query<{ user_id: string | null }>('SELECT user_id FROM fits WHERE id=$1', [
      fit.body.id,
    ]);
    expect(f!.user_id).toBeNull();
  });

  it('"save your fit": named, still opens before confirming, no alerts; the link signs in', async () => {
    const saver = request.agent(app);
    const fit = await saver.post('/api/fit').send({ measurements, answers }).expect(200);
    const mail = 'saver@example.com';
    await saver
      .post('/api/auth/request')
      .send({
        email: mail,
        fitId: fit.body.id,
        purpose: 'save',
        fitName: 'Mijn nieuwe darts',
        remember: false,
        confirmsAge16: true,
      })
      .expect(200);
    const [u] = await db.query<{ id: string; alerts_email: boolean }>(
      'SELECT id, alerts_email FROM users WHERE email=$1',
      [mail],
    );
    expect(u!.alerts_email).toBe(false);
    const [f] = await db.query<{ user_id: string; label: string }>(
      'SELECT user_id, label FROM fits WHERE id=$1',
      [fit.body.id],
    );
    expect(f).toEqual({ user_id: u!.id, label: 'Mijn nieuwe darts' });
    // Not confirmed yet: the fit still opens from its own link (the result page right after).
    await request(app).get(`/api/fit/${fit.body.id}`).expect(200);
    const sent = (await outbox(mail))[0]!;
    // The mail is about the saved fit, not about alerts (none were turned on).
    expect(sent.body_text).not.toMatch(/alert/i);
    const token = sent.body_text.match(/token=([\w-]+)/)![1];
    const r = await saver.get(`/api/auth/verify?token=${token}`).expect(302);
    expect(r.headers.location).toBe(`/#/fit/${fit.body.id}?saved=1`);
    // "Stay signed in" unticked: a browser-session cookie (no Max-Age / Expires).
    const cookie = String(r.headers['set-cookie']);
    expect(cookie).not.toMatch(/Max-Age|Expires/i);
    // Confirmed: private now, and listed with its name.
    await request(app).get(`/api/fit/${fit.body.id}`).expect(404);
    const me = await saver.get('/api/me').expect(200);
    expect(me.body.fits[0]).toMatchObject({ id: fit.body.id, label: 'Mijn nieuwe darts' });
  });

  it('"save your fit" with the alerts box ticked turns the new-dart alerts on', async () => {
    const fit = await request(app).post('/api/fit').send({ measurements, answers }).expect(200);
    const mail = 'saver-alerts@example.com';
    await request(app)
      .post('/api/auth/request')
      .send({ email: mail, fitId: fit.body.id, purpose: 'save', alertsEmail: true, confirmsAge16: true })
      .expect(200);
    const [u] = await db.query<{ alerts_email: boolean }>('SELECT alerts_email FROM users WHERE email=$1', [
      mail,
    ]);
    expect(u!.alerts_email).toBe(true);
    expect((await outbox(mail))[0]!.body_text).toMatch(/alert/i);
  });

  it('a login link works once only', async () => {
    const mails = await outbox(email);
    const token = mails.find((m) => m.kind === 'login')!.body_text.match(/token=([\w-]+)/)![1];
    const r = await request(app).get(`/api/auth/verify?token=${token}`).expect(302);
    expect(r.headers.location).toContain('error=expired');
  });

  it('a saved fit is private to its owner', async () => {
    await request(app).get(`/api/fit/${fitId}`).expect(404);
    await user.get(`/api/fit/${fitId}`).expect(200);
  });

  it('non-admins cannot add darts', async () => {
    await user.post('/api/admin/variants').send({}).expect(403);
  });

  it('admin launches a matching dart → exactly one alert, even when jobs run twice', async () => {
    await signIn(admin, 'admin@example.com');
    const v = {
      id: 'test-launch-22',
      modelId: 'test-launch',
      brand: 'Testbrand',
      model: 'Launch Straight',
      tip: 'steel',
      weightG: 22,
      lengthMm: 48.5,
      diameterMm: 6.8,
      shape: 'straight',
      balance: 'centre',
      gripIntensity: 3,
      tungstenPct: 90,
      priceUsd: 80,
      sourceUrl: 'https://example.com/launch-22',
    };
    await admin.post('/api/admin/variants').send(v).expect(201);
    await admin.post('/api/admin/variants').send(v).expect(500); // duplicate id is refused by the database
    await runDueJobs(jobDeps());
    await runDueJobs(jobDeps());
    const alerts = (await outbox(email)).filter((m) => m.kind === 'alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]!.subject).toContain('Testbrand Launch Straight 22 g');
    expect(alerts[0]!.body_text).toMatch(/api\/unsubscribe\?u=/);
  });

  it('a non-matching launch sends nothing', async () => {
    await admin
      .post('/api/admin/variants')
      .send({
        id: 'test-heavy-32',
        modelId: 'test-heavy',
        brand: 'Testbrand',
        model: 'Brick',
        tip: 'steel',
        weightG: 32,
        lengthMm: 38,
        diameterMm: 8.4,
        shape: 'tapered',
        balance: 'rear',
        gripIntensity: 5,
        tungstenPct: 80,
        priceUsd: 20,
        sourceUrl: 'https://example.com/brick',
      })
      .expect(201);
    await runDueJobs(jobDeps());
    expect((await outbox(email)).filter((m) => m.kind === 'alert')).toHaveLength(1);
  });

  it('one-click unsubscribe stops further alerts', async () => {
    const link = (await outbox(email))
      .find((m) => m.kind === 'alert')!
      .body_text.match(/(\/api\/unsubscribe\?\S+)/)![1]!;
    await request(app).get(link).expect(200);
    await admin
      .post('/api/admin/variants')
      .send({
        id: 'test-launch2-22',
        modelId: 'test-launch2',
        brand: 'Otherbrand',
        model: 'Launch Two',
        tip: 'steel',
        weightG: 22,
        lengthMm: 48.5,
        diameterMm: 6.8,
        shape: 'straight',
        balance: 'centre',
        gripIntensity: 3,
        tungstenPct: 90,
        priceUsd: 70,
        sourceUrl: 'https://example.com/launch2',
      })
      .expect(201);
    await runDueJobs(jobDeps());
    expect((await outbox(email)).filter((m) => m.kind === 'alert')).toHaveLength(1);
    await request(app)
      .get(link.replace(/s=[^&]+/, 's=forged'))
      .expect(400);
  });

  it('a click-out by an opted-in user schedules the two-week feedback email', async () => {
    await user.get(`/go/search%3Abol%3Atarget-littler-g1-22?fit=${fitId}`).expect(302);
    const jobs = await db.query<{ run_at: Date }>(`SELECT run_at FROM jobs WHERE kind='feedback_email'`);
    expect(jobs).toHaveLength(1);
    expect(new Date(jobs[0]!.run_at).getTime() - Date.now()).toBeGreaterThan(13 * 864e5);
    // Run it as if two weeks had passed, then submit feedback through the signed link.
    await runDueJobs({ ...jobDeps(), now: () => new Date(Date.now() + 15 * 864e5) });
    const mail = (await outbox(email)).find((m) => m.kind === 'feedback')!;
    const q = new URLSearchParams(mail.body_text.match(/feedback\?(\S+)/)![1]!);
    await request(app)
      .post('/api/feedback')
      .send({ u: q.get('u'), x: q.get('x'), s: q.get('s'), bought: true, weightG: 22, feel: 'right' })
      .expect(200);
    await request(app)
      .post('/api/feedback')
      .send({ u: q.get('u'), x: q.get('x'), s: 'forged', bought: true })
      .expect(400);
  });

  it('admin stats show fits, clicks and feedback', async () => {
    const s = await admin.get('/api/admin/stats').expect(200);
    expect(s.body.fits).toBeGreaterThan(3);
    expect(s.body.clicks).toBeGreaterThan(0);
    expect(s.body.feelByWeight).toEqual([{ weight_g: 22, feel: 'right', n: 1 }]);
  });

  it('GDPR export contains the fit and consents; delete erases the account', async () => {
    const ex = await user.get('/api/me/export').expect(200);
    expect(ex.body.fits).toHaveLength(1);
    expect(ex.body.consents.length).toBeGreaterThan(0);
    expect(ex.body.emails.length).toBeGreaterThan(0);
    await user.delete('/api/me').expect(200);
    expect(await db.query('SELECT 1 FROM users WHERE email=$1', [email])).toHaveLength(0);
    // Our copies of the mails (with the address in them) go too.
    expect(await outbox(email)).toHaveLength(0);
    expect(await db.query('SELECT 1 FROM login_tokens WHERE email=$1', [email])).toHaveLength(0);
    expect(await db.query('SELECT 1 FROM fits WHERE id=$1', [fitId])).toHaveLength(0);
  });
});

describe('mail honesty', () => {
  // Their own server, so these requests don't use up the other tests' rate limit.
  const own = () => createApp({ db, env, mailer: createMailer(db, env), explainClient: null });

  it('says whether a mail is really on its way', async () => {
    const ask = { email: 'mail-honest@example.com', confirmsAge16: true, purpose: 'save' };
    const none = await request(own()).post('/api/auth/request').send(ask).expect(200);
    expect(none.body).toEqual({ ok: true, mail: false });
    expect((await request(own()).get('/api/me').expect(200)).body).toEqual({ user: null, mail: false });
    const withMail = { ...env, SMTP_URL: 'smtp://mail.example' } as Env;
    const sent: string[] = [];
    const works = createApp({
      db,
      env: withMail,
      mailer: { send: async (m) => void sent.push(m.to) },
      explainClient: null,
    });
    const ok = await request(works)
      .post('/api/auth/request')
      .send({ ...ask, email: 'b@example.com' });
    expect(ok.body).toEqual({ ok: true, mail: true });
    expect(sent).toEqual(['b@example.com']);
    // The mail server refuses: the fit is saved all the same, and nobody is sent to an empty inbox.
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = createApp({
      db,
      env: withMail,
      mailer: { send: () => Promise.reject(new Error('refused')) },
      explainClient: null,
    });
    const no = await request(broken)
      .post('/api/auth/request')
      .send({ ...ask, email: 'c@example.com' });
    expect(no.status).toBe(200);
    expect(no.body).toEqual({ ok: true, mail: false });
    quiet.mockRestore();
  });

  it('saving several fits in a day does not block signing in', async () => {
    const who = 'saves-a-lot@example.com';
    const site = own();
    for (let i = 0; i < 3; i++)
      await request(site)
        .post('/api/auth/request')
        .send({ email: who, confirmsAge16: true, purpose: 'save' });
    // Those three were earlier today; the new sign-in link must still be made.
    await db.query(`UPDATE login_tokens SET created_at = now() - interval '3 hours' WHERE email=$1`, [who]);
    const before = (await outbox(who)).length;
    await request(site).post('/api/auth/request').send({ email: who, confirmsAge16: true }).expect(200);
    expect((await outbox(who)).length).toBe(before + 1);
  });
});

describe('starting up', () => {
  const counted = (inner: Db) => {
    const seen: string[] = [];
    const spy: Db = {
      ...inner,
      query: (sql, params) => {
        seen.push(sql);
        return inner.query(sql, params);
      },
    };
    return { spy, seen };
  };

  it('reads the list of darts once for many visitors, and again after a new dart or a failure', async () => {
    const fresh = await openDb({});
    await migrate(fresh);
    await syncCatalogue(fresh);
    const { spy, seen } = counted(fresh);
    const lists = await Promise.all([shelf(spy), shelf(spy), shelf(spy)]);
    expect(lists[0]!.length).toBe(loadCatalogue().variants.length);
    expect(seen).toHaveLength(1);
    restock(spy);
    await shelf(spy);
    expect(seen).toHaveLength(2);
    let down = true;
    const shaky = {
      ...fresh,
      query: (async (sql: string, params?: unknown[]) => {
        if (down) throw new Error('asleep');
        return fresh.query(sql, params);
      }) as typeof fresh.query,
    };
    await expect(shelf(shaky)).rejects.toThrow('asleep');
    down = false;
    expect((await shelf(shaky)).length).toBeGreaterThan(100);
    await fresh.close();
  });

  it('copies the catalogue in only when it changed', async () => {
    const fresh = await openDb({});
    await migrate(fresh);
    const { spy, seen } = counted(fresh);
    expect(await syncCatalogue(spy)).toBeGreaterThan(100);
    expect(seen.length).toBeLessThan(10);
    seen.length = 0;
    expect(await syncCatalogue(spy)).toBe(0);
    expect(seen).toHaveLength(1);
    const all = await activeVariants(fresh);
    expect(all.length).toBe(loadCatalogue().variants.length);
    expect(all.find((v) => v.id === 'rd-furnace-24')?.specCheck).toEqual({ listedG: 24, modelG: 32 });
    expect(all.find((v) => v.id === 'target-littler-g1-23')?.specCheck).toBeUndefined();
    // A dart that left the catalogue is switched off at the next change; an admin's own dart stays.
    await fresh.query(
      `INSERT INTO dart_variants(id, model_id, weight_g, length_mm, diameter_mm, tungsten_pct, source_url, verified_at, origin)
       VALUES ('gone-20','target-littler-g1',20,50,6.5,90,'https://x.example',current_date,'catalogue'),
              ('mine-20','target-littler-g1',20,50,6.5,90,'https://x.example',current_date,'admin')`,
    );
    await fresh.query(`UPDATE meta SET value='old' WHERE key='catalogue_hash'`);
    await syncCatalogue(fresh);
    const ids = (await activeVariants(fresh)).map((v) => v.id);
    expect(ids).toContain('mine-20');
    expect(ids).not.toContain('gone-20');
    await fresh.close();
  });

  it('tells players about a dart that comes with a release, but not about a whole first catalogue', async () => {
    const fresh = await openDb({});
    await migrate(fresh);
    const news: string[][] = [];
    const announce = async (ids: string[]) => {
      news.push(ids);
      await announceVariants(fresh, ids);
    };
    await syncCatalogue(fresh, announce);
    expect(news).toEqual([]);
    // Two darts the database doesn't know yet; the furnace's listing doesn't add up, so it stays quiet.
    await fresh.query(`DELETE FROM offers WHERE variant_id IN ('target-littler-g1-23','rd-furnace-24')`);
    await fresh.query(`DELETE FROM dart_variants WHERE id IN ('target-littler-g1-23','rd-furnace-24')`);
    await fresh.query(`UPDATE meta SET value='old' WHERE key='catalogue_hash'`);
    await syncCatalogue(fresh, announce);
    expect(news).toEqual([['target-littler-g1-23']]);
    const jobs = await fresh.query<{ kind: string; payload: object }>('SELECT kind, payload FROM jobs');
    expect(jobs).toEqual([{ kind: 'new_variant_alerts', payload: { variantId: 'target-littler-g1-23' } }]);
    await fresh.close();
  });

  it('opens the database at the first query, and tries again after a failure', async () => {
    let tries = 0;
    const lazy = lazyDb('pglite', async () => {
      if (++tries === 1) throw new Error('asleep');
      return db;
    });
    expect(tries).toBe(0);
    await expect(lazy.query('SELECT 1')).rejects.toThrow('asleep');
    expect(await lazy.query('SELECT 1 AS n')).toEqual([{ n: 1 }]);
    await lazy.query('SELECT 1');
    expect(tries).toBe(2);
  });

  it('spells out full certificate checks for the database connection', () => {
    expect(verifiedSsl('postgres://u:p@h/db?sslmode=require')).toBe(
      'postgres://u:p@h/db?sslmode=verify-full',
    );
    expect(verifiedSsl('postgres://u:p@h/db?a=1&sslmode=verify-full')).toBe(
      'postgres://u:p@h/db?a=1&sslmode=verify-full',
    );
    expect(verifiedSsl('postgres://localhost/db')).toBe('postgres://localhost/db');
  });
});

describe('housekeeping jobs', () => {
  it('puts a job back that a stopped server left halfway', async () => {
    await db.query(
      `INSERT INTO jobs(kind, status, attempts, run_at, dedupe_key) VALUES ('retention','running',1, now() - interval '5 hours','stuck-1')`,
    );
    await runDueJobs(jobDeps());
    const [row] = await db.query<{ status: string }>(`SELECT status FROM jobs WHERE dedupe_key='stuck-1'`);
    expect(row!.status).toBe('done');
  });

  it('the nightly link check hides dead offers', async () => {
    await scheduleDaily(db, new Date(Date.now() - 864e5 * 2));
    await db.query(`UPDATE jobs SET run_at = now() - interval '1 minute' WHERE kind='link_check'`);
    await runDueJobs(jobDeps());
    const dead = await db.query<{ id: string }>('SELECT id FROM offers WHERE NOT live');
    expect(dead.map((d) => d.id)).toEqual(['azdarts:rd-javelin-21']);
    const fit = await request(app).post('/api/fit').send({ answers }).expect(200);
    for (const p of fit.body.recommendation.picks) {
      expect(p.offers.map((o: { id: string }) => o.id)).not.toContain('azdarts:rd-javelin-21');
    }
  });

  it('scheduling daily jobs is idempotent', async () => {
    const before = (await db.query('SELECT 1 FROM jobs')).length;
    await scheduleDaily(db);
    await scheduleDaily(db);
    const after = (await db.query('SELECT 1 FROM jobs')).length;
    expect(after - before).toBeLessThanOrEqual(2);
  });
});

describe('push', () => {
  it('subscribing requires sign-in', async () => {
    await request(app)
      .post('/api/push/subscribe')
      .send({ endpoint: 'https://push.example/x', keys: { p256dh: 'p'.repeat(20), auth: 'a'.repeat(10) } })
      .expect(401);
    expect(pushes).toEqual([]);
  });
});

describe('cron (Vercel)', () => {
  it('runs jobs only with the right secret, and does not exist without one', async () => {
    let runs = 0;
    const runJobs = async () => {
      runs++;
    };
    const cronEnv = loadEnv({ NODE_ENV: 'test', CRON_SECRET: 'a-long-enough-cron-secret' });
    const cronApp = createApp({
      db,
      env: cronEnv,
      mailer: createMailer(db, cronEnv),
      explainClient: null,
      runJobs,
    });
    await request(cronApp).get('/api/cron/jobs').expect(404);
    await request(cronApp).get('/api/cron/jobs').set('authorization', 'Bearer wrong').expect(404);
    await request(cronApp)
      .get('/api/cron/jobs')
      .set('authorization', 'Bearer a-long-enough-cron-secret')
      .expect(200);
    expect(runs).toBe(1);
    await request(app)
      .get('/api/cron/jobs')
      .set('authorization', 'Bearer a-long-enough-cron-secret')
      .expect(404);
  });
});

describe('anonymous hand samples', () => {
  it('every fit adds one anonymous row: rounded numbers, month only, no ids', async () => {
    const before = Number(
      (await db.query<{ n: number }>('SELECT count(*)::int AS n FROM hand_samples'))[0]!.n,
    );
    await request(app)
      .post('/api/fit')
      .send({
        measurements: { ...measurements, handLengthMm: 186.4 },
        answers: { ...answers, heightCm: 182.6 },
        lang: 'nl',
      })
      .expect(200);
    const rows = await db.query<Record<string, unknown>>(
      'SELECT * FROM hand_samples ORDER BY id DESC LIMIT 1',
    );
    const after = Number(
      (await db.query<{ n: number }>('SELECT count(*)::int AS n FROM hand_samples'))[0]!.n,
    );
    expect(after).toBe(before + 1);
    const s = rows[0]!;
    expect(s.hand_length_mm).toBe(186);
    expect(s.height_cm).toBe(183);
    expect(s.month).toMatch(/^\d{4}-\d{2}$/);
    expect(s.source).toBe('scan');
    expect(Object.keys(s)).not.toContain('user_id');
    expect(Object.keys(s)).not.toContain('fit_id');
    expect(Object.keys(s)).not.toContain('created_at');
  });

  it('the CSV export is for admins only', async () => {
    await request(app).get('/api/admin/hand-samples.csv').expect(401);
    const admin = request.agent(app);
    await signIn(admin, 'admin@example.com');
    const r = await admin.get('/api/admin/hand-samples.csv').expect(200);
    expect(r.headers['content-type']).toMatch(/text\/csv/);
    const [head, first] = r.text.split('\n');
    expect(head).toContain('hand_length_mm');
    expect(head).not.toContain('user');
    expect(first!.split(',').length).toBe(head!.split(',').length);
  });

  it('the nightly log compares scanned hands, never fewer than five', async () => {
    const fresh = await openDb({});
    await migrate(fresh);
    const add = (hand: number, palm: number, height: number) =>
      fresh.query(
        `INSERT INTO hand_samples(month, engine_version, source, country, hand_length_mm, palm_width_mm, index_length_mm, middle_length_mm, height_cm, answers)
         VALUES ('2026-12','3.4.0','scan','NL',$1,$2,90,100,$3,'{}')`,
        [hand, palm, height],
      );
    for (let i = 0; i < 4; i++) await add(185, 60 + i, 175 + i);
    // The same player again and again is still one hand, and shows how steady the scan is.
    for (let i = 0; i < 6; i++) await add(185, 60 + (i % 2), 175);
    expect(await handStats(fresh)).toEqual([]);
    await add(185, 64, 179);
    await add(190, 64, 180); // a single card scan stays out
    const lines = await handStats(fresh);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain('engine 3.4.0, no card, n=5 (11 scans): middle/palm 1.587/1.613/1.6');
    expect(lines[0]).toMatch(/repeat ±0\.9%$/);
    // Hands measured with a card, against what their owner's height predicts (0.1075 of it).
    for (let i = 0; i < 4; i++) await add(180 + i, 64, 181 + i);
    const card = (await handStats(fresh)).find((l) => l.includes(', card,'));
    expect(card).toContain('n=5 (5 scans)');
    expect(card).toContain('(0.925/0.925/0.925 of what height predicts)');
    await fresh.close();
  });
});

describe('abuse protection (security check, 12 Dec)', () => {
  it('a fit name is plain words only: link-like names are dropped, odd characters removed', async () => {
    const { cleanFitName } = await import('../src/schemas.js');
    expect(cleanFitName('Mijn nieuwe darts!')).toBe('Mijn nieuwe darts!');
    expect(cleanFitName('  Kroeg <b>darts</b> ')).toBe('Kroeg bdartsb');
    expect(cleanFitName('Win a prize at evil.com/claim')).toBeUndefined();
    expect(cleanFitName('https://x.y')).toBeUndefined();
    expect(cleanFitName('mail me@x.nl')).toBeUndefined();
    expect(cleanFitName('Bel 0612345678')).toBeUndefined();
    const agent = request.agent(app);
    const fit = await agent.post('/api/fit').send({ measurements, answers }).expect(200);
    await agent
      .post('/api/auth/request')
      .send({
        email: 'named@example.com',
        fitId: fit.body.id,
        purpose: 'save',
        fitName: 'Claim at www.x.io',
        confirmsAge16: true,
      })
      .expect(200);
    const [f] = await db.query<{ label: string | null }>('SELECT label FROM fits WHERE id=$1', [fit.body.id]);
    expect(f!.label).toBeNull();
  });

  it('two sign-ups for the same new address at once both succeed, with one account', async () => {
    const mail = 'race@example.com';
    // A fresh app: the per-IP limiter of the shared one is spent by the tests above.
    const fresh = createApp({ db, env, mailer: createMailer(db, env), explainClient: client });
    const send = () =>
      request(fresh).post('/api/auth/request').send({ email: mail, purpose: 'alerts', confirmsAge16: true });
    const [a, b] = await Promise.all([send(), send()]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect(await db.query('SELECT id FROM users WHERE email=$1', [mail])).toHaveLength(1);
  });

  it('a site-wide hourly cap stops link mails, with the same answer', async () => {
    const n = Number(
      (
        await db.query<{ n: number }>(
          `SELECT count(*)::int AS n FROM login_tokens WHERE created_at > now() - interval '1 hour'`,
        )
      )[0]!.n,
    );
    const capped = createApp({
      db,
      env: { ...env, MAIL_CAP_PER_HOUR: n + 2 },
      mailer: createMailer(db, env),
      explainClient: client,
    });
    for (const i of [1, 2, 3])
      await request(capped)
        .post('/api/auth/request')
        .send({ email: `cap${i}@example.com`, purpose: 'alerts', confirmsAge16: true })
        .expect(200);
    expect(await outbox('cap1@example.com')).toHaveLength(1);
    expect(await outbox('cap2@example.com')).toHaveLength(1);
    expect(await outbox('cap3@example.com')).toHaveLength(0);
  });
});
