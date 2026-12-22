import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import type { ZodType } from 'zod';
import {
  ENGINE_VERSION,
  buildExplainInput,
  fit as runFit,
  priceTiers,
  proTwin,
  recommend,
  storedHand,
  tierBoundsUsd,
  type Answers,
  type Fit,
  type Measurements,
} from '@dartfit/engine';
import { activeVariants, offersFor, pros, resolveOffer, specCheckFor } from './catalogue.js';
import { checkSigned, randomToken, sha256 } from './crypto.js';
import type { Db } from './db.js';
import { adminEmails, type Env } from './env.js';
import { explain, type ExplainClient } from './explain.js';
import { enqueue } from './jobs.js';
import type { Mail, Mailer } from './mail.js';
import { t, type Lang } from './i18n.js';
import { photoRouter, servablePhotos, type Fetcher } from './photos.js';
import { handSamplesCsv, saveHandSample } from './samples.js';
import {
  AdminVariantRequest,
  ExplainRequest,
  FeedbackRequest,
  FitRequest,
  LoginRequest,
  OptinsRequest,
  PushSubscribeRequest,
} from './schemas.js';

export interface AppDeps {
  db: Db;
  env: Env;
  mailer: Mailer;
  explainClient: ExplainClient | null;
  /** Fetch used by the photo proxy (tests pass a stub). */
  photoFetch?: Fetcher;
  /** Runs due background jobs; set where there is no in-process worker (Vercel). */
  runJobs?: () => Promise<void>;
}

interface User {
  id: string;
  email: string;
  lang: Lang;
  alerts_email: boolean;
  alerts_push: boolean;
  feedback_email: boolean;
}
type Req = Request & { user?: User };

const COOKIE = 'df_session';
const SESSION_DAYS = 30;
const WEB_DIST = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'web', 'dist');

function parse<T>(schema: ZodType<T>, data: unknown, res: Response): T | null {
  const r = schema.safeParse(data);
  if (!r.success) {
    const issues = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    // Field names and messages only, never the values (they can be hand sizes).
    console.warn('invalid_request', issues.join('; '));
    res.status(400).json({ error: 'invalid_request', issues });
    return null;
  }
  return r.data;
}

function cookies(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i <= 0) continue;
    const value = part.slice(i + 1).trim();
    try {
      out[part.slice(0, i).trim()] = decodeURIComponent(value);
    } catch {
      // Someone else's cookie with a stray "%" must not break every request.
      out[part.slice(0, i).trim()] = value;
    }
  }
  return out;
}

/**
 * The page and this API share a host: a browser sets both headers itself, so another site can't fake
 * it. Lets a preview deployment, which has its own address, use its own API.
 */
function sameHost(origin: string, req: Request): boolean {
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const wrap =
  (fn: (req: Req, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
    fn(req as Req, res).catch(next);

export function createApp(deps: AppDeps) {
  const { db, env, mailer } = deps;
  const app = express();
  const admins = adminEmails(env);
  const secure = env.PUBLIC_URL.startsWith('https://');
  const publicOrigin = new URL(env.PUBLIC_URL).origin;
  if (env.TRUST_PROXY) app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'self'"],
          // MediaPipe runs as WebAssembly: 'wasm-unsafe-eval' allows compiling wasm, not JS eval.
          scriptSrc: ["'self'", "'wasm-unsafe-eval'"],
          workerSrc: ["'self'", 'blob:'],
          styleSrc: ["'self'"],
          fontSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          mediaSrc: ["'self'", 'blob:'],
          // Only our own server: nothing on this site can send a picture anywhere else.
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: secure ? [] : null,
        },
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );
  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=()');
    next();
  });

  // ── What needs no session and no database: answered at once, also by a server that just started ─
  app.get('/api/health', (_req, res) => res.json({ ok: true, engine: ENGINE_VERSION, db: db.kind }));
  // The visitor's country from the hosting's IP lookup, for a first guess (nothing is stored).
  app.get('/api/geo', (req, res) => {
    const c =
      (req.headers['x-vercel-ip-country'] as string | undefined) ??
      (req.headers['cf-ipcountry'] as string | undefined);
    res.set('cache-control', 'private, no-store').json({ country: c ? c.toUpperCase() : null });
  });
  app.use(photoRouter(env, deps.photoFetch));

  app.use(express.json({ limit: '32kb' }));

  // CSRF: browsers always send Origin on cross-site POSTs; reject any that is not ours.
  app.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') return next();
    const origin = req.headers.origin;
    if (origin && origin !== publicOrigin && !sameHost(origin, req)) {
      return res.status(403).json({ error: 'bad_origin' });
    }
    next();
  });

  // Session
  const signedIn = async (req: Request): Promise<User | undefined> => {
    const sid = cookies(req)[COOKIE];
    if (!sid) return undefined;
    const rows = await db.query<User>(
      `SELECT u.id, u.email, u.lang, u.alerts_email, u.alerts_push, u.feedback_email FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.id_hash=$1 AND s.expires_at > now()`,
      [sha256(sid)],
    );
    return rows[0];
  };
  app.use((req: Request, _res: Response, next: NextFunction) => {
    // On the way to a shop it only matters for the click count, which looks it up itself.
    if (req.path.startsWith('/go/')) return next();
    signedIn(req)
      .then((user) => {
        (req as Req).user = user;
        next();
      })
      .catch(next);
  });

  /**
   * Site-wide cap on sign-in/confirm link mails per hour. The per-IP limiter lives in one server
   * instance's memory (Vercel runs many), so a spammer spreading requests could still make us mail
   * strangers; this count lives in the database. Over the cap the answer stays the same.
   */
  const MAIL_CAP_PER_HOUR = env.MAIL_CAP_PER_HOUR;
  const mailBudgetLeft = async () =>
    Number(
      (
        await db.query<{ n: number }>(
          `SELECT count(*)::int AS n FROM login_tokens WHERE created_at > now() - interval '1 hour'`,
        )
      )[0]?.n ?? 0,
    ) < MAIL_CAP_PER_HOUR;
  /** Find or create the user for an address; safe when two requests for a new address race. */
  const userFor = async (email: string, lang: Lang) => {
    await db.query('INSERT INTO users(id, email, lang) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING', [
      randomUUID(),
      email,
      lang,
    ]);
    return (await db.query<{ id: string }>('SELECT id FROM users WHERE email=$1', [email]))[0]!;
  };

  /** Whether link mails really go out. Without a mail server they only land in the outbox table. */
  const mail = Boolean(env.SMTP_URL);
  /** Sends a mail that is a bonus (the fit is saved either way): false when it could not go out. */
  const trySend = async (m: Mail): Promise<boolean> => {
    try {
      await mailer.send(m);
      return mail;
    } catch (e) {
      // Not the whole error: a mail server's answer often quotes the address.
      const { code, responseCode } = e as { code?: string; responseCode?: number };
      console.error('mail not sent', code ?? 'unknown', responseCode ?? '');
      return false;
    }
  };

  const limiter = (windowMin: number, max: number) =>
    rateLimit({ windowMs: windowMin * 60_000, limit: max, standardHeaders: 'draft-8', legacyHeaders: false });

  const country = (req: Request, body?: string) =>
    (
      body ??
      (req.headers['cf-ipcountry'] as string | undefined) ??
      (req.headers['x-vercel-ip-country'] as string | undefined) ??
      env.DEFAULT_COUNTRY
    ).toUpperCase();

  // ── Jobs & catalogue ─────────────────────────────────────────────────
  // Vercel Cron calls this with "Authorization: Bearer $CRON_SECRET". Without a secret it does not exist.
  app.get(
    '/api/cron/jobs',
    wrap(async (req, res) => {
      const secret = env.CRON_SECRET;
      if (!deps.runJobs || !secret || req.headers.authorization !== `Bearer ${secret}`)
        return void res.status(404).json({ error: 'not_found' });
      await deps.runJobs();
      res.json({ ok: true });
    }),
  );
  const photoModels = [...servablePhotos(env)];

  app.get(
    '/api/catalogue',
    wrap(async (_req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=300');
      // The same for everyone, so the hosting's edge can hand it out (an added dart shows within the hour).
      res.setHeader('Vercel-CDN-Cache-Control', 'max-age=3600, stale-while-revalidate=604800');
      res.json({
        engineVersion: ENGINE_VERSION,
        variants: await activeVariants(db),
        pros: pros(),
        photos: photoModels,
      });
    }),
  );

  // ── Fit ──────────────────────────────────────────────────────────────
  async function buildResult(f: Fit, answers: Answers, cty: string) {
    const variants = await activeVariants(db);
    const rec = recommend(f, variants, { budgetUsd: answers.budgetUsd });
    // Each price class shows a dart with a real photo when one fits; the drawing is the fallback.
    const photoSet = new Set(photoModels);
    const pref = priceTiers(
      f,
      variants.filter((v) => photoSet.has(v.modelId)),
      tierBoundsUsd(),
    );
    const any = priceTiers(f, variants, tierBoundsUsd());
    const raw = {
      budget: pref.budget ?? any.budget,
      standard: pref.standard ?? any.standard,
      premium: pref.premium ?? any.premium,
    };
    const shown = [...rec.picks, ...Object.values(raw)].flatMap((s) => (s ? [s.variant] : []));
    const offers = await offersFor(db, env, shown, cty);
    // A dart without an affiliate link is not shown.
    const withOffers = <T extends { variant: { id: string } }>(s: T | null) => {
      const list = s ? (offers.get(s.variant.id) ?? []) : [];
      return s && list.length ? { ...s, offers: list } : null;
    };
    const picks = rec.picks.flatMap((p) => withOffers(p) ?? []);
    const tiers = Object.fromEntries(Object.entries(raw).map(([k, s]) => [k, withOffers(s)]));
    const twin = proTwin(f, pros(), variants);
    return { fit: f, recommendation: { ...rec, picks }, tiers, proTwin: twin, country: cty };
  }

  app.post(
    '/api/fit',
    limiter(15, 120),
    wrap(async (req, res) => {
      const body = parse(FitRequest, req.body, res);
      if (!body) return;
      // A current dart picked from the catalogue gets its specs from our data, not the client.
      const cur = body.answers.current;
      if (cur?.variantId) {
        const v = (await activeVariants(db)).find((x) => x.id === cur.variantId);
        if (v) {
          body.answers.current = {
            ...cur,
            weightG: v.weightG,
            lengthMm: v.lengthMm,
            diameterMm: v.diameterMm,
            ...(v.gripIntensity !== null ? { gripIntensity: v.gripIntensity } : {}),
            ...(v.balance ? { balance: v.balance } : {}),
          };
        } else delete body.answers.current!.variantId;
      }
      const f = runFit(body.measurements, body.answers);
      const cty = country(req, body.country);
      const result = await buildResult(f, body.answers, cty);
      const id = randomUUID();
      await db.query(
        `INSERT INTO fits(id, user_id, engine_version, measurements, answers, result, best_variant_id, country, lang)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          id,
          req.user?.id ?? null,
          ENGINE_VERSION,
          body.measurements ? JSON.stringify(body.measurements) : null,
          JSON.stringify(body.answers),
          JSON.stringify(f),
          result.recommendation.picks[0]?.variant.id ?? null,
          cty,
          body.lang,
        ],
      );
      await saveHandSample(db, f, body, cty, result.recommendation.picks[0]?.variant.id ?? null).catch((e) =>
        console.error('hand sample not saved', e),
      );
      res.json({ id, saved: !!req.user, ...result });
    }),
  );

  app.get(
    '/api/fit/:id',
    wrap(async (req, res) => {
      const id = String(req.params.id);
      if (!/^[0-9a-f-]{36}$/.test(id)) return res.status(404).json({ error: 'not_found' });
      const row = (
        await db.query<{
          user_id: string | null;
          engine_version: string;
          measurements: Measurements | null;
          answers: Answers;
          country: string;
          lang: Lang;
          verified_at: string | null;
        }>(
          `SELECT f.user_id, f.engine_version, f.measurements, f.answers, f.country, f.lang, u.verified_at
           FROM fits f LEFT JOIN users u ON u.id = f.user_id WHERE f.id=$1`,
          [id],
        )
      )[0];
      if (!row || hidden(row, req)) return res.status(404).json({ error: 'not_found' });
      const hand = storedHand(row.measurements, row.engine_version);
      const f = runFit(hand, row.answers);
      // Shop links for the country the visitor picked since; else the one the fit was made for.
      const asked = typeof req.query.country === 'string' ? req.query.country.toUpperCase() : '';
      const cty = /^[A-Z]{2}$/.test(asked) ? asked : row.country;
      res.json({
        id,
        saved: !!row.user_id && row.user_id === req.user?.id,
        lang: row.lang,
        measurements: hand ?? null,
        answers: row.answers,
        ...(await buildResult(f, row.answers, cty)),
      });
    }),
  );

  // ── Explanation (server-side, grounded) ──────────────────────────────
  app.post(
    '/api/explain',
    limiter(15, 60),
    wrap(async (req, res) => {
      const body = parse(ExplainRequest, req.body, res);
      if (!body) return;
      const row = (
        await db.query<{
          user_id: string | null;
          engine_version: string;
          measurements: Measurements | null;
          answers: Answers;
          lang: Lang;
          verified_at: string | null;
        }>(
          `SELECT f.user_id, f.engine_version, f.measurements, f.answers, f.lang, u.verified_at
           FROM fits f LEFT JOIN users u ON u.id = f.user_id WHERE f.id=$1`,
          [body.fitId],
        )
      )[0];
      if (!row || hidden(row, req)) return res.status(404).json({ error: 'not_found' });
      const lang = body.lang ?? row.lang;
      const variants = await activeVariants(db);
      const hand = storedHand(row.measurements, row.engine_version);
      const f = runFit(hand, row.answers);
      const rec = recommend(f, variants, { budgetUsd: row.answers.budgetUsd });
      const pick = body.variantId ? rec.picks.find((p) => p.variant.id === body.variantId) : rec.picks[0];
      if (!pick) return res.status(404).json({ error: 'no_pick' });
      const cached = (
        await db.query<{ text: string; source: 'ai' | 'template' }>(
          'SELECT text, source FROM explanations WHERE fit_id=$1 AND variant_id=$2 AND lang=$3',
          [body.fitId, pick.variant.id, lang],
        )
      )[0];
      if (cached) return res.json(cached);
      const m = hand;
      const input = buildExplainInput(
        lang,
        f,
        row.answers,
        pick,
        proTwin(f, pros(), variants),
        m ? { handLengthMm: m.handLengthMm, middleLengthMm: m.middleLengthMm } : null,
      );
      const out = await explain(input, deps.explainClient);
      await db.query(
        'INSERT INTO explanations(fit_id, variant_id, lang, text, source) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING',
        [body.fitId, pick.variant.id, lang, out.text, out.source],
      );
      res.json({ text: out.text, source: out.source });
    }),
  );

  // ── Google Search Console ownership file ─────────────────────────────
  // The Search Console property was made for https://findyourdarts.com/sitemap.xml/, so Google
  // looks for its verification file under that prefix. The site root has the same file (public/).
  const GOOGLE_VERIFY = 'googledad782361da4832a.html';
  app.get(`/sitemap.xml/${GOOGLE_VERIFY}`, (_req, res) => {
    res.type('text/html').send(`google-site-verification: ${GOOGLE_VERIFY}`);
  });

  // ── Outbound click redirect ──────────────────────────────────────────
  app.get(
    '/go/:offerId',
    limiter(1, 60),
    wrap(async (req, res) => {
      const offerId = String(req.params.offerId);
      const target = await resolveOffer(db, env, offerId);
      if (!target) return res.status(404).send('Offer not found');
      const log = async () => {
        const user = await signedIn(req);
        const fitId =
          typeof req.query.fit === 'string' && /^[0-9a-f-]{36}$/.test(req.query.fit) ? req.query.fit : null;
        const fitExists = fitId
          ? (await db.query('SELECT 1 FROM fits WHERE id=$1', [fitId])).length > 0
          : false;
        await db.query(
          'INSERT INTO clicks(fit_id, user_id, offer_id, variant_id, retailer, country) VALUES ($1,$2,$3,$4,$5,$6)',
          [
            fitExists ? fitId : null,
            user?.id ?? null,
            offerId,
            target.variantId,
            target.retailer,
            country(req),
          ],
        );
        if (user?.feedback_email) {
          await enqueue(
            db,
            'feedback_email',
            { userId: user.id, fitId: fitExists ? fitId : '' },
            {
              runAt: new Date(Date.now() + 14 * 864e5),
              dedupeKey: `feedback:${user.id}:${new Date().toISOString().slice(0, 7)}`,
            },
          );
        }
      };
      // Someone wants to buy: counting the click may never cost them the shop. A database that is
      // down or still waking up gets a second, then they go on. A HEAD request is a link checker.
      if (req.method !== 'HEAD')
        await Promise.race([
          log().catch((e: unknown) => console.error('click not logged', e)),
          new Promise((r) => setTimeout(r, 1000)),
        ]);
      // The shop may see that the visitor comes from this site (the domain only, as set for every page).
      // Amazon asks for it: a redirect that hides the site breaks its terms and can cost the commission.
      res.redirect(302, target.url);
    }),
  );

  // ── Accounts: magic link only, no passwords ──────────────────────────
  app.post(
    '/api/auth/request',
    limiter(15, 10),
    wrap(async (req, res) => {
      const body = parse(LoginRequest, req.body, res);
      if (!body) return;
      // "Keep me posted" is a direct opt-in (owner's decision 24 Oct: no confirmation link).
      // It never signs anyone in, and it only attaches the fit to a brand-new address, so typing
      // someone else's email can't touch their account; every alert has a one-click unsubscribe.
      // "Save your fit" works the same way; its alerts box (unticked by default) turns alerts on too.
      if (body.purpose === 'alerts' || body.purpose === 'save') {
        const alerts = body.purpose === 'alerts' || body.alertsEmail === true;
        const existed = (await db.query('SELECT 1 FROM users WHERE email=$1', [body.email])).length > 0;
        const user = await userFor(body.email, body.lang);
        const isNew = !existed;
        if (alerts) await setOptins(user.id, { alertsEmail: true }, body.consentVersion, true);
        if (isNew && body.fitId)
          await db.query('UPDATE fits SET user_id=$1, label=$3 WHERE id=$2 AND user_id IS NULL', [
            user.id,
            body.fitId,
            body.fitName || null,
          ]);
        // Optional: confirm the address to keep the account (signed in, fit saved, no re-measuring).
        // At most 3 such links per address per hour (24-hour links issued within the last hour).
        const sent = await db.query(
          `SELECT 1 FROM login_tokens WHERE email=$1 AND expires_at > now() + interval '23 hours'`,
          [body.email],
        );
        if (sent.length < 3 && (await mailBudgetLeft())) {
          const token = randomToken();
          await db.query(
            `INSERT INTO login_tokens(token_hash, email, payload, expires_at) VALUES ($1,$2,$3, now() + interval '24 hours')`,
            [
              sha256(token),
              body.email,
              JSON.stringify({
                fitId: body.fitId,
                fitName: body.fitName || undefined,
                remember: body.remember,
                lang: body.lang,
                alertsEmail: alerts ? true : undefined,
                feedbackEmail: false,
                consentVersion: body.consentVersion,
                purpose: body.purpose,
              }),
            ],
          );
          const out = await trySend({
            to: body.email,
            kind: 'login',
            // "Save your fit" turns no alerts on, so its mail says so (play test, 19 Nov).
            subject: t(body.lang, alerts ? 'confirm.subject' : 'save.subject'),
            text: t(body.lang, alerts ? 'confirm.body' : 'save.body', {
              url: `${env.PUBLIC_URL}/api/auth/verify?token=${token}`,
            }),
          });
          return res.json({ ok: true, mail: out });
        }
        return res.json({ ok: true, mail });
      }
      // The sign-in links of the last hour only. (This used to count the 24-hour confirm links too,
      // so saving three fits in a day silently blocked signing in.)
      const recent = await db.query(
        `SELECT 1 FROM login_tokens
         WHERE email=$1 AND created_at > now() - interval '1 hour' AND expires_at < created_at + interval '1 hour'`,
        [body.email],
      );
      // Same answer either way, so the endpoint does not reveal who has an account.
      if (recent.length < 3 && (await mailBudgetLeft())) {
        const token = randomToken();
        await db.query(
          `INSERT INTO login_tokens(token_hash, email, payload, expires_at) VALUES ($1,$2,$3, now() + interval '20 minutes')`,
          [
            sha256(token),
            body.email,
            JSON.stringify({
              fitId: body.fitId,
              lang: body.lang,
              alertsEmail: body.alertsEmail,
              feedbackEmail: body.feedbackEmail,
              consentVersion: body.consentVersion,
              purpose: body.purpose,
            }),
          ],
        );
        await mailer.send({
          to: body.email,
          kind: 'login',
          subject: t(body.lang, 'login.subject'),
          text: t(body.lang, 'login.body', { url: `${env.PUBLIC_URL}/api/auth/verify?token=${token}` }),
        });
      }
      res.json({ ok: true, mail });
    }),
  );

  app.get(
    '/api/auth/verify',
    wrap(async (req, res) => {
      const token = typeof req.query.token === 'string' ? req.query.token : '';
      const row = (
        await db.query<{
          email: string;
          payload: {
            fitId?: string;
            lang?: Lang;
            alertsEmail?: boolean;
            feedbackEmail?: boolean;
            consentVersion?: string;
            purpose?: 'login' | 'alerts' | 'save';
            fitName?: string;
            remember?: boolean;
          };
        }>(
          `UPDATE login_tokens SET used_at=now() WHERE token_hash=$1 AND used_at IS NULL AND expires_at > now() RETURNING email, payload`,
          [sha256(token)],
        )
      )[0];
      if (!row) return res.redirect(302, '/#/signin?error=expired');
      const p = row.payload;
      const user = await userFor(row.email, p.lang ?? 'nl');
      await setOptins(
        user.id,
        { alertsEmail: p.alertsEmail, feedbackEmail: p.feedbackEmail },
        p.consentVersion ?? 'unknown',
        true,
      );
      await db.query(
        'UPDATE users SET last_seen_at=now(), verified_at=COALESCE(verified_at, now()) WHERE id=$1',
        [user.id],
      );
      if (p.fitId)
        await db.query(
          'UPDATE fits SET user_id=$1, label=COALESCE($3, label) WHERE id=$2 AND (user_id IS NULL OR user_id=$1)',
          [user.id, p.fitId, p.fitName ?? null],
        );
      // "Stay signed in on this browser" unticked: a cookie that ends with the browser, one day at most.
      const remember = p.remember !== false;
      const sid = randomToken();
      await db.query(
        `INSERT INTO sessions(id_hash, user_id, expires_at) VALUES ($1,$2, now() + interval '${remember ? `${SESSION_DAYS} days` : '1 day'}')`,
        [sha256(sid), user.id],
      );
      res.cookie(COOKIE, sid, {
        httpOnly: true,
        secure,
        sameSite: 'lax',
        ...(remember ? { maxAge: SESSION_DAYS * 864e5 } : {}),
        path: '/',
      });
      res.redirect(
        302,
        p.fitId ? `/#/fit/${p.fitId}?saved=1${p.purpose === 'alerts' ? '&alerts=1' : ''}` : '/#/me',
      );
    }),
  );

  app.post(
    '/api/auth/logout',
    wrap(async (req, res) => {
      const sid = cookies(req)[COOKIE];
      if (sid) await db.query('DELETE FROM sessions WHERE id_hash=$1', [sha256(sid)]);
      res.clearCookie(COOKIE, { path: '/' });
      res.json({ ok: true });
    }),
  );

  /**
   * Saved fits are private to their owner once that owner has confirmed their address. Before that
   * (an address typed into "save your fit" or "keep me posted", link not clicked yet) the fit stays
   * reachable by its unguessable id, as it was, so the person who made it can still open it.
   */
  function hidden(row: { user_id: string | null; verified_at: string | null }, req: Req): boolean {
    return !!row.user_id && !!row.verified_at && row.user_id !== req.user?.id;
  }

  async function setOptins(
    userId: string,
    o: { alertsEmail?: boolean; alertsPush?: boolean; feedbackEmail?: boolean },
    version: string,
    onlyGrant = false,
  ) {
    const map = {
      alertsEmail: 'alerts_email',
      alertsPush: 'alerts_push',
      feedbackEmail: 'feedback_email',
    } as const;
    for (const [k, col] of Object.entries(map) as Array<[keyof typeof map, string]>) {
      const v = o[k];
      if (v === undefined || (onlyGrant && !v)) continue;
      await db.query(`UPDATE users SET ${col}=$2 WHERE id=$1`, [userId, v]);
      await db.query('INSERT INTO consents(user_id, kind, granted, wording_version) VALUES ($1,$2,$3,$4)', [
        userId,
        col,
        v,
        version,
      ]);
    }
  }

  const requireUser = (req: Req, res: Response): User | null => {
    if (!req.user) {
      res.status(401).json({ error: 'sign_in_required' });
      return null;
    }
    return req.user;
  };

  app.get(
    '/api/me',
    wrap(async (req, res) => {
      if (!req.user) return res.json({ user: null, mail });
      const fits = await db.query(
        `SELECT f.id, f.created_at, f.label, f.best_variant_id, m.brand, m.name, v.weight_g
         FROM fits f LEFT JOIN dart_variants v ON v.id=f.best_variant_id LEFT JOIN dart_models m ON m.id=v.model_id
         WHERE f.user_id=$1 ORDER BY f.created_at DESC LIMIT 20`,
        [req.user.id],
      );
      res.json({ user: { ...req.user, admin: admins.has(req.user.email) }, fits, mail });
    }),
  );

  app.post(
    '/api/me/optins',
    wrap(async (req, res) => {
      const u = requireUser(req, res);
      if (!u) return;
      const body = parse(OptinsRequest, req.body, res);
      if (!body) return;
      await setOptins(u.id, body, body.consentVersion);
      res.json({ ok: true });
    }),
  );

  app.post(
    '/api/me/fits/:id/save',
    wrap(async (req, res) => {
      const u = requireUser(req, res);
      if (!u) return;
      const id = String(req.params.id);
      if (!/^[0-9a-f-]{36}$/.test(id)) return res.status(404).json({ error: 'not_found' });
      const r = await db.query(
        'UPDATE fits SET user_id=$1 WHERE id=$2 AND (user_id IS NULL OR user_id=$1) RETURNING id',
        [u.id, id],
      );
      if (!r.length) return res.status(404).json({ error: 'not_found' });
      res.json({ ok: true });
    }),
  );

  // GDPR: export and erase.
  app.get(
    '/api/me/export',
    wrap(async (req, res) => {
      const u = requireUser(req, res);
      if (!u) return;
      const q = (sql: string) => db.query(sql, [u.id]);
      res.setHeader('Content-Disposition', 'attachment; filename="dartfit-export.json"');
      res.json({
        user: (
          await q(
            'SELECT id, email, lang, alerts_email, alerts_push, feedback_email, created_at, verified_at, last_seen_at FROM users WHERE id=$1',
          )
        )[0],
        consents: await q(
          'SELECT kind, granted, wording_version, created_at FROM consents WHERE user_id=$1 ORDER BY id',
        ),
        fits: await q(
          'SELECT id, label, created_at, engine_version, measurements, answers, best_variant_id, country, lang FROM fits WHERE user_id=$1',
        ),
        clicks: await q('SELECT offer_id, variant_id, retailer, created_at FROM clicks WHERE user_id=$1'),
        feedback: await q(
          'SELECT variant_id, bought, weight_g, feel, created_at FROM feedback WHERE user_id=$1',
        ),
        alerts: await q('SELECT variant_id, channel, sent_at FROM alert_sends WHERE user_id=$1'),
        push: await q('SELECT endpoint, created_at FROM push_subscriptions WHERE user_id=$1'),
        emails: await db.query(
          'SELECT subject, kind, sent, created_at FROM outbox WHERE to_email=$1 ORDER BY id',
          [u.email],
        ),
      });
    }),
  );

  app.delete(
    '/api/me',
    wrap(async (req, res) => {
      const u = requireUser(req, res);
      if (!u) return;
      await db.query('DELETE FROM users WHERE id=$1', [u.id]); // cascades to fits, sessions, consents, subscriptions
      // Kept by address, not by account: the copies of the mails we sent and unused sign-in links.
      await db.query('DELETE FROM outbox WHERE to_email=$1', [u.email]);
      await db.query('DELETE FROM login_tokens WHERE email=$1', [u.email]);
      res.clearCookie(COOKIE, { path: '/' });
      res.json({ ok: true });
    }),
  );

  // ── Web push ─────────────────────────────────────────────────────────
  app.get('/api/push/key', (_req, res) => res.json({ publicKey: env.VAPID_PUBLIC_KEY ?? null }));

  app.post(
    '/api/push/subscribe',
    wrap(async (req, res) => {
      const u = requireUser(req, res);
      if (!u) return;
      const body = parse(PushSubscribeRequest, req.body, res);
      if (!body) return;
      await db.query(
        `INSERT INTO push_subscriptions(endpoint, user_id, p256dh, auth) VALUES ($1,$2,$3,$4)
         ON CONFLICT (endpoint) DO UPDATE SET user_id=$2, p256dh=$3, auth=$4`,
        [body.endpoint, u.id, body.keys.p256dh, body.keys.auth],
      );
      await setOptins(u.id, { alertsPush: true }, 'push-2026-10-v1');
      res.json({ ok: true });
    }),
  );

  // ── One-click unsubscribe (GET from the email, POST from List-Unsubscribe-Post) ─
  const unsubscribe = wrap(async (req, res) => {
    const q = { ...req.query, ...(typeof req.body === 'object' ? req.body : {}) } as Record<string, unknown>;
    const userId = checkSigned(env.SESSION_SECRET, 'unsub', q);
    if (!userId) return res.status(400).send('Invalid link');
    const what = q.x === 'feedback' ? { feedbackEmail: false } : { alertsEmail: false, alertsPush: false };
    await setOptins(userId, what, 'unsubscribe-link');
    const lang = ((await db.query<{ lang: Lang }>('SELECT lang FROM users WHERE id=$1', [userId]))[0]?.lang ??
      'nl') as Lang;
    res.type('text/plain; charset=utf-8').send(t(lang, 'unsub.done'));
  });
  app.get('/api/unsubscribe', unsubscribe);
  app.post('/api/unsubscribe', express.urlencoded({ extended: false }), unsubscribe);

  // ── Feedback (signed link from the two-week email, no login needed) ──
  app.post(
    '/api/feedback',
    limiter(15, 20),
    wrap(async (req, res) => {
      const body = parse(FeedbackRequest, req.body, res);
      if (!body) return;
      const userId = checkSigned(env.SESSION_SECRET, 'feedback', body);
      if (!userId) return res.status(400).json({ error: 'bad_signature' });
      const fitId = body.x && /^[0-9a-f-]{36}$/.test(body.x) ? body.x : null;
      await db.query(
        'INSERT INTO feedback(user_id, fit_id, variant_id, bought, weight_g, feel, engine_version) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [
          userId,
          fitId,
          body.variantId ?? null,
          body.bought,
          body.weightG ?? null,
          body.feel ?? null,
          ENGINE_VERSION,
        ],
      );
      res.json({ ok: true });
    }),
  );

  // ── Admin ────────────────────────────────────────────────────────────
  const requireAdmin = (req: Req, res: Response) => {
    const u = requireUser(req, res);
    if (!u) return null;
    if (!admins.has(u.email)) {
      res.status(403).json({ error: 'admin_only' });
      return null;
    }
    return u;
  };

  app.post(
    '/api/admin/variants',
    wrap(async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const v = parse(AdminVariantRequest, req.body, res);
      if (!v) return;
      await db.query(
        `INSERT INTO dart_models(id, brand, name, tip, shape, balance) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
        [v.modelId, v.brand, v.model, v.tip, v.shape, v.balance],
      );
      const check = specCheckFor({ ...v, specCheck: undefined });
      await db.query(
        `INSERT INTO dart_variants(id, model_id, weight_g, length_mm, diameter_mm, grip, tungsten_pct, price_usd, source_url, verified_at, origin, spec_check)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, current_date, 'admin', $10)`,
        [
          v.id,
          v.modelId,
          v.weightG,
          v.lengthMm,
          v.diameterMm,
          v.gripIntensity,
          v.tungstenPct,
          v.priceUsd,
          v.sourceUrl,
          check ? JSON.stringify(check) : null,
        ],
      );
      await db.query(
        `INSERT INTO offers(id, variant_id, retailer, country, url, price, currency) VALUES ($1,$2,'source','*',$3,$4,'USD') ON CONFLICT DO NOTHING`,
        [`source:${v.id}`, v.id, v.sourceUrl, v.priceUsd],
      );
      // A listing the physics model cannot reconcile is stored but never alerted until re-checked.
      if (!check)
        await enqueue(db, 'new_variant_alerts', { variantId: v.id }, { dedupeKey: `alerts:${v.id}` });
      res.status(201).json({ ok: true, id: v.id, specCheck: check });
    }),
  );

  // Anonymous hand measurements for calibration and research (admins only), as CSV.
  app.get(
    '/api/admin/hand-samples.csv',
    wrap(async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const rows = await db.query<Record<string, unknown>>('SELECT * FROM hand_samples ORDER BY id');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="dartfit-hand-samples.csv"');
      res.send(handSamplesCsv(rows));
    }),
  );

  app.get(
    '/api/admin/stats',
    wrap(async (req, res) => {
      if (!requireAdmin(req, res)) return;
      const one = async (sql: string) => Number((await db.query<{ n: number }>(sql))[0]?.n ?? 0);
      res.json({
        fits: await one('SELECT count(*)::int AS n FROM fits'),
        savedFits: await one('SELECT count(*)::int AS n FROM fits WHERE user_id IS NOT NULL'),
        users: await one('SELECT count(*)::int AS n FROM users'),
        clicks: await one('SELECT count(*)::int AS n FROM clicks'),
        clicksByRetailer: await db.query(
          'SELECT retailer, count(*)::int AS n FROM clicks GROUP BY retailer ORDER BY n DESC',
        ),
        feelByWeight: await db.query(
          `SELECT weight_g::float8 AS weight_g, feel, count(*)::int AS n FROM feedback WHERE weight_g IS NOT NULL GROUP BY weight_g, feel ORDER BY weight_g, feel`,
        ),
        deadOffers: await one('SELECT count(*)::int AS n FROM offers WHERE NOT live'),
        failedJobs: await db.query(
          `SELECT kind, last_error, created_at FROM jobs WHERE status='failed' ORDER BY id DESC LIMIT 20`,
        ),
      });
    }),
  );

  // ── Web app ──────────────────────────────────────────────────────────
  if (existsSync(WEB_DIST)) {
    app.use(
      express.static(WEB_DIST, {
        index: 'index.html',
        setHeaders(res, path) {
          if (/\/assets\//.test(path)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          if (path.endsWith('sw.js') || path.endsWith('index.html'))
            res.setHeader('Cache-Control', 'no-cache');
        },
      }),
    );
  }

  app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));
  // Any other page that doesn't exist: the site's own page with a way back, as on Vercel.
  const missing = join(WEB_DIST, '404.html');
  if (existsSync(missing))
    app.use((req, res, next) =>
      req.headers.accept?.includes('text/html') ? res.status(404).sendFile(missing) : next(),
    );

  app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    // Broken JSON or a body over the limit: the request is at fault, not the server.
    if (err.status && err.status >= 400 && err.status < 500)
      return res.status(err.status).json({ error: 'bad_request' });
    if (env.NODE_ENV !== 'test') console.error(err);
    res.status(500).json({ error: 'server_error' });
  });

  return app;
}
