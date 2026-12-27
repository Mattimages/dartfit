import { config as defaultConfig, ENGINE_VERSION, type EngineConfig } from './config.js';
import { massRange, solveIdeal } from './barrel.js';
import { effectiveThrowStyle, handFromHeight, measurementsFromHeight, trajectory } from './body.js';
import { fingersOf, holdMiddle, playerHold } from './hold.js';
import type {
  Answers,
  Balance,
  Estimate,
  Fit,
  HandTier,
  Measurements,
  Physics,
  Reason,
  Setup,
  Shape,
} from './types.js';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, step: number) => Math.round(v / step) * step;
const fix = (v: number, step: number) => Number(round(v, step).toFixed(step < 1 ? 2 : 0));
const r2 = (v: number) => Number(v.toFixed(2));

interface Normal {
  mu: number;
  sigma: number;
}

/** Combine two normal estimates by precision weighting. */
export function combine(a: Normal, b: Normal): Normal {
  const wa = 1 / (a.sigma * a.sigma);
  const wb = 1 / (b.sigma * b.sigma);
  return { mu: (a.mu * wa + b.mu * wb) / (wa + wb), sigma: Math.sqrt(1 / (wa + wb)) };
}

function band(
  mu: number,
  sigma: number,
  minHalf: number,
  factor: number,
  step: number,
  lo: number,
  hi: number,
): [number, number] {
  const half = Math.max(minHalf, sigma * factor);
  const a = clamp(fix(mu - half, step), lo, hi);
  const b = clamp(fix(mu + half, step), lo, hi);
  return [a, Math.max(a, b)];
}

/** Ratio of measurement spread to population spread; feeds uncertainty when hand size drives a rule. */
function zSigma(m: Measurements, refSigma: number) {
  return Math.max(m.spreadMm, 0.5) / refSigma;
}

export function handTier(m: Measurements | undefined, cfg: EngineConfig = defaultConfig): HandTier | null {
  if (!m) return null;
  const z = (m.handLengthMm - cfg.reference.handLength.mu) / cfg.reference.handLength.sigma;
  if (z <= cfg.reference.tierZ.small) return 'small';
  if (z >= cfg.reference.tierZ.large) return 'large';
  return 'medium';
}

/**
 * Move a (weight, length, thickness) target that no barrel can have to the nearest one that can.
 * "Nearest" is measured in standard deviations of each estimate, so the least certain dimension
 * gives way first. Tries the standard alloy, then the premium one, and keeps premium only when it
 * is clearly closer to what the player asked for.
 */
export function enforcePhysics(
  w: Normal,
  l: Normal,
  d: Normal,
  limits: { length: [number, number]; diameter: [number, number]; weight: [number, number] },
  cfg: EngineConfig = defaultConfig,
): { w: number; l: number; d: number; tungstenPct: number; adjusted: boolean; cost: number } {
  const P = cfg.physics;
  const search = (pct: number) => {
    const [lo, hi] = massRange(l.mu, d.mu, pct, cfg);
    if (w.mu >= lo && w.mu <= hi) return { w: w.mu, l: l.mu, d: d.mu, cost: 0 };
    let best = { w: w.mu, l: l.mu, d: d.mu, cost: Infinity };
    const lMin = Math.max(limits.length[0], l.mu - 3 * l.sigma);
    const lMax = Math.min(limits.length[1], l.mu + 3 * l.sigma);
    const dMin = Math.max(limits.diameter[0], d.mu - 3 * d.sigma);
    const dMax = Math.min(limits.diameter[1], d.mu + 3 * d.sigma);
    for (let L = lMin; L <= lMax + 1e-9; L += P.grid.lengthStep) {
      for (let D = dMin; D <= dMax + 1e-9; D += P.grid.diameterStep) {
        // Already further off than the best so far, whatever it weighs: no need to work the barrel out.
        if (((L - l.mu) / l.sigma) ** 2 + ((D - d.mu) / d.sigma) ** 2 >= best.cost) continue;
        const [a, b] = massRange(L, D, pct, cfg);
        const W = clamp(clamp(w.mu, a, b), limits.weight[0], limits.weight[1]);
        if (W < a - 1e-6 || W > b + 1e-6) continue;
        const cost = ((W - w.mu) / w.sigma) ** 2 + ((L - l.mu) / l.sigma) ** 2 + ((D - d.mu) / d.sigma) ** 2;
        if (cost < best.cost) best = { w: W, l: L, d: D, cost };
      }
    }
    return best;
  };
  const std = search(P.standardTungsten);
  if (std.cost === 0) return { ...std, tungstenPct: P.standardTungsten, adjusted: false };
  const prem = search(P.premiumTungsten);
  const usePrem = prem.cost + P.upgradeGain < std.cost;
  const pick = usePrem ? prem : std;
  if (!Number.isFinite(pick.cost))
    return { w: w.mu, l: l.mu, d: d.mu, cost: Infinity, tungstenPct: P.standardTungsten, adjusted: false };
  return { ...pick, tungstenPct: usePrem ? P.premiumTungsten : P.standardTungsten, adjusted: pick.cost > 0 };
}

/** Where the fingers sit along the barrel, mm from the front. */
export function gripZone(
  m: Measurements | undefined,
  answers: Answers,
  lengthMm: number,
  cfg: EngineConfig = defaultConfig,
): [number, number] {
  const { halfMm } = playerHold(m, answers.fingers, answers.hold, 0, cfg);
  const mid = holdMiddle(answers.hold, halfMm, lengthMm, cfg);
  return [Number(Math.max(0, mid - halfMm).toFixed(1)), Number(Math.min(lengthMm, mid + halfMm).toFixed(1))];
}

/**
 * A hand scanned without a card, with its unusual proportions taken back towards the reference hand.
 * Held up to the camera a hand is rarely quite flat to it, and that angle shortens the fingers in the
 * picture: visitors' proportions spread twice as wide as real hands do, so only part of a deviation
 * (`landmarks.freeTrust`) says something about the hand itself. A scan with a card is left as it is.
 */
export function trustedProportions(m: Measurements, cfg: EngineConfig = defaultConfig): Measurements {
  if (!m.unscaled) return m;
  const ref = cfg.reference;
  const s = m.handLengthMm / ref.handLength.mu;
  // Of one scan half is believed; the more scans, the less of what is left can be chance.
  const once = cfg.landmarks.freeTrust;
  const trust = once / (once + (1 - once) / (m.scans ?? 1));
  const toward = (measured: number, usual: number) =>
    Number((usual * s * (measured / (usual * s)) ** trust).toFixed(1));
  return {
    ...m,
    palmWidthMm: toward(m.palmWidthMm, ref.palmWidth.mu),
    indexLengthMm: toward(m.indexLengthMm, ref.indexLength.mu),
    middleLengthMm: toward(m.middleLengthMm, ref.middleLength.mu),
  };
}

/**
 * How the hand itself pulls the barrel shape: stubby fingers (short for the palm) and a compact
 * grip want a bomb or torpedo; long fingers spread along the barrel want it straight.
 * Only for measured hands: manual entry and height estimates use reference proportions.
 */
export function handShapeNudge(
  m: Measurements | undefined,
  zone: [number, number],
  lengthMm: number,
  cfg: EngineConfig = defaultConfig,
): { delta: Record<Shape, number>; lean: 'compact' | 'long' | 'neutral'; spread: number } | null {
  // Proportions from a scan or from the hand type; not from height or reference estimates.
  if (!m || (m.estimatedFrom && m.proportions !== 'handType')) return null;
  const H = cfg.handShape;
  const ratio = m.middleLengthMm / m.palmWidthMm;
  const z = clamp((H.ratioRef - ratio) / (H.ratioRef * H.ratioCv), -H.zClamp, H.zClamp);
  const spread = (zone[1] - zone[0]) / lengthMm;
  const t = clamp((H.spreadMid - spread) / H.spreadHalf, -1, 1);
  const delta: Record<Shape, number> = { straight: 0, torpedo: 0, tapered: 0, bomb: 0, scalloped: 0 };
  (Object.keys(delta) as Shape[]).forEach((k) => {
    delta[k] =
      z * ((H.stubby as Record<Shape, number>)[k] ?? 0) +
      (t > 0
        ? t * ((H.compact as Record<Shape, number>)[k] ?? 0)
        : -t * ((H.long as Record<Shape, number>)[k] ?? 0));
  });
  const score = z * 0.5 + t;
  const lean = score > 0.5 ? 'compact' : score < -0.5 ? 'long' : 'neutral';
  return { delta, lean, spread };
}

export function setupFor(answers: Answers, weightMid: number, cfg: EngineConfig = defaultConfig): Setup {
  const S = cfg.setup;
  const shaft = S.shaft[answers.throwStyle];
  let flight = S.flight[answers.throwStyle];
  // Very light and very heavy barrels both want the steadier standard flight.
  if (weightMid <= S.lightDartG || weightMid >= S.heavyDartG) flight = 'standard';
  const longPoint = answers.hold === 'front';
  return {
    shaft,
    shaftMm: [...S.shaftMm[shaft]] as [number, number],
    flight,
    pointMm: [...(longPoint ? S.pointMm.long : S.pointMm.standard)] as [number, number],
    longPoint,
  };
}

const scaled = (mm: NonNullable<Measurements['fingerMm']>, k: number) =>
  Object.fromEntries(Object.entries(mm).map(([f, x]) => [f, Number((x * k).toFixed(1))]));

export function fit(
  measurements: Measurements | undefined,
  answers: Answers,
  cfg: EngineConfig = defaultConfig,
): Fit {
  const reasons: Reason[] = [];
  const cur = answers.current;
  const ref = cfg.reference;
  const BD = cfg.body;

  // ── Body: height and forearm ───────────────────────────────────────
  // No scan but a height: estimate the hand from it (wide spread, so it weighs little).
  let m = measurements;
  const H = answers.heightCm;
  if (m?.unscaled) {
    // Scanned without a card: the proportions are real, the size is not. Size the hand from the
    // player's height (or the reference hand) and carry that uncertainty in the spread.
    const target = H ? handFromHeight(H, cfg) : ref.handLength;
    m = trustedProportions(m, cfg);
    const k = target.mu / m.handLengthMm;
    const r1 = (x: number) => Number(x.toFixed(1));
    m = {
      ...m,
      handLengthMm: r1(m.handLengthMm * k),
      palmWidthMm: r1(m.palmWidthMm * k),
      indexLengthMm: r1(m.indexLengthMm * k),
      middleLengthMm: r1(m.middleLengthMm * k),
      thumbIndexSpanMm: r1(m.thumbIndexSpanMm * k),
      ...(m.fingerMm ? { fingerMm: scaled(m.fingerMm, k) } : {}),
      spreadMm: Math.max(m.spreadMm, target.sigma),
    };
    reasons.push({
      code: H ? 'hand_unscaled_height' : 'hand_unscaled',
      dim: 'confidence',
      params: { handLengthMm: Math.round(m.handLengthMm), ...(H ? { heightCm: H } : {}) },
    });
  } else if (!m && H) {
    m = measurementsFromHeight(H, cfg);
    reasons.push({
      code: 'hand_from_height',
      dim: 'confidence',
      params: { heightCm: H, handLengthMm: Math.round(m.handLengthMm) },
    });
  } else if (m && H && !m.estimatedFrom) {
    const exp = handFromHeight(H, cfg);
    if (Math.abs(m.handLengthMm - exp.mu) > BD.mismatchSigmas * exp.sigma) {
      reasons.push({
        code: 'hand_height_mismatch',
        dim: 'confidence',
        params: { heightCm: H, handLengthMm: Math.round(m.handLengthMm), expectedMm: Math.round(exp.mu) },
      });
    }
  }
  // Hand type in words (gift buyers, no scan): shapes the proportions the scan would have measured.
  const ht = answers.handType;
  if (ht && ht !== 'average' && (!m || m.estimatedFrom || m.proportions === 'reference')) {
    const base: Measurements = m ?? {
      handLengthMm: ref.handLength.mu,
      palmWidthMm: ref.palmWidth.mu,
      indexLengthMm: ref.indexLength.mu,
      middleLengthMm: ref.middleLength.mu,
      thumbIndexSpanMm: 120,
      spreadMm: ref.handLength.sigma,
      samples: 0,
      calibrated: false,
      estimatedFrom: 'reference',
    };
    const half = (cfg.handType[ht] * cfg.handShape.ratioCv) / 2;
    const r1 = (x: number) => Number(x.toFixed(1));
    m = {
      ...base,
      middleLengthMm: r1(base.middleLengthMm * (1 - half)),
      indexLengthMm: r1(base.indexLengthMm * (1 - half)),
      palmWidthMm: r1(base.palmWidthMm * (1 + half)),
      proportions: 'handType',
    };
    reasons.push({ code: 'hand_type', dim: 'confidence', params: { type: ht } });
  }
  const traj = trajectory(answers, m, cfg);
  const style = effectiveThrowStyle(answers, traj, cfg);
  const handZ = m ? (m.handLengthMm - ref.handLength.mu) / ref.handLength.sigma : null;
  const fingerZ = m ? (m.middleLengthMm - ref.middleLength.mu) / ref.middleLength.sigma : null;
  // Every finger's own thickness, measured or estimated.
  const fingers = fingersOf(m, cfg);

  // ── Weight ─────────────────────────────────────────────────────────
  const W = cfg.weight;
  const wPrior = answers.tip === 'steel' ? W.steel : W.soft;
  let w: Normal = { mu: wPrior.mu, sigma: wPrior.sigma };
  reasons.push({ code: 'weight_prior', dim: 'weight', params: { mu: wPrior.mu, tip: answers.tip } });

  if (cur) {
    const shift = cur.feel === 'too_light' ? W.feelShift : cur.feel === 'too_heavy' ? -W.feelShift : 0;
    const before = w.mu;
    w = combine(w, { mu: cur.weightG + shift, sigma: W.currentSigma });
    reasons.push({
      code: 'weight_current',
      dim: 'weight',
      effect: r2(w.mu - before),
      params: { current: cur.weightG, feel: cur.feel, shift },
    });
  }

  const throwShift = W.throwShift[answers.throwStyle];
  if (throwShift !== 0) {
    w.mu += throwShift;
    reasons.push({
      code: 'weight_throw',
      dim: 'weight',
      effect: throwShift,
      params: { style: answers.throwStyle },
    });
  } else if (traj) {
    // "Not sure" how it flies: the geometry of this body decides, continuously and gently.
    const shift = r2(traj.flatness * W.throwShift.flat);
    if (Math.abs(shift) >= 0.1) {
      w.mu += shift;
      reasons.push({
        code: 'weight_body',
        dim: 'weight',
        effect: shift,
        params: { heightCm: traj.heightCm, angle: traj.angleDeg, refAngle: traj.referenceAngleDeg },
      });
    }
  }

  if (handZ !== null && m) {
    const shift = clamp(W.handPerZ * handZ, -W.handCap, W.handCap);
    w.mu += shift;
    w.sigma = Math.hypot(w.sigma, W.handPerZ * zSigma(m, ref.handLength.sigma));
    if (Math.abs(shift) >= 0.1) {
      reasons.push({
        code: 'weight_hand',
        dim: 'weight',
        effect: r2(shift),
        params: { handLengthMm: Math.round(m.handLengthMm) },
      });
    }
  } else if (!cur) {
    w.sigma = Math.hypot(w.sigma, W.missingHandSigma);
  }
  const wLimits = answers.tip === 'steel' ? W.steel : W.soft;
  w.mu = clamp(w.mu, wLimits.min, wLimits.max);

  // ── Length ─────────────────────────────────────────────────────────
  const L = cfg.length;
  let l: Normal = { mu: L.byFingers[answers.fingers] as number, sigma: L.sigma };
  reasons.push({ code: 'length_fingers', dim: 'length', params: { fingers: answers.fingers, mu: l.mu } });
  const holdShift = L.hold[answers.hold];
  if (holdShift !== 0) {
    l.mu += holdShift;
    reasons.push({ code: 'length_hold', dim: 'length', effect: holdShift, params: { hold: answers.hold } });
  }
  if (fingerZ !== null && m) {
    // Longer fingers reach further along the barrel; thicker fingers, all of them, cover more of it.
    const cover = (hand?: Measurements) => 2 * playerHold(hand, answers.fingers, answers.hold, 0, cfg).halfMm;
    const shift = clamp(
      L.fingerPerZ * fingerZ + L.coverShare * (cover(m) - cover()),
      -L.fingerCap,
      L.fingerCap,
    );
    l.mu += shift;
    l.sigma = Math.hypot(l.sigma, L.fingerPerZ * zSigma(m, ref.middleLength.sigma));
    if (Math.abs(shift) >= 0.25) {
      reasons.push({
        code: 'length_finger',
        dim: 'length',
        effect: r2(shift),
        params: { middleLengthMm: Math.round(m.middleLengthMm), palmWidthMm: Math.round(m.palmWidthMm) },
      });
    }
  } else {
    l.sigma = Math.hypot(l.sigma, L.missingHandSigma);
  }
  if (cur?.lengthMm) {
    const step =
      cur.lengthFeel === 'too_short' ? L.feelStep : cur.lengthFeel === 'too_long' ? -L.feelStep : 0;
    const sigma = cur.lengthFeel && cur.lengthFeel !== 'right' ? L.feelSigma : L.currentSigma;
    const before = l.mu;
    l = combine(l, { mu: cur.lengthMm + step, sigma });
    reasons.push({
      code: 'length_current',
      dim: 'length',
      effect: r2(l.mu - before),
      params: { current: cur.lengthMm, feel: cur.lengthFeel ?? 'right' },
    });
  }
  l.mu = clamp(l.mu, L.min, L.max);

  // ── Diameter ───────────────────────────────────────────────────────
  const D = cfg.diameter;
  let d: Normal;
  if (answers.thickness !== 'auto') {
    d = { mu: D.chosen[answers.thickness], sigma: D.chosenSigma };
    reasons.push({ code: 'diameter_chosen', dim: 'diameter', params: { thickness: answers.thickness } });
  } else if (m) {
    // The same feel for thicker fingers takes a thicker barrel: around a thin one they are in each other's way.
    const shift = clamp(D.autoMu * (fingers.thick ** D.perFinger - 1), -D.fingerCap, D.fingerCap);
    d = { mu: D.autoMu + shift, sigma: Math.hypot(D.autoSigma, D.autoMu * D.perFinger * fingers.cv) };
    reasons.push({
      code: 'diameter_hand',
      dim: 'diameter',
      effect: r2(shift),
      params: { fingerMm: Math.round(fingers.index), seen: fingers.seen ? 'yes' : 'no' },
    });
  } else {
    d = { mu: D.autoMu, sigma: Math.hypot(D.autoSigma, D.autoMu * D.perFinger * 1.4 * cfg.fingers.cv) };
    reasons.push({ code: 'diameter_default', dim: 'diameter', params: {} });
  }
  if (cur?.diameterMm) {
    const step =
      cur.thicknessFeel === 'too_thin' ? D.feelStep : cur.thicknessFeel === 'too_thick' ? -D.feelStep : 0;
    const before = d.mu;
    d = combine(d, { mu: cur.diameterMm + step, sigma: D.currentSigma * (step ? 1.4 : 1) });
    reasons.push({
      code: 'diameter_current',
      dim: 'diameter',
      effect: r2(d.mu - before),
      params: { current: cur.diameterMm, feel: cur.thicknessFeel ?? 'right' },
    });
  }
  d.mu = clamp(d.mu, D.min, D.max);

  // ── Physics: the three must describe a barrel that can exist ───────
  const phys = enforcePhysics(
    w,
    // The fingers need their room: here the length gives way less easily than taste in it varies.
    { ...l, sigma: l.sigma * cfg.physics.lengthGives },
    d,
    {
      length: [L.min, L.max],
      diameter: [D.min, D.max],
      weight: [wLimits.min, wLimits.max],
    },
    cfg,
  );
  if (phys.adjusted) {
    reasons.push({
      code: 'physics_adjusted',
      dim: 'weight',
      params: {
        weightFrom: r2(w.mu),
        weightTo: r2(phys.w),
        lengthFrom: r2(l.mu),
        lengthTo: r2(phys.l),
        diameterFrom: r2(d.mu),
        diameterTo: r2(phys.d),
      },
    });
    w = { ...w, mu: phys.w };
    l = { ...l, mu: phys.l };
    d = { ...d, mu: phys.d };
  }
  if (phys.tungstenPct !== cfg.physics.standardTungsten) {
    reasons.push({ code: 'physics_tungsten', dim: 'weight', params: { pct: phys.tungstenPct } });
  }

  const weight: Estimate = {
    mu: r2(w.mu),
    sigma: r2(w.sigma),
    band: band(w.mu, w.sigma, W.bandMinHalf, W.bandSigmaFactor, 1, wLimits.min, wLimits.max),
  };
  const length: Estimate = {
    mu: r2(l.mu),
    sigma: r2(l.sigma),
    band: band(l.mu, l.sigma, L.bandMinHalf, L.bandSigmaFactor, 1, L.min, L.max),
  };
  const diameter: Estimate = {
    mu: r2(d.mu),
    sigma: r2(d.sigma),
    band: band(d.mu, d.sigma, D.bandMinHalf, D.bandSigmaFactor, 0.1, D.min, D.max),
  };

  // ── Grip ───────────────────────────────────────────────────────────
  const G = cfg.grip;
  const moistShift = G.moisture[answers.moisture];
  let g: Normal = { mu: answers.gripFeel + moistShift, sigma: G.sigma };
  reasons.push({ code: 'grip_feel', dim: 'grip', params: { feel: answers.gripFeel } });
  if (moistShift !== 0) {
    reasons.push({
      code: 'grip_moisture',
      dim: 'grip',
      effect: moistShift,
      params: { moisture: answers.moisture },
    });
  }
  if (cur?.gripIntensity) {
    const step = cur.gripFeel === 'too_smooth' ? G.feelStep : cur.gripFeel === 'too_sharp' ? -G.feelStep : 0;
    const before = g.mu;
    g = combine(g, { mu: cur.gripIntensity + step, sigma: G.currentSigma });
    reasons.push({
      code: 'grip_current',
      dim: 'grip',
      effect: r2(g.mu - before),
      params: { current: cur.gripIntensity, feel: cur.gripFeel ?? 'right' },
    });
  }
  const gMu = clamp(g.mu, G.min, G.max);
  const grip: Estimate = {
    mu: r2(gMu),
    sigma: r2(g.sigma),
    band: band(gMu, g.sigma, G.bandMinHalf, G.bandSigmaFactor, 1, G.min, G.max),
  };

  // ── Balance & shape ────────────────────────────────────────────────
  const B = cfg.balance;
  const bal: Record<Balance, number> = { ...B[answers.hold] };
  const normalise = () => {
    const total = bal.front + bal.centre + bal.rear;
    (Object.keys(bal) as Balance[]).forEach((k) => (bal[k] = bal[k] / total));
  };
  if (style === 'flat') {
    bal.front += B.flatFrontNudge;
    normalise();
  }
  const likesCurrent =
    cur?.balance &&
    cur.feel === 'right' &&
    (cur.gripFeel ?? 'right') === 'right' &&
    (cur.thicknessFeel ?? 'right') === 'right' &&
    (cur.lengthFeel ?? 'right') === 'right';
  if (likesCurrent && cur?.balance) {
    bal[cur.balance] += B.currentNudge;
    normalise();
    reasons.push({ code: 'balance_current', dim: 'balance', params: { balance: cur.balance } });
  }
  const preferredBalance = (Object.keys(bal) as Balance[]).reduce((a, b) => (bal[b] > bal[a] ? b : a));
  reasons.push({
    code: 'balance_hold',
    dim: 'balance',
    params: { hold: answers.hold, balance: preferredBalance },
  });

  const shape: Record<Shape, number> = { straight: 0, torpedo: 0, tapered: 0, bomb: 0, scalloped: 0 };
  (Object.keys(bal) as Balance[]).forEach((b) => {
    const table = cfg.shape[b] as Record<Shape, number>;
    (Object.keys(table) as Shape[]).forEach((s) => (shape[s] += bal[b] * table[s]));
  });
  const zone = gripZone(m, answers, l.mu, cfg);
  const hs = handShapeNudge(m, zone, l.mu, cfg);
  if (hs) {
    (Object.keys(shape) as Shape[]).forEach(
      (k) => (shape[k] = Math.max(cfg.handShape.floor, shape[k] + hs.delta[k])),
    );
    const total = (Object.values(shape) as number[]).reduce((a, b) => a + b, 0);
    (Object.keys(shape) as Shape[]).forEach((k) => (shape[k] = Number((shape[k] / total).toFixed(3))));
    if (hs.lean !== 'neutral')
      reasons.push({
        code: `shape_${hs.lean}`,
        dim: 'shape',
        params: { spreadPct: Math.round(hs.spread * 100) },
      });
  }
  const preferredShape = (Object.keys(shape) as Shape[]).reduce((a, b) => (shape[b] > shape[a] ? b : a));

  // ── The ideal barrel ───────────────────────────────────────────────
  const cogFrac = (Object.keys(bal) as Balance[]).reduce((s, b) => s + bal[b] * B.cogFrac[b], 0);
  const barrel = solveIdeal(
    {
      massG: w.mu,
      lengthMm: r2(l.mu),
      diameterMm: r2(d.mu),
      cogFrac,
      tungstenPct: phys.tungstenPct,
      shape: preferredShape,
      balance: preferredBalance,
    },
    zone,
    cfg,
  );
  const range = massRange(l.mu, d.mu, phys.tungstenPct, cfg);
  const physics: Physics = {
    tungstenPct: phys.tungstenPct,
    adjusted: phys.adjusted,
    massRange: [Number(range[0].toFixed(1)), Number(range[1].toFixed(1))],
  };

  // ── Setup ──────────────────────────────────────────────────────────
  const setup = setupFor({ ...answers, throwStyle: style }, w.mu, cfg);

  // The dart in this player's own fingers: every real dart is judged in this grip (match.ts).
  const hold = playerHold(m, answers.fingers, answers.hold, (setup.shaftMm[0] + setup.shaftMm[1]) / 2, cfg);

  // ── Confidence ─────────────────────────────────────────────────────
  const C = cfg.confidence;
  const measured = m !== undefined && !m.estimatedFrom && !m.unscaled;
  let score: number = C.base;
  if (measured) score += C.handMeasured;
  if (measured && m && m.spreadMm <= C.lowSpreadMm) score += C.lowSpread;
  if (measured && m?.calibrated) score += C.calibrated;
  if (cur) score += C.currentDart;
  if (H) score += C.heightKnown;
  if (reasons.some((x) => x.code === 'hand_height_mismatch')) score -= C.heightKnown * 2;
  score = Math.min(1, score);
  const confidence = score >= C.high ? 'high' : score >= C.medium ? 'medium' : 'low';
  reasons.push({
    code: 'confidence',
    dim: 'confidence',
    params: {
      measured: measured ? 'yes' : m ? 'estimated' : 'no',
      current: cur ? 'yes' : 'no',
      spreadMm: m ? Number(m.spreadMm.toFixed(1)) : 'n/a',
    },
  });

  return {
    engineVersion: ENGINE_VERSION,
    tip: answers.tip,
    weight,
    length,
    diameter,
    grip,
    balance: bal,
    shape,
    preferredBalance,
    handTier: handTier(m, cfg),
    confidence,
    confidenceScore: Number(score.toFixed(2)),
    reasons,
    physics,
    barrel,
    setup,
    hold,
    fingers,
    trajectory: traj,
    throwStyle: style,
  };
}
