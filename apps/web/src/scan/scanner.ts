/**
 * The live scan: camera frames → landmarks → quality gates → the card → measurements.
 *
 * With a card: it is looked for around the on-screen guide (`findCard`), then followed from frame to
 * frame. Its four corners map the picture onto the table in millimetres, also when the phone is held at
 * an angle. When it isn't found the frame freezes, the player points out the corners, and those snap to
 * the card's edges. Either way, 18 good frames are aggregated (median, outliers dropped) into one
 * measurement.
 */
import {
  aggregate,
  around,
  calibrate,
  calibration,
  cardHomography,
  checkHandFrame,
  config,
  applyH,
  dist,
  fingerArea,
  findCard,
  followCard,
  freeDimensions,
  handDimensionsFromMm,
  handOnCard,
  handToDraw,
  landmarksToMm,
  mappingFromTaps,
  seeFingers,
  widthsOf,
  type Dims,
  type FingersSeen,
  type FingerWidths,
  type Gate,
  type HandSide,
  type Homography,
  type Landmark,
  type Measurements,
  type Pt,
  type Quad,
  type Rect,
  type View,
} from '@dartfit/engine';
import type { HandDetector } from './detector';
import { skinTone } from './tone';
import { GuidedScan, pointing, turnOf, type Look } from './turn';

export type Status =
  Gate | 'palm' | 'turn' | 'no_card' | 'card_skew' | 'overlap' | 'measuring' | 'done' | 'tap_needed';

export interface ScanResult {
  measurements: Measurements;
  /** The hand in millimetres with its fingers up (for drawing; never uploaded). */
  landmarksMm: Pt[];
  /** The colour of the hand, for drawing it; never uploaded either. */
  skin?: string;
}

/** What the drawing over the viewfinder shows; `round` is from the palm to the back. */
export interface TurnShown {
  ask: Look | 'round' | null;
  fingers: number;
  thumbLeft: boolean;
  progress: number;
}

export interface ScanView {
  status(s: Status, progress: number): void;
  landmarks(lm: Landmark[] | null): void;
  /** The card's outline in the picture, or null when it isn't in sight. */
  card(quad: Quad | null): void;
  /**
   * Without a card: which way to turn the hand now, how far the scan is, where the fingers point (degrees,
   * 0 is up) and on which side the thumb is.
   */
  turn(now: TurnShown): void;
  done(r: ScanResult): void;
}

/**
 * Where the card goes, as fractions of the video frame. Upright phone: at the top, and small enough
 * that a large hand (215 mm, fingers spread) still fits under it in the same picture. A computer's
 * wide picture: on the left, the hand beside it.
 */
export function cardGuide(w: number, h: number): { x: number; y: number; w: number } {
  return h >= w ? { x: 0.28, y: 0.1, w: 0.44 } : { x: 0.15, y: 0.35, w: 0.2 };
}

const NEEDED = 18;
/** Pixels as they are: without a card there is no scale, only proportions. */
const PIXELS: Homography = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/**
 * A scan without a card: measured in pixels, then set to the reference hand length, so the
 * proportions are real and the size is a placeholder the fit replaces (height or average).
 */
export function unscaledResult(m: Measurements, px: Pt[][]): ScanResult {
  const k = config.reference.handLength.mu / m.handLengthMm;
  const r1 = (x: number) => Number(x.toFixed(1));
  const lm = handToDraw(px).map((p) => ({ x: p.x * k, y: p.y * k }));
  return {
    measurements: {
      handLengthMm: r1(m.handLengthMm * k),
      palmWidthMm: r1(m.palmWidthMm * k),
      indexLengthMm: r1(m.indexLengthMm * k),
      middleLengthMm: r1(m.middleLengthMm * k),
      thumbIndexSpanMm: r1(m.thumbIndexSpanMm * k),
      ...(m.fingerMm ? { fingerMm: m.fingerMm } : {}),
      spreadMm: Number((m.spreadMm * k).toFixed(2)),
      samples: m.samples,
      calibrated: false,
      unscaled: true,
    },
    landmarksMm: lm,
  };
}
/** Scales one frame's landmarks so wrist → middle fingertip is the reference hand length. */
function toUnitHand(px: Pt[]): Pt[] {
  const len = handDimensionsFromMm(px).handLength;
  if (!(len > 0)) return px;
  const k = config.reference.handLength.mu / len;
  return px.map((p) => ({ x: p.x * k, y: p.y * k }));
}

/** The hand's proportions, depth counted in, on a hand of the reference length. */
function unitDimensions(lm: Landmark[], w: number, h: number): Dims {
  const d = freeDimensions(lm, w, h);
  const k = d.handLength > 0 ? config.reference.handLength.mu / d.handLength : 1;
  for (const key of Object.keys(d) as Array<keyof Dims>) d[key] *= k;
  return d;
}

const TAP_AFTER_MS = 8000;
/** A hand refused for this long: from here on the gates ease, fully after the next span. */
const EASE_AFTER_MS = 4000;
const EASE_OVER_MS = 5000;
/** Without a card: asked for a turn this long without getting it, the scan goes on without it. */
const TURN_FOR_MS = { straight: 9000, side: 6000 } as const;
/**
 * The scan measures the back of the hand: from the palm the same fingers read longer (`handSide`), and one
 * hand should give one dart. So a palm is asked to turn over, from the third frame in a row that shows one.
 * Whoever keeps showing it this long can't turn it, or the model has it wrong: then it is measured as it is.
 */
const PALM_FRAMES = 3;
const PALM_FOR_MS = 12_000;
/** Halfway round a hand is edge-on and gets lost: this long after a palm, that is part of the turn. */
const ROUND_MS = 2000;
/** This long without a card in sight: a hint about the phone instead of the card. */
const AIM_AFTER_MS = 4000;

/** Pixels of part of a picture for the card finder; what lies outside the picture is cut off. */
function viewOf(
  source: HTMLVideoElement | HTMLCanvasElement,
  w: number,
  h: number,
  r: Rect,
  on: HTMLCanvasElement,
): View | null {
  const x = Math.max(0, Math.round(r.x));
  const y = Math.max(0, Math.round(r.y));
  const area = { x, y, w: Math.min(w, Math.round(r.x + r.w)) - x, h: Math.min(h, Math.round(r.y + r.h)) - y };
  if (area.w < 40 || area.h < 40) return null;
  on.width = area.w;
  on.height = area.h;
  const ctx = on.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, x, y, area.w, area.h, 0, 0, area.w, area.h);
  return { data: ctx.getImageData(0, 0, area.w, area.h).data, area, frame: { w, h } };
}

/** What one picture shows of how wide the fingers are, in what `far` measures. No picture leaves the phone. */
function fingersIn(
  source: HTMLVideoElement | HTMLCanvasElement,
  lm: Landmark[],
  w: number,
  h: number,
  far: (a: Pt, b: Pt) => number,
  on: HTMLCanvasElement = document.createElement('canvas'),
): FingersSeen {
  try {
    const view = viewOf(source, w, h, fingerArea(lm, w, h), on);
    return view ? seeFingers(view, lm, far) : {};
  } catch {
    // Without them the hand's own size says roughly how thick its fingers are.
    return {};
  }
}
/** By the table's own millimetres, or held up without a card on a hand of the reference length. */
const byCard = (H: Homography) => (a: Pt, b: Pt) => dist(applyH(H, a), applyH(H, b));
const byHand = (pxPerMm: number) => (a: Pt, b: Pt) => (dist(a, b) / pxPerMm) * config.landmarks.fingerFree;
const withFingers = (m: Measurements, seen: FingerWidths | undefined): Measurements =>
  seen ? { ...m, fingerMm: seen } : m;

/** A size a hand can have; anything else means the card was read wrong. */
const handSized = (m: { handLengthMm: number; palmWidthMm: number }) =>
  m.handLengthMm > 120 && m.handLengthMm < 260 && m.palmWidthMm > 40 && m.palmWidthMm < 140;

/** The table in millimetres, from four corners tapped on a still picture; null when they can't be a card's. */
function tableFrom(picture: HTMLCanvasElement, taps: Quad): Homography | null {
  const { width: w, height: h } = picture;
  return mappingFromTaps(taps, viewOf(picture, w, h, around(taps), document.createElement('canvas')));
}

export class Scanner {
  private running = false;
  private frames: Dims[] = [];
  private framesMm: Pt[][] = [];
  /** What each of `frames` showed of how wide the fingers are. */
  private widths: FingersSeen[] = [];
  /** Without a card: the hand seen straight on and turned both ways, and how long the next look is due. */
  private guided = new GuidedScan();
  private dueMs = 0;
  /** How far the hand was turned in each of `framesMm`. */
  private framesTurn: number[] = [];
  /** Recent landmark frames that passed the hand gates, for tap mode. */
  private recent: Landmark[][] = [];
  /** Where the card was in the last frame, and in how many frames in a row it was seen. */
  private card: { quad: Quad; seen: number } | null = null;
  private frameNo = 0;
  /** Frames in a row that showed the palm, how long that has been in all, and the side measured so far. */
  private palmFrames = 0;
  private palmMs = 0;
  private side: HandSide | null = null;
  /** When a palm was last in view. */
  private palmAt = -Infinity;
  /** How long a hand in view has been refused, in ms. */
  private refusedMs = 0;
  /** When the card was last seen, and last looked for. */
  private cardAt = 0;
  private soughtAt = 0;
  private handOkSince = 0;
  private cutout: HTMLCanvasElement = document.createElement('canvas');
  private fingertips: HTMLCanvasElement = document.createElement('canvas');

  constructor(
    private video: HTMLVideoElement,
    private detector: HandDetector,
    private view: ScanView,
    /** No card: measure proportions only (much less precise; the size comes from height). */
    private noCard = false,
  ) {}

  start() {
    this.running = true;
    void this.loop();
  }

  stop() {
    this.running = false;
  }

  /**
   * The card in this frame: followed from where it just was, else looked for around the guide (heavier, so
   * a few times a second at most, unless it was only just lost). It counts from the second time in a row it
   * is seen in the same place. `since`: ms since the frame before; on a slow phone it moves further.
   */
  private lookForCard(now: number, since: number): Quad | null {
    const last = this.card;
    if (!last && now - this.soughtAt < 200) return null;
    const w = this.video.videoWidth;
    const h = this.video.videoHeight;
    const g = cardGuide(w, h);
    const long = g.w * w;
    // The guide with 30% of its width around it (GUIDE_SHARE).
    const pad = 0.3 * long;
    const area = {
      x: g.x * w - pad,
      y: g.y * h - pad,
      w: long + 2 * pad,
      h: long / (85.6 / 53.98) + 2 * pad,
    };
    const view = viewOf(this.video, w, h, area, this.cutout);
    let found = view && last && followCard(view, last.quad, Math.min(0.1, Math.max(0.05, since / 4000)));
    if (view && !found) {
      this.soughtAt = now;
      found = findCard(view);
    }
    if (!found) {
      this.card = null;
      return null;
    }
    const near = last?.quad.every((p, i) => dist(p, found.quad[i]!) < 0.25 * long);
    this.card = { quad: found.quad, seen: near ? last!.seen + 1 : 1 };
    if (this.card.seen < 2) return null;
    this.cardAt = now;
    return found.quad;
  }

  /** What to do with a hand seen from this side: measure it, wait for the next frame, or ask to turn it. */
  private lookAtSide(side: HandSide | null, since: number): 'fine' | 'wait' | 'turn' {
    this.palmFrames = side === 'palm' ? this.palmFrames + 1 : 0;
    if (side === 'palm') {
      this.palmAt = performance.now();
      this.palmMs += Math.min(since, 500);
      if (this.palmMs < PALM_FOR_MS) return this.palmFrames < PALM_FRAMES ? 'wait' : 'turn';
    }
    // Never half a palm and half a back in one measurement.
    if (side && this.side && side !== this.side) {
      this.frames = [];
      this.framesMm = [];
      this.widths = [];
      this.recent = [];
      this.framesTurn = [];
      this.guided = new GuidedScan();
    }
    this.side = side ?? this.side;
    return 'fine';
  }

  private get progress(): number {
    return this.noCard ? this.guided.progress : this.frames.length / NEEDED;
  }

  /**
   * No card, so no table needed: the hand is held up and turned past the camera, and the phone may point any
   * way. Each frame is set to one hand length, so moving the hand closer or further away doesn't matter;
   * only the proportions are kept. True when the scan is done.
   */
  private lookAtTurn(hand: Landmark[], w: number, h: number, since: number): boolean {
    const counted = this.guided.add(hand, w, h, (pxPerMm) =>
      fingersIn(this.video, hand, w, h, byHand(pxPerMm), this.fingertips),
    );
    if (counted) {
      this.dueMs = 0;
      this.framesMm.push(toUnitHand(landmarksToMm(hand, w, h, PIXELS)));
      this.framesTurn.push(Math.abs(turnOf(hand, w, h)));
    } else {
      this.dueMs += Math.min(since, 500);
      const patience = this.guided.ask === 'straight' ? TURN_FOR_MS.straight : TURN_FOR_MS.side;
      if (this.dueMs > patience && this.guided.waive()) this.dueMs = 0;
    }
    const { ask } = this.guided;
    if (this.guided.taken) this.view.turn({ ask, ...pointing(hand, w, h), progress: this.guided.progress });
    this.view.status(counted || !ask ? 'measuring' : 'turn', this.progress);
    if (ask) return false;
    // Drawn from the frames where the hand faced the camera best: a turned hand would look narrow.
    const best = this.framesMm
      .map((px, i) => ({ px, turn: this.framesTurn[i]! }))
      .sort((a, b) => a.turn - b.turn)
      .slice(0, 12)
      .map((f) => f.px);
    this.finish({
      measurements: this.guided.result((d) => calibrate(d, calibration)),
      landmarksMm: handToDraw(best),
    });
    return true;
  }

  private async loop() {
    let lastRun = 0;
    this.cardAt = performance.now();
    while (this.running) {
      await new Promise((r) => requestAnimationFrame(r));
      const now = performance.now();
      if (now - lastRun < 66 || this.video.readyState < 2) continue;
      const since = lastRun ? now - lastRun : 0;
      lastRun = now;
      this.frameNo++;
      const seen = await this.detector.detect(this.video, now).catch(() => null);
      const lm = seen?.lm ?? null;
      if (!this.running) break;
      // Also without a hand in view, so the player sees at once that the card is found.
      const quad = this.noCard ? null : this.lookForCard(now, since);
      if (!this.noCard) this.view.card(quad);
      this.view.landmarks(lm);
      const gate = checkHandFrame(lm ?? undefined, {
        aspect: this.video.videoWidth / this.video.videoHeight,
        // Rather a slightly less precise hand than someone who keeps holding one up in vain. A hand that is
        // asked to turn shows its fingers closer together, so it gets some room at once.
        ease: Math.max(
          (this.refusedMs - EASE_AFTER_MS) / EASE_OVER_MS,
          this.noCard && (this.guided.ask !== 'straight' || now - this.palmAt < ROUND_MS) ? 0.6 : 0,
        ),
      });
      // First the right side up, then flat: a palm on a table curls by itself.
      if (seen && gate !== 'out_of_frame') {
        const look = this.lookAtSide(seen.side, since);
        if (look === 'turn') {
          this.handOkSince = 0;
          this.view.status('palm', this.progress);
          if (this.noCard)
            this.view.turn({
              ask: 'round',
              ...pointing(seen.lm, this.video.videoWidth, this.video.videoHeight),
              progress: this.progress,
            });
        }
        if (look !== 'fine') continue;
      }
      if (gate) {
        if (lm) this.refusedMs += Math.min(since, 500);
        this.handOkSince = 0;
        // On its way round: what the drawing asks for still stands.
        const round = this.noCard && now - this.palmAt < ROUND_MS;
        this.view.status(round ? 'palm' : gate, this.progress);
        continue;
      }
      const hand = lm as Landmark[];
      this.handOkSince ||= now;
      this.recent.push(hand);
      if (this.recent.length > 30) this.recent.shift();

      const w = this.video.videoWidth;
      const h = this.video.videoHeight;
      if (this.noCard) {
        if (this.lookAtTurn(hand, w, h, since)) return;
        continue;
      }
      if (!quad) {
        const waited = now - this.cardAt;
        const tap = waited > TAP_AFTER_MS && now - this.handOkSince > 2000;
        const hint = tap ? 'tap_needed' : waited > AIM_AFTER_MS ? 'card_skew' : 'no_card';
        this.view.status(hint, this.frames.length / NEEDED);
        continue;
      }
      if (handOnCard(hand, w, h, quad)) {
        this.view.status('overlap', this.frames.length / NEEDED);
        continue;
      }
      const H = cardHomography(quad);
      const mm = landmarksToMm(hand, w, h, H);
      this.frames.push(calibrate(handDimensionsFromMm(mm), calibration));
      this.framesMm.push(mm);
      this.widths.push(fingersIn(this.video, hand, w, h, byCard(H), this.fingertips));
      this.view.status('measuring', this.frames.length / NEEDED);
      if (this.frames.length >= NEEDED) {
        const m = aggregate(this.frames, calibration.calibrated);
        if (m && handSized(m)) {
          this.finish({
            measurements: withFingers(m, widthsOf(this.widths)),
            landmarksMm: handToDraw(this.framesMm),
          });
          return;
        }
        // Too inconsistent: keep the newest half and carry on.
        this.frames = this.frames.slice(-NEEDED / 2);
        this.framesMm = this.framesMm.slice(-NEEDED / 2);
        this.widths = this.widths.slice(-NEEDED / 2);
      }
    }
  }

  /**
   * Tap mode: the four corners on the frozen frame, together with the recent good landmark frames (the
   * phone was held still while the card was looked for). Returns false when that gives no measurement.
   */
  measureWithCorners(picture: HTMLCanvasElement, taps: Quad): boolean {
    const frames = this.recent.slice(-NEEDED);
    const H = frames.length < 3 ? null : tableFrom(picture, taps);
    if (!H) return false;
    const mm = frames.map((f) => landmarksToMm(f, picture.width, picture.height, H));
    const dims = mm.map((x) => calibrate(handDimensionsFromMm(x), calibration));
    const m = aggregate(dims, calibration.calibrated);
    if (!m || !handSized(m)) return false;
    const seen = widthsOf([fingersIn(picture, frames.at(-1)!, picture.width, picture.height, byCard(H))]);
    this.finish({ measurements: withFingers(m, seen), landmarksMm: handToDraw(mm) });
    return true;
  }

  private finish(r: ScanResult) {
    this.stop();
    const hand = this.recent.at(-1);
    const skin = hand && skinTone(this.video, hand, this.video.videoWidth, this.video.videoHeight);
    if (skin) r.skin = skin;
    this.view.status('done', 1);
    this.view.done(r);
  }
}

/** One photo has no spread between frames to measure, so a conservative 2 mm stands in. */
const STILL = { spreadMm: 2, samples: 3 } as const;

/**
 * One still photo of a hand without a card: like the live scan without one, its proportions are
 * real and its size is a placeholder the fit replaces (from the player's height).
 */
export function measureStillFree(
  lm: Landmark[],
  w: number,
  h: number,
  picture?: HTMLCanvasElement,
): ScanResult {
  const px = toUnitHand(landmarksToMm(lm, w, h, PIXELS));
  const d = calibrate(unitDimensions(lm, w, h), calibration);
  const pxPerMm = freeDimensions(lm, w, h).handLength / config.reference.handLength.mu;
  const seen = picture && widthsOf([fingersIn(picture, lm, w, h, byHand(pxPerMm))]);
  return unscaledResult(
    {
      ...(seen ? { fingerMm: seen } : {}),
      handLengthMm: d.handLength,
      palmWidthMm: d.palmWidth,
      indexLengthMm: d.indexLength,
      middleLengthMm: d.middleLength,
      thumbIndexSpanMm: d.thumbIndexSpan,
      calibrated: false,
      ...STILL,
    },
    [px],
  );
}

/** One still photo: landmarks from the detector plus the four card corners the player tapped on it. */
export function measureStill(lm: Landmark[], picture: HTMLCanvasElement, taps: Quad): ScanResult | null {
  const H = tableFrom(picture, taps);
  if (!H) return null;
  const mm = landmarksToMm(lm, picture.width, picture.height, H);
  const d = calibrate(handDimensionsFromMm(mm), calibration);
  if (!handSized({ handLengthMm: d.handLength, palmWidthMm: d.palmWidth })) return null;
  const r1 = (x: number) => Number(x.toFixed(1));
  const seen = widthsOf([fingersIn(picture, lm, picture.width, picture.height, byCard(H))]);
  return {
    measurements: {
      ...(seen ? { fingerMm: seen } : {}),
      handLengthMm: r1(d.handLength),
      palmWidthMm: r1(d.palmWidth),
      indexLengthMm: r1(d.indexLength),
      middleLengthMm: r1(d.middleLength),
      thumbIndexSpanMm: r1(d.thumbIndexSpan),
      ...STILL,
      calibrated: calibration.calibrated,
    },
    landmarksMm: handToDraw([mm]),
  };
}
