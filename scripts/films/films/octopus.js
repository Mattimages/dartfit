/** Eight arms, eight darts, one throw. */
import {
  C,
  THREE,
  at,
  aim,
  ball,
  blink,
  board,
  clay,
  curve,
  dart,
  dice,
  ease,
  eyes,
  fly,
  group,
  lathe,
  lerp,
  light,
  limb,
  look,
  part,
  redo,
  shiver,
  sky,
  track,
  tube,
} from '../kit.js';
import { scatter } from '../props.js';

const SKIN = 0xf07b3f;
/** Four arms on either side, none in front of his face. */
const spread = (i, most) => (i < 4 ? -1 : 1) * lerp(0.62, most, (i < 4 ? 3 - i : i - 4) / 3);
function octo() {
  const g = new THREE.Group();
  const skin = clay(SKIN, { roughness: 0.5 }),
    spot = clay(0xffa766, { roughness: 0.5 });
  const head = ball(4, skin, 0, 12, 0, 56);
  head.scale.set(1, 1.18, 0.95);
  const jowl = ball(3.5, skin, 0, 8.6, 0.3, 48);
  jowl.scale.set(1.05, 0.75, 1);
  g.add(head, jowl);
  for (const [x, y, z, r] of [
    [-1.9, 15, 2.5, 0.65],
    [0.6, 16, 1.7, 0.45],
    [2.4, 14.6, 2.2, 0.5],
    [-3, 13, 2, 0.4],
  ]) {
    const s = ball(r, spot, x, y, z, 16);
    s.scale.z = 0.4;
    g.add(s);
  }
  const e = eyes({ r: 1.1, gap: 1.35 });
  e.position.set(0, 10.6, 3.1);
  const m = tube(0.62, 0.5, 0.7, clay(0xd85f27), 0, 8.4, 3.85, 24);
  m.rotation.x = Math.PI / 2;
  const inside = tube(0.4, 0.4, 0.72, clay(0x5a1f14), 0, 8.4, 3.87, 20);
  inside.rotation.x = Math.PI / 2;
  g.add(e, m, inside);
  const holders = Array.from({ length: 8 }, () => {
    const h = new THREE.Group();
    g.add(h);
    return h;
  });
  const cup = clay(0xffd2b0);
  Object.assign(g.userData, {
    eyes: e.userData,
    face: e,
    head,
    mouth: group(m, inside),
    /** Where the end of arm i is, and how it bows out on the way there. */
    arm(i, tip, bow = 1, sway = 0) {
      const a = spread(i, 1.45);
      const from = [Math.sin(a) * 2.7, 7.2 - Math.abs(a) * 0.2, Math.cos(a) * 1.5];
      const m1 = [from[0] * 1.6 + Math.sin(a) * bow, 4.6 + Math.sin(sway + i) * 0.4, from[2] + 1.6];
      const m2 = [
        (m1[0] + tip[0]) / 2 + Math.sin(a) * bow * 1.6,
        (m1[1] + tip[1]) / 2 - 0.7 + Math.sin(sway * 1.3 + i * 2) * 0.35,
        (m1[2] + tip[2]) / 2 + 0.5,
      ];
      redo(holders[i], () => {
        const l = limb([from, m1, m2, tip], 1.05, 0.34, skin, 46);
        for (let k = 0; k < 8; k++) {
          const p = l.userData.curve.getPointAt(0.3 + k * 0.085);
          const r = 0.3 - k * 0.022;
          l.add(ball(r, cup, p.x, p.y - 0.1, p.z + lerp(0.68, 0.28, k / 8), 10));
        }
        return l;
      });
    },
  });
  return g;
}

function sea(s) {
  sky(s, '#2aa0b8', '#0b4a6b');
  s.fog = new THREE.Fog(0x14708c, 40, 110);
  const sand = ball(200, clay(0xe6c98f), 0, -200, 0, 90);
  s.add(sand);
  const coral = (q) => {
    const c = clay([0xff6f86, 0xffb347, 0x9b6bd6, 0x46c2a8][Math.floor(q() * 4)]);
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++)
      g.add(
        limb(
          [
            [0, 0, 0],
            [(q() - 0.5) * 2, 2 + q() * 2, (q() - 0.5) * 2],
            [(q() - 0.5) * 5, 4 + q() * 4, (q() - 0.5) * 3],
          ],
          0.6,
          0.35,
          c,
          12,
        ),
      );
    return g;
  };
  s.add(scatter(14, coral, (q, i) => [(i % 2 ? 1 : -1) * (9 + q() * 14), -0.6, -6 - q() * 26], 5));
  const q = dice(12);
  const bubbles = Array.from({ length: 46 }, () => {
    const b = ball(
      0.15 + q() * 0.45,
      clay(0xdff6ff, { transparent: true, opacity: 0.45, roughness: 0.05 }),
      0,
      0,
      0,
      14,
    );
    b.castShadow = false;
    s.add(b);
    return { b, x: (q() - 0.5) * 30, y: q() * 40, z: (q() - 0.6) * 22, v: 3 + q() * 4, w: q() * 7 };
  });
  return (t) =>
    bubbles.forEach((o) =>
      o.b.position.set(o.x + Math.sin(t * 2 + o.w) * 0.5, ((o.y + t * o.v) % 42) - 2, o.z),
    );
}
const fish = (color) => {
  const g = new THREE.Group();
  const b = ball(1.5, clay(color), 0, 0, 0, 28);
  b.scale.set(0.62, 0.95, 1.2);
  const tail = lathe(
    [
      [0, 0],
      [0.9, 1.5],
      [0, 1.2],
    ],
    clay(color),
    4,
  );
  tail.rotation.x = -Math.PI / 2;
  tail.scale.set(0.3, 1, 1);
  tail.position.z = -1.2;
  const e = eyes({ r: 0.42, gap: 0.62 });
  e.position.set(0, 0.35, 1.2);
  const lips = tube(0.32, 0.32, 0.3, clay(0xffc0a8), 0, -0.4, 1.7, 16);
  lips.rotation.x = Math.PI / 2;
  g.add(b, tail, e, lips);
  g.userData.eyes = e.userData;
  return g;
};
const HUES = [C.red, C.brass, 0x4fb286, 0x5aa9e6, 0x9b6bd6, C.white, 0xff7ab0, 0x1b1c20];
const AT = [
  [0, 0.02],
  [0.075, 0],
  [-0.075, 0],
  [0.03, 0.05],
  [-0.04, 0.05],
  [0.045, -0.055],
  [-0.05, -0.05],
  [0.0, -0.04],
];

export default {
  seconds: 14.4,
  music: { name: 'pub' },
  words: [
    {
      at: 0.15,
      to: 2.6,
      nl: 'Octo heeft acht armen, dus ook acht darts.',
      en: 'Octo has eight arms, so he gets eight darts.',
      de: 'Octo hat acht Arme, also auch acht Darts.',
    },
    {
      at: 4.5,
      to: 6.6,
      nl: 'Vierhonderdtachtig in één beurt.',
      en: 'That’s 480 in a single visit.',
      de: 'Vierhundertachtzig in einer Aufnahme.',
    },
    {
      at: 7.0,
      to: 9.5,
      nl: 'Zijn tegenstander vindt er niet zoveel aan.',
      en: 'His opponent has had better evenings.',
      de: 'Sein Gegner hatte schon schönere Abende.',
    },
    {
      at: 10.1,
      end: true,
      nl: 'Jij hebt maar één goede hand nodig. Wij zoeken er de darts bij.',
      en: 'You only need one good hand. We’ll find the darts for it.',
      de: 'Du brauchst nur eine gute Hand. Wir finden die Darts dazu.',
    },
  ],
  cues: [
    { t: 0.2, name: 'bubble' },
    { t: 1.4, name: 'bubble' },
    { t: 2.55, name: 'whoosh' },
    ...AT.map((_, i) => ({ t: 3.35 + i * 0.12, name: 'thunk' })),
    { t: 4.55, name: 'tada' },
    { t: 5.2, name: 'bubble' },
    { t: 7.9, name: 'hmm' },
    { t: 9.0, name: 'bubble' },
    { t: 10.2, name: 'cheer' },
    { t: 11.5, name: 'bubble' },
  ],
  scenes: [
    {
      from: 0,
      make(s, cam) {
        const water = sea(s);
        light(s, {
          from: [10, 34, 26],
          at: [0, 8, 0],
          size: 22,
          key: 2.8,
          color: 0xe8fbff,
          sky: 0xa8ecff,
          ground: 0xb09a6a,
          rimColor: 0x8ff0ff,
        });
        const o = octo();
        s.add(o);
        const darts = HUES.map((c) => {
          const d = dart({ flight: c, fat: 1.5 });
          d.scale.setScalar(1.7);
          s.add(d);
          return d;
        });
        return (t) => {
          water(t);
          const bob = Math.sin(t * 2.2) * 0.3;
          o.position.y = bob;
          const wind = track(t, [
            [0, 0],
            [1.7, 0],
            [2.4, 1],
            [2.55, 1],
            [2.72, -0.8],
            [3.2, -0.6],
          ]);
          for (let i = 0; i < 8; i++) {
            const a = spread(i, 1.6);
            const R = 7.6 + (i % 2) * 1.1;
            const tip = [
              Math.sin(a) * R * 0.92 + Math.sin(t * 3 + i * 1.7) * 0.3,
              9.4 + Math.cos(a) * R * 0.95 + Math.cos(t * 2.6 + i) * 0.35 + wind * 0.9 - 2.6,
              5.4 - wind * 4.2 + (i % 2) * 0.8,
            ];
            o.userData.arm(i, tip, 1.4, t * 2);
            const d = darts[i];
            const go = part(t, 2.6 + i * 0.02, 3.0 + i * 0.02);
            const from = new THREE.Vector3(tip[0], tip[1] + bob + 0.25, tip[2] + 2.4);
            const to = new THREE.Vector3(tip[0] * 0.3, 14, 60);
            if (go > 0) aim(d, from.clone().lerp(to, go), to);
            else
              aim(
                d,
                from.clone().add(new THREE.Vector3(Math.sin(a) * 0.6, 1.1, 0)),
                new THREE.Vector3(tip[0] * 1.5, 30, 14 + wind * 30),
              );
            d.visible = go < 1;
          }
          const u = o.userData;
          u.eyes.look(Math.sin(t * 1.9) * 0.7 * (1 - part(t, 1.6, 1.9)), 0);
          u.eyes.open(t > 1.9 && t < 2.6 ? 0.55 : blink(t, 1.9, 0.7));
          u.head.scale.set(1 + 0.06 * wind, 1.18 - 0.08 * wind, 0.95);
          look(cam, [Math.sin(t * 0.6) * 2.5, 9, lerp(43, 39, ease(part(t, 0, 2.5)))], [0, 11.4, 0], 40);
        };
      },
    },
    {
      from: 3.2,
      make(s, cam) {
        const water = sea(s);
        light(s, {
          from: [12, 34, 30],
          at: [0, 10, 0],
          size: 20,
          key: 2.8,
          color: 0xe8fbff,
          sky: 0xa8ecff,
          ground: 0xb09a6a,
        });
        const rock = ball(9, clay(0x7a8791), 0, 6.5, -8.6, 40);
        rock.scale.set(1, 1.35, 0.7);
        const b = board();
        b.scale.setScalar(2.1);
        b.position.set(0, 11.5, 0.4);
        const ring = tube(5.8, 5.8, 0.7, clay(0x8a5532), 0, 11.5, -0.9, 60);
        ring.rotation.x = Math.PI / 2;
        s.add(rock, b, ring);
        const [tx, ty] = at('T20');
        const goals = AT.map(
          ([x, y]) => new THREE.Vector3((tx + x * 3.2) * 2.1, 11.5 + (ty + y * 1.1) * 2.1, 0.42),
        );
        const darts = HUES.map((c) => {
          const d = dart({ flight: c, fat: 1.35 });
          d.scale.setScalar(1.75);
          s.add(d);
          return d;
        });
        return (t) => {
          water(t + 3);
          darts.forEach((d, i) => {
            const hit = 0.15 + i * 0.12;
            const go = part(t, hit - 0.22, hit);
            const g = goals[i];
            const side = (i - 3.5) * 0.5;
            fly(
              d,
              curve([g.x + side * 3, g.y - 1, 34], [g.x + side, g.y + 1.2, 14], [g.x, g.y, g.z]),
              go,
              t * 16 * (go < 1) + i,
            );
            d.visible = go > 0;
            if (go >= 1) d.rotation.x += shiver(t, hit, 0.12, 60, 8);
          });
          b.rotation.z = darts.reduce((a, _, i) => a + shiver(t, 0.15 + i * 0.12, 0.012, 50, 9), 0);
          const k = ease(part(t, 0, 3.4));
          look(cam, [lerp(-7, -4, k), lerp(9, 10, k), lerp(25, 31, k)], [0, lerp(14.2, 14.4, k), 0], 38);
        };
      },
    },
    {
      from: 6.8,
      make(s, cam) {
        const water = sea(s);
        light(s, {
          from: [10, 34, 26],
          at: [0, 6, 0],
          size: 18,
          key: 2.8,
          color: 0xe8fbff,
          sky: 0xa8ecff,
          ground: 0xb09a6a,
        });
        const f = fish(0xffcf3f);
        f.scale.setScalar(2.5);
        s.add(f);
        const d = dart({ flight: C.brass, fat: 1.6 });
        s.add(d);
        return (t) => {
          water(t + 6);
          f.position.set(0, 7.6 + Math.sin(t * 1.8) * 0.35, 0);
          f.rotation.set(
            0.04,
            track(t, [
              [0, 0.7],
              [0.8, 0.7],
              [1.2, 0],
              [4, 0],
            ]),
            Math.sin(t * 1.8) * 0.03,
          );
          f.userData.eyes.look(
            track(t, [
              [0, 1],
              [0.8, 1],
              [1.2, 0],
              [4, 0],
            ]),
            track(t, [
              [0, 0.3],
              [1.0, 0.3],
              [1.3, 0],
            ]),
          );
          f.userData.eyes.open(
            track(
              t,
              [
                [0, 1.1],
                [1.2, 1.1],
                [1.5, 0.5],
                [2.1, 0.5],
                [2.2, 0.06],
                [2.32, 0.5],
                [4, 0.5],
              ],
              (k) => k,
            ),
          );
          // His own dart sinks slowly out of his mouth's reach.
          const k = part(t, 0.4, 2.9);
          d.position.set(-1.6 - k * 2.2 + Math.sin(t * 3) * 0.3, 5.2 - k * 4.8, 7.5);
          d.rotation.set(0.3 + k * 1.1, 0.6 + k, 0);
          d.scale.setScalar(1.9);
          look(cam, [0, 7.4, 30], [0, 8.8, 0], 38);
        };
      },
    },
    {
      from: 9.9,
      make(s, cam) {
        const water = sea(s);
        light(s, {
          from: [10, 34, 26],
          at: [0, 8, 0],
          size: 22,
          key: 2.8,
          color: 0xe8fbff,
          sky: 0xa8ecff,
          ground: 0xb09a6a,
          rimColor: 0x8ff0ff,
        });
        const o = octo();
        s.add(o);
        const f = fish(0xffcf3f);
        f.scale.setScalar(1.25);
        s.add(f);
        return (t) => {
          water(t + 9);
          const hop = Math.abs(Math.sin(t * 4.4));
          o.position.y = hop * 0.9;
          for (let i = 0; i < 8; i++) {
            const a = spread(i, 1.75);
            const up = i > 0 && i < 7;
            const R = 7.2 + (i % 2) * 1.4;
            const w = Math.sin(t * 8.8 + i * 1.3) * 1.1;
            o.userData.arm(
              i,
              up ? [Math.sin(a) * R + w, 9.6 + Math.cos(a) * R * 0.5 + hop, 4] : [Math.sign(a) * 8, 1, 3],
              1.6,
              t * 3,
            );
          }
          o.userData.eyes.open(blink(t, 2.1, 1.4));
          o.userData.eyes.look(Math.sin(t * 2) * 0.3, 0);
          o.rotation.z = Math.sin(t * 4.4) * 0.05;
          f.position.set(6.6, 5.4 + Math.sin(t * 2) * 0.3, 8);
          f.rotation.y = -0.7;
          f.userData.eyes.open(0.45);
          f.userData.eyes.look(-0.6, 0.4);
          look(cam, [0, 9, 46], [0, 13.4, 0], 42);
        };
      },
    },
  ],
};
