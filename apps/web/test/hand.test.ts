import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { shapeProfile } from '@dartfit/engine';
import { CUT, cutAt, metalOf, radiusOf, type DartLook } from '../src/draw/barrel-look';
import { readHand, skinOf } from '../src/hand/mesh';
import { CHAINS, holdDart, len, sub, type Finger, type V3 } from '../src/hand/pose';
import { toneFrom } from '../src/scan/tone';
import { holdAt, realHand } from '../src/hand/size';

const bin = readFileSync(join(__dirname, '..', 'public', 'hand', 'hand.bin'));
const hand = readHand(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) as ArrayBuffer);
const size = (k: number, fingers = 1, palm = 1) => ({
  handLengthMm: 185 * k,
  palmWidthMm: 78 * k * palm,
  indexLengthMm: 78 * k * fingers,
  middleLengthMm: 85 * k * fingers,
});
const HANDS = [size(1), size(0.88), size(1.15), size(1, 1.12, 0.92), size(1, 0.88, 1.1)];

describe('the hand that holds the dart', () => {
  it('reads the model: 25 joints, a closed skin, the thumb on the left of the back', () => {
    expect(hand.joints).toHaveLength(25);
    expect(Math.max(...hand.corners)).toBeLessThan(hand.points.length / 3);
    expect(hand.joints[CHAINS.thumb[3]]![0]).toBeLessThan(hand.joints[CHAINS.little[0]]![0]);
  });

  it('touches the barrel with every finger that holds it, for any hand and any dart', () => {
    for (const s of HANDS)
      for (const fingers of [2, 3, 4] as const)
        for (const diameterMm of [5.8, 6.8, 8.8]) {
          const pose = holdDart(hand.joints, s, { diameterMm, fingers });
          const holding = Object.keys(pose.touch) as Finger[];
          expect(holding).toHaveLength(fingers);
          for (const f of holding) {
            const c = CHAINS[f];
            const [a, b] = [pose.moves[c[2]]!.to, pose.moves[c[3]]!.to];
            const pad = a.map((v, i) => v + (b[i]! - v) * 0.86) as V3;
            // From the bone to the axis: the barrel's radius and the flesh of a fingertip.
            const d = Math.hypot(pad[1] - pose.grip[1], pad[2] - pose.grip[2]) - diameterMm / 2;
            expect(d, `${f} ${fingers} ${diameterMm} ${s.handLengthMm}`).toBeGreaterThan(4);
            expect(d, `${f} ${fingers} ${diameterMm} ${s.handLengthMm}`).toBeLessThan(11.5);
          }
        }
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

  it('takes the size of a hand scanned without a card from the height', () => {
    const m = { ...size(1), thumbIndexSpanMm: 120, spreadMm: 1, samples: 18, calibrated: false };
    expect(realHand(m, { heightCm: 200 } as never)).toEqual(m);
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
