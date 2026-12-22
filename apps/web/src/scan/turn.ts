/**
 * The guided scan without a card (owner, 22 Dec: "once to the right, once to the left, once in the middle,
 * just like them passport apps"). A hand held up is never quite straight to the camera, and every bit it is
 * turned makes the palm look narrower. Turning it past the camera takes the guesswork out: the hand is
 * seen from both sides, and the proportions are read where it faces the camera.
 *
 * It doesn't matter which way someone turns first, or whether they started turned: every good frame counts
 * for the side it shows, and only what is still missing is asked for.
 */
import {
  config,
  freeDimensions,
  median,
  robustSigma,
  type Dims,
  type Landmark,
  type Measurements,
} from '@dartfit/engine';

export type Look = 'left' | 'straight' | 'right';

/** Frames wanted of each look; at 15 a second the whole scan takes a few seconds. */
const WANTED: Record<Look, number> = { straight: 12, left: 6, right: 6 };
export const LOOKS_TOTAL = WANTED.straight + WANTED.left + WANTED.right;

/** Straight on is a hand turned (`turnOf`) no further than this. */
const STRAIGHT_TO = 0.28;
/**
 * A side counts from this far past how the player holds a straight hand: the model's depth leans one way or
 * the other per hand, so measured from zero one side took 28° and the other 12°.
 */
const SIDE_FROM = 0.26;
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

export class GuidedScan {
  private frames: Array<{ dims: Dims; turn: number; look: Look }> = [];
  private count: Record<Look, number> = { left: 0, straight: 0, right: 0 };
  /** Looks we stopped asking for, because this hand doesn't get there. */
  private waived = new Set<Look>();

  /** Takes a good frame; false when it shows a look we have enough of (then it is time to turn). */
  add(lm: Landmark[], w: number, h: number): boolean {
    const turn = turnOf(lm, w, h);
    const look = this.lookOf(turn);
    if (!look || this.count[look] >= WANTED[look]) return false;
    this.count[look]++;
    const d = freeDimensions(lm, w, h);
    const k = d.handLength > 0 ? config.reference.handLength.mu / d.handLength : 1;
    for (const key of Object.keys(d) as Array<keyof Dims>) d[key] *= k;
    this.frames.push({ dims: d, turn, look });
    return true;
  }

  /** Which look a turned hand shows; from the player's own straight hand once that is in. */
  private lookOf(turn: number): Look | null {
    if (this.count.straight < WANTED.straight && Math.abs(turn) <= STRAIGHT_TO) return 'straight';
    const own = this.count.straight
      ? median(this.frames.filter((f) => f.look === 'straight').map((f) => f.turn))
      : 0;
    const far = turn - own;
    if (Math.abs(turn) > SIDE_TO) return null;
    if (Math.abs(far) < SIDE_FROM) return 'straight';
    return far < 0 ? 'left' : 'right';
  }

  private missing = (look: Look) => !this.waived.has(look) && this.count[look] < WANTED[look];

  /** What to ask for now: first straight, then a side, then the other one. Null: everything is in. */
  get ask(): Look | null {
    if (this.missing('straight')) return 'straight';
    // The side that was already begun, so nobody is sent back halfway.
    const sides = (['right', 'left'] as const).filter(this.missing);
    return sides.sort((a, b) => this.count[b] - this.count[a])[0] ?? null;
  }

  /** Which looks are in, for the drawing. */
  has(look: Look): boolean {
    return this.count[look] >= WANTED[look];
  }

  /** Someone doesn't get to this look: go on with the others. False when there is nothing to go on with. */
  waive(): boolean {
    const look = this.ask;
    if (!look) return true;
    if (this.frames.length < WANTED.left) return false;
    this.waived.add(look);
    // Can't turn one way: don't ask for the other either, unless it went by itself.
    if (look !== 'straight' && !this.count[look === 'left' ? 'right' : 'left'])
      this.waived.add(look === 'left' ? 'right' : 'left');
    return true;
  }

  get taken(): number {
    return this.frames.length;
  }

  /** The hand's proportions, on a hand of the reference length. `correct`: from the model's joints to a ruler. */
  result(correct: (d: Dims) => Dims): Measurements {
    const all = this.frames.map((f) => ({ ...f, dims: correct(f.dims) }));
    // A line through what each frame says against how far the hand was turned, read off at "straight on".
    // On 40 rendered scans that beat the middle look alone, and the average or middle of the three.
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
    return {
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
