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
  findCard,
  followCard,
  handDimensionsFromMm,
  handOnCard,
  handToDraw,
  landmarksToMm,
  mappingFromTaps,
  median,
  robustSigma,
  type Dims,
  type Gate,
  type Homography,
  type Landmark,
  type Measurements,
  type Pt,
  type Quad,
  type Rect,
  type View,
} from '@dartfit/engine';
import type { HandDetector } from './detector';

export type Status = Gate | 'no_card' | 'card_skew' | 'overlap' | 'measuring' | 'done' | 'tap_needed';

export interface ScanResult {
  measurements: Measurements;
  /** The hand in millimetres with its fingers up (for drawing; never uploaded). */
  landmarksMm: Pt[];
}

export interface ScanView {
  status(s: Status, progress: number): void;
  landmarks(lm: Landmark[] | null): void;
  /** The card's outline in the picture, or null when it isn't in sight. */
  card(quad: Quad | null): void;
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

/** Drops frames whose palm-to-hand proportion is far off the rest (a wobble, a half-turned hand). */
function steadyProportions(frames: Dims[]): Dims[] {
  const r = frames.map((f) => f.palmWidth / f.handLength);
  const m = median(r);
  const s = Math.max(robustSigma(r), 0.004);
  const kept = frames.filter((_, i) => Math.abs((r[i] as number) - m) <= 3 * s);
  return kept.length >= 3 ? kept : frames;
}

const TAP_AFTER_MS = 8000;
/** A hand in view this long without a finished scan: from here on the gates ease, fully after the next span. */
const EASE_AFTER_MS = 4000;
const EASE_OVER_MS = 5000;
/** After this long without a card in sight, a hint about the phone instead of the card. */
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

/** The table in millimetres, from four corners tapped on a still picture; null when they can't be a card's. */
function tableFrom(picture: HTMLCanvasElement, taps: Quad): Homography | null {
  const { width: w, height: h } = picture;
  return mappingFromTaps(taps, viewOf(picture, w, h, around(taps), document.createElement('canvas')));
}

export class Scanner {
  private running = false;
  private frames: Dims[] = [];
  private framesMm: Pt[][] = [];
  /** Recent landmark frames that passed the hand gates, for tap mode. */
  private recent: Landmark[][] = [];
  /** Where the card was in the last frame, and in how many frames in a row it was seen. */
  private card: { quad: Quad; seen: number } | null = null;
  private frameNo = 0;
  /** How long a hand has been in view, in ms. */
  private seenMs = 0;
  private handOkSince = 0;
  private cutout: HTMLCanvasElement = document.createElement('canvas');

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
   * The card in this frame: followed from where it just was, or looked for around the guide (heavier, so
   * only every third frame). It counts from the second frame in a row it is seen in the same place.
   */
  private lookForCard(): Quad | null {
    const last = this.card;
    if (!last && this.frameNo % 3) return null;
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
    const found = view && (last ? followCard(view, last.quad) : findCard(view));
    this.card = found ? { quad: found.quad, seen: (last?.seen ?? 0) + 1 } : null;
    return this.card && this.card.seen > 1 ? this.card.quad : null;
  }

  private async loop() {
    let lastRun = 0;
    const started = performance.now();
    while (this.running) {
      await new Promise((r) => requestAnimationFrame(r));
      const now = performance.now();
      if (now - lastRun < 66 || this.video.readyState < 2) continue;
      const since = lastRun ? now - lastRun : 0;
      lastRun = now;
      this.frameNo++;
      const lm = await this.detector.detect(this.video, now).catch(() => null);
      if (!this.running) break;
      if (lm) this.seenMs += Math.min(since, 500);
      // Also without a hand in view, so the player sees at once that the card is found.
      const quad = this.noCard ? null : this.lookForCard();
      if (!this.noCard) this.view.card(quad);
      this.view.landmarks(lm);
      const gate = checkHandFrame(lm ?? undefined, {
        aspect: this.video.videoWidth / this.video.videoHeight,
        // Rather a slightly less precise hand than someone who keeps holding one up in vain.
        ease: (this.seenMs - EASE_AFTER_MS) / EASE_OVER_MS,
      });
      if (gate) {
        this.handOkSince = 0;
        this.view.status(gate, this.frames.length / NEEDED);
        continue;
      }
      const hand = lm as Landmark[];
      this.handOkSince ||= now;
      this.recent.push(hand);
      if (this.recent.length > 30) this.recent.shift();

      const w = this.video.videoWidth;
      const h = this.video.videoHeight;
      if (this.noCard) {
        // No card, so no table needed: the hand may lie flat or be held up to the camera, and the
        // phone may point any way. Each frame is set to one hand length, so moving the hand closer
        // or further away doesn't matter; only the proportions are kept.
        const px = toUnitHand(landmarksToMm(hand, w, h, PIXELS));
        this.frames.push(calibrate(handDimensionsFromMm(px), calibration));
        this.framesMm.push(px);
        this.view.status('measuring', this.frames.length / NEEDED);
        if (this.frames.length >= NEEDED) {
          const m = aggregate(steadyProportions(this.frames), false);
          if (m) {
            this.finish(unscaledResult(m, this.framesMm));
            return;
          }
          this.frames = this.frames.slice(-NEEDED / 2);
          this.framesMm = this.framesMm.slice(-NEEDED / 2);
        }
        continue;
      }
      if (!quad) {
        const waited = now - started;
        const tap = waited > TAP_AFTER_MS && now - this.handOkSince > 2000;
        const hint = tap ? 'tap_needed' : waited > AIM_AFTER_MS ? 'card_skew' : 'no_card';
        this.view.status(hint, this.frames.length / NEEDED);
        continue;
      }
      if (handOnCard(hand, w, h, quad)) {
        this.view.status('overlap', this.frames.length / NEEDED);
        continue;
      }
      const mm = landmarksToMm(hand, w, h, cardHomography(quad));
      this.frames.push(calibrate(handDimensionsFromMm(mm), calibration));
      this.framesMm.push(mm);
      this.view.status('measuring', this.frames.length / NEEDED);
      if (this.frames.length >= NEEDED) {
        const m = aggregate(this.frames, calibration.calibrated);
        if (m) {
          this.finish({ measurements: m, landmarksMm: handToDraw(this.framesMm) });
          return;
        }
        // Too inconsistent: keep the newest half and carry on.
        this.frames = this.frames.slice(-NEEDED / 2);
        this.framesMm = this.framesMm.slice(-NEEDED / 2);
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
    if (!m) return false;
    this.finish({ measurements: m, landmarksMm: handToDraw(mm) });
    return true;
  }

  private finish(r: ScanResult) {
    this.stop();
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
export function measureStillFree(lm: Landmark[], w: number, h: number): ScanResult {
  const px = toUnitHand(landmarksToMm(lm, w, h, PIXELS));
  const d = calibrate(handDimensionsFromMm(px), calibration);
  return unscaledResult(
    {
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
  if (d.handLength < 120 || d.handLength > 260 || d.palmWidth < 40 || d.palmWidth > 140) return null;
  const r1 = (x: number) => Number(x.toFixed(1));
  return {
    measurements: {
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
