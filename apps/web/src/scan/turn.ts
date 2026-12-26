/**
 * The scan without a card, in one movement (owner, 22 Dec: first "just like them passport apps", then "one
 * scan rotating the palm from inside to outside"): palm to the camera, turn the hand around, done. A hand held
 * up is never quite straight to the camera, and every bit it is turned makes the palm look narrower. While
 * the back comes round it is seen turned and then straight, so the proportions can be read where it faces
 * the camera.
 *
 * Any order counts: whoever starts with the back of the hand is asked for one small turn, either way. A turn
 * to the other side as well adds next to nothing (42 rendered hands, `run.mjs rotations`: one in ten is off by
 * 4.3 points in what the page shows, 4.0 with both sides, 5.2 with a single look).
 */
import {
  config,
  freeDimensions,
  median,
  robustSigma,
  type Dims,
  widthsOf,
  type FingersSeen,
  type Landmark,
  type Measurements,
} from '@dartfit/engine';

export type Look = 'left' | 'straight' | 'right';

/**
 * Frames wanted of each look. Few of a side: someone who turns their hand around in a second shows it for a
 * quarter of that, and a slow phone takes eight pictures a second.
 */
const WANTED: Record<Look, number> = { straight: 15, left: 3, right: 3 };
/** Frames kept of a side: more than are asked for, so there is enough to go on when straight never comes. */
const KEPT = 10;
/** More frames than this and it is done, whatever is missing. */
const ENOUGH = 40;
/** Straight on, and one side. */
export const LOOKS_TOTAL = WANTED.straight + WANTED.left;

/** Straight on is a hand turned (`turnOf`) no further than this. */
const STRAIGHT_TO = 0.28;
/**
 * A side counts from this far past how the player holds a straight hand: the model's depth leans one way or
 * the other per hand, so measured from zero one side took 28° and the other 12°.
 */
const SIDE_FROM = 0.26;
/** From this many frames on, the middle one tells how the player holds a straight hand. */
const OWN_FROM = 6;
/** Further than this the far side of the palm can't be seen. */
const SIDE_TO = 1.2;

/**
 * How far a hand is turned about its own fingers, and which way: how much deeper the right side of the palm
 * lies than the left (fingers up), for its width. About 0.2 at 15° and 0.6 at 30°.
 */
export function turnOf(lm: Landmark[], w: number, h: number): number {
  const at = (i: number) => ({ x: lm[i]!.x * w, y: lm[i]!.y * h, z: lm[i]!.z * w });
  const [wrist, middle, index, little] = [at(0), at(9), at(5), at(17)];
  const up = { x: middle.x - wrist.x, y: middle.y - wrist.y };
  // To the right of the fingers, on a picture whose y runs down.
  const across = (little.x - index.x) * -up.y + (little.y - index.y) * up.x;
  const width = Math.hypot(little.x - index.x, little.y - index.y);
  return width > 0 ? (Math.sign(across) * (little.z - index.z)) / width : 0;
}

/** Where the fingers point in the picture (degrees, 0 is up, clockwise), and on which side of them the thumb is. */
export function pointing(lm: Landmark[], w: number, h: number): { fingers: number; thumbLeft: boolean } {
  const x = (lm[9]!.x - lm[0]!.x) * w;
  const y = (lm[9]!.y - lm[0]!.y) * h;
  const across = (lm[17]!.x - lm[5]!.x) * w * -y + (lm[17]!.y - lm[5]!.y) * h * x;
  return { fingers: (Math.atan2(x, -y) * 180) / Math.PI, thumbLeft: across > 0 };
}

const lookOf = (turn: number, own: number): Look | null => {
  if (Math.abs(turn) > SIDE_TO) return null;
  if (Math.abs(turn - own) < SIDE_FROM) return 'straight';
  return turn < own ? 'left' : 'right';
};

export class GuidedScan {
  private frames: Array<{ dims: Dims; turn: number; widths: FingersSeen }> = [];
  private count: Record<Look, number> = { left: 0, straight: 0, right: 0 };
  /** Looks we stopped asking for, because this hand doesn't get there. */
  private waived = new Set<Look>();

  /**
   * Takes a good frame; `widths` tells what it shows of how wide the fingers are, given how many pixels of the picture are a
   * millimetre of the reference hand. False when that brings the scan no further (then it is time to turn). */
  add(lm: Landmark[], w: number, h: number, widths?: (pxPerMm: number) => FingersSeen): boolean {
    const turn = turnOf(lm, w, h);
    const look = lookOf(turn, this.own);
    if (!look || this.count[look] >= (look === 'straight' ? WANTED.straight : KEPT)) return false;
    const before = this.progress;
    const d = freeDimensions(lm, w, h);
    const k = d.handLength > 0 ? config.reference.handLength.mu / d.handLength : 1;
    for (const key of Object.keys(d) as Array<keyof Dims>) d[key] *= k;
    this.frames.push({ dims: d, turn, widths: widths?.(1 / k) ?? {} });
    // Counted anew each time: a hand that comes in from the side shows only later what straight is for it.
    this.count = { left: 0, straight: 0, right: 0 };
    for (const f of this.frames) this.count[lookOf(f.turn, this.own) ?? 'straight']++;
    return this.progress > before;
  }

  /** How this player's straight hand reads, once enough of it is in. */
  private get own(): number {
    const near = this.frames.map((f) => f.turn).filter((t) => Math.abs(t) <= STRAIGHT_TO);
    return near.length < OWN_FROM ? 0 : median(near);
  }

  /** The side that was turned to, or was begun. */
  private get side(): 'left' | 'right' {
    return this.count.left > this.count.right ? 'left' : 'right';
  }

  /** What to ask for now: the hand straight on, then one side. Null: everything is in. */
  get ask(): Look | null {
    if (this.frames.length >= ENOUGH) return null;
    if (this.count.straight < WANTED.straight && !this.waived.has('straight')) return 'straight';
    return this.count[this.side] < WANTED[this.side] && !this.waived.has(this.side) ? this.side : null;
  }

  /** From 0 to 1, for the ring. */
  get progress(): number {
    const side = Math.min(this.count[this.side], WANTED[this.side]);
    return (Math.min(this.count.straight, WANTED.straight) + side) / LOOKS_TOTAL;
  }

  /** Someone doesn't get to this look: go on without. False when there is nothing to go on with. */
  waive(): boolean {
    const look = this.ask;
    if (!look) return true;
    if (this.frames.length < WANTED.left) return false;
    this.waived.add(look);
    return true;
  }

  get taken(): number {
    return this.frames.length;
  }

  /** The hand's proportions, on a hand of the reference length. `correct`: from the model's joints to a ruler. */
  result(correct: (d: Dims) => Dims): Measurements {
    const all = this.frames.map((f) => ({ ...f, dims: correct(f.dims) }));
    // A line through what each frame says against how far the hand was turned, read off at "straight on".
    // On 40 rendered scans that beat the straight look alone, and the average or middle of the looks.
    const turns = all.map((f) => f.turn);
    const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    const spread = turns.reduce((sum, t) => sum + (t - mean(turns)) ** 2, 0);
    // Reading beyond the frames there are would be guessing: then their middle counts.
    const seesStraight = Math.min(...turns) <= STRAIGHT_TO && Math.max(...turns) >= -STRAIGHT_TO;
    const turned = this.count.left + this.count.right >= 3 && spread > 0;
    const mid = (k: keyof Dims) => {
      const v = all.map((f) => f.dims[k]);
      if (!turned || !seesStraight) return Number(median(v).toFixed(1));
      const slope = turns.reduce((sum, t, n) => sum + (t - mean(turns)) * (v[n]! - mean(v)), 0) / spread;
      return Number((mean(v) - slope * mean(turns)).toFixed(1));
    };
    // A finger is about as deep as it is wide, so a turned hand shows them just as well.
    const fingerMm = widthsOf(all.map((f) => f.widths));
    return {
      ...(fingerMm ? { fingerMm } : {}),
      handLengthMm: config.reference.handLength.mu,
      palmWidthMm: mid('palmWidth'),
      indexLengthMm: mid('indexLength'),
      middleLengthMm: mid('middleLength'),
      thumbIndexSpanMm: mid('thumbIndexSpan'),
      spreadMm: Number(robustSigma(all.map((f) => f.dims.palmWidth)).toFixed(2)),
      samples: all.length,
      calibrated: false,
      unscaled: true,
    };
  }
}
