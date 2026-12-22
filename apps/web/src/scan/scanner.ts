/**
 * The live scan: camera frames → landmarks → quality gates → card scale → measurements.
 *
 * Auto mode: the card lies in an on-screen guide; vision.detectCard finds its edges, giving a
 * millimetre scale. Tap mode (when the card is not found): the frame freezes, the player taps the
 * four corners, and a full perspective correction (homography) maps landmarks to the table.
 * Either way, 18 good frames are aggregated (median, outliers dropped) into one measurement.
 */
import {
  aggregate,
  calibrate,
  calibration,
  cardHomography,
  checkHandFrame,
  config,
  detectCard,
  handDimensionsFromMm,
  handOnCard,
  landmarksToMm,
  median,
  medianLandmarks,
  robustSigma,
  scaleProblem,
  toGray,
  type CardDetection,
  type Dims,
  type Gate,
  type Homography,
  type Landmark,
  type Measurements,
  type Pt,
} from '@dartfit/engine';
import type { HandDetector } from './detector';

export type Status =
  | Gate
  | 'no_card'
  | 'card_aspect'
  | 'card_skew'
  | 'overlap'
  | 'phone_tilt'
  | 'measuring'
  | 'done'
  | 'tap_needed';

export interface ScanResult {
  measurements: Measurements;
  /** Median landmarks on the table plane, in millimetres (for drawing; never uploaded). */
  landmarksMm: Pt[];
}

export interface ScanView {
  status(s: Status, progress: number): void;
  landmarks(lm: Landmark[] | null): void;
  card(quad: [Pt, Pt, Pt, Pt] | null): void;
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
  const lm = medianLandmarks(px).map((p) => ({ x: p.x * k, y: p.y * k }));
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
const MAX_TILT_DEG = 14;

export class Scanner {
  private running = false;
  private frames: Dims[] = [];
  private framesMm: Pt[][] = [];
  /** Recent landmark frames that passed the hand gates, for tap mode. */
  private recent: Landmark[][] = [];
  private card: CardDetection | null = null;
  private frameNo = 0;
  /** How long a hand has been in view, in ms. */
  private seenMs = 0;
  private handOkSince = 0;
  private tilt: { beta: number; gamma: number } | null = null;
  private gray: HTMLCanvasElement = document.createElement('canvas');
  private onOrientation = (e: DeviceOrientationEvent) => {
    if (e.beta !== null && e.gamma !== null) this.tilt = { beta: e.beta, gamma: e.gamma };
  };

  constructor(
    private video: HTMLVideoElement,
    private detector: HandDetector,
    private view: ScanView,
    /** No card: measure proportions only (much less precise; the size comes from height). */
    private noCard = false,
  ) {}

  start() {
    this.running = true;
    window.addEventListener('deviceorientation', this.onOrientation);
    void this.loop();
  }

  stop() {
    this.running = false;
    window.removeEventListener('deviceorientation', this.onOrientation);
  }

  /** The guide in video pixels; the card is searched slightly beyond it. */
  guideRect() {
    const w = this.video.videoWidth;
    const h = this.video.videoHeight;
    const g = cardGuide(w, h);
    const gw = g.w * w;
    return { x: g.x * w, y: g.y * h, w: gw, h: gw / (85.6 / 53.98) };
  }

  private findCard(): CardDetection | null {
    const w = this.video.videoWidth;
    const h = this.video.videoHeight;
    const g = this.guideRect();
    const pad = 0.15;
    const roi = {
      x: Math.max(0, Math.round(g.x - g.w * pad)),
      y: Math.max(0, Math.round(g.y - g.h * pad)),
      w: Math.round(Math.min(w, g.w * (1 + 2 * pad))),
      h: Math.round(Math.min(h, g.h * (1 + 2 * pad))),
    };
    roi.w = Math.min(roi.w, w - roi.x);
    roi.h = Math.min(roi.h, h - roi.y);
    this.gray.width = roi.w;
    this.gray.height = roi.h;
    const ctx = this.gray.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(this.video, roi.x, roi.y, roi.w, roi.h, 0, 0, roi.w, roi.h);
    const img = ctx.getImageData(0, 0, roi.w, roi.h);
    const det = detectCard(toGray(img.data, roi.w, roi.h), roi.w, { x: 0, y: 0, w: roi.w, h: roi.h });
    if (!det) return null;
    return { ...det, box: { ...det.box, x: det.box.x + roi.x, y: det.box.y + roi.y } };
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
      this.view.landmarks(lm);
      if (lm) this.seenMs += Math.min(since, 500);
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
      if (this.frameNo % 3 === 0 || !this.card) this.card = this.findCard();
      if (!this.card) {
        this.view.card(null);
        const tap = now - started > TAP_AFTER_MS && now - this.handOkSince > 2000;
        this.view.status(tap ? 'tap_needed' : 'no_card', this.frames.length / NEEDED);
        continue;
      }
      const b = this.card.box;
      const quad: [Pt, Pt, Pt, Pt] = [
        { x: b.x, y: b.y },
        { x: b.x + b.w, y: b.y },
        { x: b.x + b.w, y: b.y + b.h },
        { x: b.x, y: b.y + b.h },
      ];
      this.view.card(quad);
      const problem = scaleProblem(this.card.scale);
      if (problem) {
        this.view.status(problem, this.frames.length / NEEDED);
        continue;
      }
      if (handOnCard(hand, w, h, quad)) {
        this.view.status('overlap', this.frames.length / NEEDED);
        continue;
      }
      if (
        this.tilt &&
        (Math.abs(this.tilt.beta) > MAX_TILT_DEG || Math.abs(this.tilt.gamma) > MAX_TILT_DEG)
      ) {
        this.view.status('phone_tilt', this.frames.length / NEEDED);
        continue;
      }
      // Auto mode: the detected box is axis-aligned, so the homography reduces to a scale.
      const H = cardHomography(quad);
      const mm = landmarksToMm(hand, w, h, H);
      this.frames.push(calibrate(handDimensionsFromMm(mm), calibration));
      this.framesMm.push(mm);
      this.view.status('measuring', this.frames.length / NEEDED);
      if (this.frames.length >= NEEDED) {
        const m = aggregate(this.frames, calibration.calibrated);
        if (m) {
          this.finish({ measurements: m, landmarksMm: medianLandmarks(this.framesMm) });
          return;
        }
        // Too inconsistent: keep the newest half and carry on.
        this.frames = this.frames.slice(-NEEDED / 2);
        this.framesMm = this.framesMm.slice(-NEEDED / 2);
      }
    }
  }

  /**
   * Tap mode: corners (TL, TR, BR, BL) in video pixels of the frozen frame. Uses the recent good
   * landmark frames (the phone was held still while the card search ran) with a full homography.
   * Returns false when there are not enough recent frames.
   */
  measureWithCorners(corners: [Pt, Pt, Pt, Pt]): boolean {
    const frames = this.recent.slice(-NEEDED);
    if (frames.length < 3) return false;
    const w = this.video.videoWidth;
    const h = this.video.videoHeight;
    const H = cardHomography(corners);
    const mm = frames.map((f) => landmarksToMm(f, w, h, H));
    const dims = mm.map((x) => calibrate(handDimensionsFromMm(x), calibration));
    const m = aggregate(dims, calibration.calibrated);
    if (!m) return false;
    this.finish({ measurements: m, landmarksMm: medianLandmarks(mm) });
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

/**
 * One still photo: landmarks from the detector plus the four card corners tapped by the player
 * (pixels of that photo).
 */
export function measureStill(
  lm: Landmark[],
  w: number,
  h: number,
  corners: [Pt, Pt, Pt, Pt],
): ScanResult | null {
  const mm = landmarksToMm(lm, w, h, cardHomography(corners));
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
    landmarksMm: mm,
  };
}
