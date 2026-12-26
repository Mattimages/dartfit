import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { playerHold, shapeProfile } from '@dartfit/engine';
import { CUT, cutAt, metalOf, radiusOf, type DartLook } from '../src/draw/barrel-look';
import { grasp, readHand, skinOf } from '../src/hand/mesh';
import {
  add,
  CHAINS,
  dot,
  holdDart,
  len,
  mul,
  sub,
  unit,
  type Finger,
  type Pose,
  type V3,
} from '../src/hand/pose';
import { toneFrom } from '../src/scan/tone';
import { holdOf } from '../src/hand/hold';
import { holdAt } from '../src/hand/place';
import { realHand } from '../src/hand/size';

const bin = readFileSync(join(__dirname, '..', 'public', 'hand', 'hand.bin'));
const hand = readHand(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) as ArrayBuffer);
const size = (k: number, fingers = 1, palm = 1, thick = 1) => ({
  handLengthMm: 185 * k,
  palmWidthMm: 78 * k * palm,
  indexLengthMm: 78 * k * fingers,
  middleLengthMm: 85 * k * fingers,
  indexWidthMm: 18.45 * k * palm * thick,
});
const HANDS = [
  size(1),
  size(0.88),
  size(1.15),
  size(1, 1.12, 0.92),
  size(1, 0.88, 1.1),
  size(1, 1, 1, 0.82),
  size(1, 1, 1, 1.2),
];

describe('the hand that holds the dart', () => {
  it('reads the model: 25 joints, a closed skin, the thumb on the left of the back', () => {
    expect(hand.joints).toHaveLength(25);
    expect(Math.max(...hand.corners)).toBeLessThan(hand.points.length / 3);
    expect(hand.joints[CHAINS.thumb[3]]![0]).toBeLessThan(hand.joints[CHAINS.little[0]]![0]);
  });

  /** What the skin of each finger does to the barrel: how deep it is pressed in, where, and which way it pushes. */
  const presses = (pose: Pose) => {
    const { position: at, place } = skinOf(hand, pose, 2, false);
    const J = hand.joints;
    return (Object.keys(CHAINS) as Finger[]).map((f) => {
      const [, , a, b] = CHAINS[f];
      const along = unit(sub(J[b]!, J[a]!));
      let deep = -Infinity;
      let force = 0;
      let spot = 0;
      let way: V3 = [0, 0, 0];
      for (let i = 0; i < at.length; i += 3) {
        const q = sub([place[i]!, place[i + 1]!, place[i + 2]!], J[a]!);
        const t = dot(q, along);
        if (t < -10 || t > 30 || len(sub(q, mul(along, t))) > 14) continue;
        const g = sub([at[i]!, at[i + 1]!, at[i + 2]!], pose.grip);
        const x = dot(g, pose.axis);
        const out = sub(g, mul(pose.axis, x));
        const d = pose.radiusMm - len(out);
        deep = Math.max(deep, d);
        if (d <= 0) continue;
        // Skin pushes back harder the further it is pressed in, straight at the barrel's surface.
        force += d;
        spot += d * x;
        way = add(way, mul(unit(out), -d));
      }
      return { f, deep, force, spot: spot / force, way };
    });
  };

  it('holds the dart so that it can’t roll or slip out, for any hand, any barrel and any number of fingers', () => {
    for (const s of HANDS)
      for (const fingers of [2, 3, 4] as const)
        for (const [diameterMm, fold] of [5.8, 7, 8.8].flatMap((d) => [[d, 0] as const, [d, 1] as const])) {
          const what = `${fingers} fingers, ${diameterMm} mm, hand of ${s.handLengthMm}, ${fold ? 'folded' : 'open'}`;
          const all = presses(grasp(hand, s, { diameterMm, fingers, fold }));
          const hold = all.filter((p) => p.deep > 0);
          // Only the fingers that hold it touch it, and each really does.
          expect(
            hold.map((p) => p.f),
            what,
          ).toEqual((['thumb', 'index', 'middle', 'ring'] as const).slice(0, fingers));
          for (const p of hold) {
            expect(p.deep, `${what}: ${p.f}`).toBeGreaterThan(0.7);
            expect(p.deep, `${what}: ${p.f}`).toBeLessThan(1.1);
          }
          for (const p of all.filter((x) => !hold.includes(x)))
            expect(p.deep, `${what}: ${p.f}`).toBeLessThan(-2);
          // The thumb pushes straight across from the fingers. What is left has to come from friction: dry skin
          // on metal gives about 0.5, and this asks for less than a tenth of that.
          const thumb = hold[0]!;
          const rest = hold.slice(1);
          const together = unit(rest.reduce<V3>((t, p) => add(t, unit(p.way)), [0, 0, 0]));
          const off = Math.acos(-dot(unit(thumb.way), together));
          expect(Math.tan(off / 2), what).toBeLessThan(0.05);
          for (const p of rest) expect(dot(unit(p.way), together), `${what}: ${p.f}`).toBeGreaterThan(0.99);
          // And in the middle of them, so the point neither tips up nor down.
          const middle = rest.reduce((t, p) => t + p.spot, 0) / rest.length;
          expect(Math.abs(thumb.spot - middle), what).toBeLessThan(1);
        }
  });

  it('bends no joint further than a hand can', () => {
    for (const s of HANDS)
      for (const [fingers, fold] of ([2, 3, 4] as const).flatMap((n) => [[n, 0] as const, [n, 1] as const])) {
        const { moves } = grasp(hand, s, { diameterMm: 7, fingers, fold });
        for (const f of Object.keys(CHAINS) as Finger[]) {
          const [a, b, c, d] = CHAINS[f].map((j) => moves[j]!.to) as [V3, V3, V3, V3];
          const bend = (p: V3, q: V3, r: V3) =>
            Math.acos(dot(unit(sub(q, p)), unit(sub(r, q)))) * (180 / Math.PI);
          expect(bend(a, b, c), f).toBeLessThan(100);
          expect(bend(b, c, d), f).toBeLessThan(55);
        }
      }
  });

  it('folds the dart into the hand the way people throw, with the flight clear of it', () => {
    for (const s of HANDS)
      for (const fingers of [2, 3, 4] as const) {
        const [open, folded] = [0, 1].map((fold) => grasp(hand, s, { diameterMm: 7, fingers, fold }));
        // Closer to the palm: that is on the −z side.
        expect(folded!.grip[2] - open!.grip[2]).toBeGreaterThan(8);
        const { position: at } = skinOf(hand, folded!);
        for (let i = 0; i < at.length; i += 3) {
          const g = sub([at[i]!, at[i + 1]!, at[i + 2]!], folded!.grip);
          const x = dot(g, folded!.axis);
          if (x > -98 && x < -58) expect(len(sub(g, mul(folded!.axis, x)))).toBeGreaterThan(17.5);
        }
      }
  });

  it('puts the fingers where the engine counts on them', () => {
    for (const s of HANDS)
      for (const fingers of [2, 3, 4] as const) {
        const { touch } = grasp(hand, s, { diameterMm: 7, fingers, fold: 1 });
        const engine = playerHold({ palmWidthMm: (78 * s.indexWidthMm) / 18.45 }, fingers, 'middle', 38).at;
        const mine = (['index', 'middle', 'ring'] as const).slice(0, fingers - 1).map((f) => -touch[f]!);
        const thumb = -touch.thumb!;
        mine.forEach((x, i) => expect(Math.abs(x - thumb - engine[i]!), `${fingers} ${i}`).toBeLessThan(1.5));
      }
  });

  it('lets the pads give way: no skin inside the metal', () => {
    const pose = grasp(hand, size(1), { diameterMm: 7, fingers: 3 });
    const { position: at } = skinOf(hand, pose);
    let least = Infinity;
    for (let i = 0; i < at.length; i += 3) {
      const g = sub([at[i]!, at[i + 1]!, at[i + 2]!], pose.grip);
      const x = dot(g, pose.axis);
      if (Math.abs(x) < 25) least = Math.min(least, len(sub(g, mul(pose.axis, x))));
    }
    expect(least).toBeGreaterThan(3.49);
    expect(least).toBeLessThan(3.6);
  });

  it('keeps the player’s own proportions: the bones are as long as the scan says', () => {
    const bone = (s: ReturnType<typeof size>, i: 0 | 1) => {
      const p = holdDart(hand.joints, s, { diameterMm: 6.8, fingers: 3 });
      return len(sub(p.moves[CHAINS.middle[i + 1]!]!.to, p.moves[CHAINS.middle[i]!]!.to));
    };
    expect(bone(size(1, 1.1), 0) / bone(size(1), 0)).toBeCloseTo(1.1, 2);
    expect(bone(size(1.1), 1) / bone(size(1), 1)).toBeCloseTo(1.1, 2);
  });

  it('makes a smooth skin without holes or numbers that aren’t', () => {
    const skin = skinOf(hand, holdDart(hand.joints, size(1), { diameterMm: 7, fingers: 3 }), 1);
    expect(skin.corners.length).toBe(hand.corners.length * 4);
    expect(skin.position.every(Number.isFinite)).toBe(true);
    expect(skin.normal.every(Number.isFinite)).toBe(true);
  });

  it('puts the fingers on the barrel where the player holds it, never past its ends', () => {
    const fit = (a: number, b: number) => ({ barrel: { gripZone: [a, b], lengthMm: 50 } }) as never;
    const touch = [-15, 0, 15];
    expect(holdAt(fit(20, 30), { lengthMm: 50 }, touch)).toBe(25);
    expect(holdAt(fit(0, 10), { lengthMm: 50 }, touch)).toBe(19);
    expect(holdAt(fit(40, 50), { lengthMm: 50 }, touch)).toBe(31);
  });

  it('works out both grips of a real dart from plain data, as the film’s worker does', () => {
    const profile = shapeProfile('torpedo', 'front');
    const dart: DartLook = {
      lengthMm: 48,
      diameterMm: 7.2,
      profile,
      grip: 3,
      metal: metalOf({ tungstenPct: 90, model: 'X' } as never),
      soft: false,
      tone: 0,
    };
    const what = {
      size: size(1),
      fingers: 3 as const,
      barrel: { gripZone: [12, 36] as [number, number], lengthMm: 48 },
      dart,
    };
    const [folded, open] = [1, 0].map((fold) => holdOf(hand, structuredClone(what), fold));
    for (const x of [folded!, open!]) {
      expect(Object.keys(x.pose.touch).sort()).toEqual(['index', 'middle', 'thumb']);
      expect(x.holdAtMm).toBeGreaterThan(12);
      expect(x.holdAtMm).toBeLessThan(36);
    }
    // One hand in two poses: point for point the same skin, so the film can move from one to the other.
    expect(folded!.skin.position.length).toBe(open!.skin.position.length);
  });

  it('takes the size of a hand scanned without a card from the height', () => {
    const { indexWidthMm: _, ...sizes } = size(1);
    const m = { ...sizes, thumbIndexSpanMm: 120, spreadMm: 1, samples: 18, calibrated: false };
    expect(realHand(m, { heightCm: 200 } as never)).toEqual({ ...sizes, indexWidthMm: 18.4 });
    const tall = realHand({ ...m, unscaled: true }, { heightCm: 200 } as never);
    const short = realHand({ ...m, unscaled: true }, { heightCm: 160 } as never);
    expect(tall.handLengthMm).toBeGreaterThan(short.handLengthMm * 1.2);
    expect(tall.middleLengthMm / tall.handLengthMm).toBeCloseTo(85 / 185, 5);
  });

  it('believes a skin colour only when it can be one', () => {
    const many = (c: [number, number, number]) => Array.from({ length: 7 }, () => c);
    expect(toneFrom(many([214, 170, 140]))).toMatch(/^#[0-9a-f]{6}$/);
    expect(toneFrom(many([92, 60, 44]))).toMatch(/^#[0-9a-f]{6}$/);
    expect(toneFrom(many([60, 90, 200]))).toBeNull();
    expect(toneFrom(many([250, 250, 250]))).toBeNull();
    expect(toneFrom([[200, 150, 120]])).toBeNull();
  });
});

describe('what the photos say (scripts/photo-shapes)', () => {
  const data = join(__dirname, '..', '..', '..', 'packages', 'catalogue', 'data');
  const outlines = JSON.parse(readFileSync(join(data, 'outlines.json'), 'utf8')) as Record<
    string,
    { o: string }
  >;
  const photos = readFileSync(join(data, 'photos.csv'), 'utf8').trim().split('\n').slice(1);
  it('has the outline of every dart with a photo; run measure.py again when photos.csv changes', () => {
    expect(Object.keys(outlines).sort()).toEqual(photos.map((l) => l.split(',')[0]).sort());
    for (const [id, { o }] of Object.entries(outlines)) {
      expect(o, id).toMatch(/^[A-Za-z0-9+/]{40}$/);
      expect(o, id).toContain('/');
    }
  });
  it('has two rows of colours per dart, in the same order', () => {
    const png = readFileSync(join(__dirname, '..', 'public', 'darts', 'paint.png'));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([192, 2 * Object.keys(outlines).length]);
  });
});

describe('the drawn dart', () => {
  const look = (grip: number): DartLook => ({
    lengthMm: 50,
    diameterMm: 7,
    profile: shapeProfile('straight', 'centre'),
    grip,
    metal: 'silver',
    soft: false,
    tone: 0,
  });
  it('is as thick as the real one, and only cut where the fingers go', () => {
    for (const g of [1, 2, 3, 4, 5]) {
      const d = look(g);
      const all = Array.from({ length: 500 }, (_, i) => radiusOf(i / 10, d));
      expect(Math.max(...all)).toBeCloseTo(3.5, 1);
      expect(cutAt(CUT[0] * 50 - 0.1, d)).toBe(0);
      expect(cutAt(CUT[1] * 50 + 0.1, d)).toBe(0);
    }
  });
  it('gets rougher with the grip', () => {
    const share = (g: number) =>
      Array.from({ length: 720 }, (_, i) => cutAt(7 + i / 20, look(g))).reduce((a, b) => a + b, 0);
    expect(share(1)).toBeLessThan(share(2));
    expect(share(2)).toBeLessThan(share(3));
    expect(share(3)).toBeLessThan(share(5));
  });
  it('is made of what the dart is made of', () => {
    expect(metalOf({ model: 'Luke Littler Brass', tungstenPct: 0 })).toBe('brass');
    expect(metalOf({ model: 'NX90 Black', tungstenPct: 90 })).toBe('black');
    expect(metalOf({ model: 'Buzz 01', tungstenPct: 90 })).toBe('silver');
  });
});
