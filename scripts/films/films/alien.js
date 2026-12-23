/** They come in peace, and for darts. */
import {
  C,
  THREE,
  ball,
  blink,
  board,
  box,
  brick,
  clay,
  curve,
  dart,
  ease,
  fly,
  glow,
  group,
  lathe,
  lerp,
  light,
  limb,
  look,
  metal,
  out,
  part,
  pill,
  redo,
  shiver,
  sky,
  stars,
  track,
  tube,
} from '../kit.js';
import { cow, halo, house, scatter, tree } from '../props.js';

const GREEN = 0x7fdc6a;
function alien() {
  const g = new THREE.Group();
  const skin = clay(GREEN, { roughness: 0.42 }),
    suit = clay(0xc9d3e0, { metalness: 0.55, roughness: 0.32 });
  const head = ball(3.3, skin, 0, 10.6, 0, 52);
  head.scale.set(1.12, 0.94, 0.95);
  const chin = ball(1.9, skin, 0, 8.5, 0.5, 32);
  const b = lathe(
    [
      [0, 1.3],
      [2.1, 1.5],
      [2.3, 3],
      [1.5, 6],
      [0.9, 7.6],
      [0, 7.7],
    ],
    suit,
    40,
  );
  g.add(head, chin, b, tube(1.15, 1.15, 0.4, clay(C.brass), 0, 7.2, 0, 32));
  for (const s of [-1, 1])
    g.add(pill(0.6, 0.7, suit, s * 1.05, 1.1, 0), ball(0.85, clay(0x3a4a66), s * 1.05, 0.5, 0.3, 18));
  const e = new THREE.Group();
  const pupils = [];
  // One in the middle, one on either side: three eyes, three fingers.
  for (const [x, y, r] of [
    [-1.65, 10.7, 0.92],
    [0, 11.6, 1.08],
    [1.65, 10.7, 0.92],
  ]) {
    const w = ball(r, clay(0xffffff, { roughness: 0.2 }), x, y, 2.6 - Math.abs(x) * 0.28, 30);
    const p = group(
      ball(r * 0.5, clay(0x15161a, { roughness: 0.2 }), 0, 0, r * 0.62, 20),
      ball(r * 0.14, glow(0xffffff, 0.9), r * 0.15, r * 0.2, r * 1.05, 10),
    );
    w.add(p);
    pupils.push(p);
    e.add(w);
  }
  g.add(e);
  const m = new THREE.Group();
  m.position.set(0, 8.95, 2.75);
  g.add(m);
  const say = (mood) =>
    redo(m, () =>
      limb(
        [
          [-1, 0.42 * mood, -0.12],
          [-0.5, 0.05 * mood, 0.1],
          [0.5, 0.05 * mood, 0.1],
          [1, 0.42 * mood, -0.12],
        ],
        0.12,
        0.12,
        clay(0x2f5a2a),
        16,
      ),
    );
  say(1);
  const bulbs = [-1, 1].map((s) => {
    const q = ball(0.42, glow(0xffe066, 1.5), s * 2.1, 15.2, 0, 16);
    g.add(
      limb(
        [
          [s * 1.2, 13.2, 0],
          [s * 1.5, 14.3, 0],
          [s * 2.1, 15.2, 0],
        ],
        0.14,
        0.1,
        skin,
        10,
      ),
      q,
    );
    return q;
  });
  const arms = [-1, 1].map((s) => {
    const h = new THREE.Group();
    g.add(h);
    /** The hand at (x, y, z), its three fingers `wide` apart, pointing up. */
    return (x, y, z, wide = 1, size = 1) =>
      redo(h, () => {
        const a = limb(
          [
            [s * 1.6, 6.2, 0.2],
            [(s * 2 + x) / 2 + s * 0.8, (5.6 + y) / 2 - 0.9, z / 2 + 0.4],
            [x, y, z],
          ],
          0.5,
          0.42,
          skin,
          24,
        );
        const palm = ball(0.8 * size, skin, x, y + 0.5 * size, z, 22);
        palm.scale.z = 0.62;
        const f = [-1, 0, 1].flatMap((i) => {
          const c = i * 0.62 * wide;
          const tip = [x + Math.sin(c) * 2.3 * size, y + (0.5 + Math.cos(c) * 2.3) * size, z];
          return [
            limb(
              [
                [x + Math.sin(c) * 0.5 * size, y + (0.5 + Math.cos(c) * 0.5) * size, z],
                [x + Math.sin(c) * 1.4 * size, y + (0.5 + Math.cos(c) * 1.45) * size, z + 0.05],
                tip,
              ],
              0.34 * size,
              0.27 * size,
              skin,
              12,
            ),
            ball(0.42 * size, clay(0xa9f08f), ...tip, 16),
          ];
        });
        return group(a, palm, ...f);
      });
  });
  Object.assign(g.userData, {
    say,
    arms,
    bulbs,
    look: (x, y) => pupils.forEach((p) => p.rotation.set(-y * 0.6, x * 0.7, 0)),
    open: (k) => e.children.forEach((w) => (w.scale.y = Math.max(0.06, k))),
  });
  return g;
}
function saucer() {
  const g = new THREE.Group();
  g.add(
    lathe(
      [
        [0, -2.2],
        [4, -2],
        [11, -0.3],
        [11.6, 0.2],
        [11, 0.7],
        [5, 2.6],
        [0, 2.8],
      ],
      metal(0xb9c6d8, 0.28),
      64,
    ),
  );
  const dome = ball(
    4.7,
    clay(0x8ff0e0, { transparent: true, opacity: 0.55, roughness: 0.05 }),
    0,
    2.4,
    0,
    40,
  );
  dome.scale.y = 0.85;
  g.add(dome, tube(3.2, 3.6, 0.6, glow(0xfff2a8, 1.6), 0, -2.3, 0, 40));
  const lamps = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * 6.283;
    const l = ball(
      0.6,
      clay(0xffd35a, { emissive: 0xffd35a, emissiveIntensity: 1 }).clone(),
      Math.cos(a) * 9.6,
      -0.75,
      Math.sin(a) * 9.6,
      14,
    );
    g.add(l);
    return l;
  });
  g.userData.lamps = (t) =>
    lamps.forEach((l, i) => {
      const c = [0xff5a5a, 0xffd35a, 0x5ad1ff][(i + Math.floor(t * 6)) % 3];
      l.material.emissive.set(c);
      l.material.color.set(c);
      l.material.emissiveIntensity = 1.3;
    });
  return g;
}
function field(s) {
  sky(s, '#0a1233', '#4a3f86');
  s.fog = new THREE.Fog(0x2c2a63, 70, 210);
  s.add(stars(900, 700, 9, 3));
  s.add(ball(300, clay(0x3a7a4c), 0, -300, 0, 90));
  s.add(scatter(20, tree, (q, i) => [(i % 2 ? 1 : -1) * (15 + q() * 34), -0.8, -16 - q() * 44], 8));
  const h = house({ w: 14, h: 10, d: 10 });
  h.position.set(-17, -0.4, -26);
  s.add(h);
  return light(s, {
    from: [-16, 36, 32],
    at: [0, 8, 0],
    size: 26,
    key: 2.1,
    color: 0xc4d2ff,
    fill: 1.2,
    sky: 0x9fa8ff,
    ground: 0x2d5a44,
    rim: 2.2,
    rimColor: 0x7affd0,
  });
}
const beamMat = () =>
  new THREE.MeshBasicMaterial({
    color: 0xbfffe0,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });

export default {
  seconds: 15.6,
  music: { name: 'space' },
  words: [
    {
      at: 1.5,
      to: 4.0,
      nl: 'Ze kwamen in vrede. En voor de darts.',
      en: 'They came in peace. And for the darts.',
      de: 'Sie kamen in Frieden. Und wegen der Darts.',
    },
    {
      at: 4.6,
      to: 7.6,
      nl: 'Hij heeft maar drie vingers, maar dat geeft niks.',
      en: 'He only has three fingers, but that’s fine.',
      de: 'Er hat nur drei Finger, aber das macht nichts.',
    },
    {
      at: 11.4,
      end: true,
      nl: 'Elke hand is anders. Wij vinden de darts die bij de jouwe passen.',
      en: 'Every hand is different. We’ll find the darts that fit yours.',
      de: 'Jede Hand ist anders. Wir finden die Darts, die zu deiner passen.',
    },
  ],
  cues: [
    { t: 0.1, name: 'ufo' },
    { t: 1.55, name: 'beam' },
    { t: 3.0, name: 'moo' },
    { t: 4.7, name: 'blip' },
    { t: 5.2, name: 'laser' },
    { t: 6.3, name: 'laser' },
    { t: 7.25, name: 'ding' },
    { t: 8.5, name: 'whee' },
    { t: 9.5, name: 'moo' },
    { t: 10.55, name: 'thunk' },
    { t: 11.3, name: 'blip' },
    { t: 11.6, name: 'tada' },
    { t: 12.6, name: 'blip' },
  ],
  scenes: [
    {
      from: 0,
      wide: 1.05,
      drop: 0.05,
      make(s, cam) {
        field(s);
        const u = saucer();
        s.add(u);
        const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 8, 24, 48, 1, true), beamMat());
        s.add(cone);
        const spot = halo(0xbfffe0, 26, 0);
        spot.position.set(0, 1, 1);
        s.add(spot);
        const a = alien();
        s.add(a);
        const c = cow();
        c.position.set(8, -0.3, -3);
        c.rotation.y = 2.9;
        s.add(c);
        return (t) => {
          const y = track(
            t,
            [
              [0, 60],
              [1.3, 25],
              [9, 25],
            ],
            out,
          );
          u.position.set(
            track(
              t,
              [
                [0, -26],
                [1.3, 0],
                [9, 0],
              ],
              out,
            ) +
              Math.sin(t * 2) * 0.4,
            y + Math.sin(t * 2.6) * 0.4,
            0,
          );
          u.rotation.set(0.12 + Math.sin(t * 2) * 0.03, t * 0.7, Math.sin(t * 1.7) * 0.05);
          u.userData.lamps(t);
          const on = part(t, 1.5, 1.7);
          cone.position.set(u.position.x, y - 14.3, 0);
          cone.material.opacity = 0.2 * on * (0.85 + 0.15 * Math.sin(t * 30));
          spot.material.opacity = 0.5 * on;
          const down = ease(part(t, 1.7, 3.0));
          a.visible = t > 1.65;
          a.position.set(0, lerp(20, 0, down), 1);
          a.rotation.y = (1 - down) * 5;
          const d = a.userData;
          d.arms[0](-3.6, 5.2 + (1 - down) * 3, 0.8, 0.8);
          d.arms[1](3.6, 5.2 + (1 - down) * 3, 0.8, 0.8);
          d.look(0.8 * part(t, 3.2, 3.5), 0);
          d.open(blink(t, 2.1, 0.4));
          c.userData.head.rotation.y = -1.9 * part(t, 2.4, 2.8);
          c.userData.head.rotation.x = track(t, [
            [0, 0],
            [1.6, 0],
            [1.9, -0.5],
            [2.9, 0],
            [9, 0],
          ]);
          c.userData.eyes.look(0, 0.2);
          look(
            cam,
            [2, 8, 60],
            [
              0.6,
              track(t, [
                [0, 20],
                [1.6, 20],
                [3.2, 12.6],
                [9, 12.6],
              ]),
              0,
            ],
            track(t, [
              [0, 42],
              [1.6, 42],
              [3.2, 34],
              [9, 34],
            ]),
          );
        };
      },
    },
    {
      from: 4.3,
      wide: 1.12,
      make(s, cam) {
        field(s);
        const a = alien();
        a.position.set(0, 0, 0);
        s.add(a);
        const ring = new THREE.Group();
        const pts = [];
        const node = (x, y) => {
          const n = ball(0.17, glow(0x7affc0, 2), x, y, 0, 12);
          n.castShadow = false;
          ring.add(n);
          pts.push(n);
        };
        const X = 1.1,
          Y = 6.4,
          S = 2.0;
        for (const i of [-1, 0, 1])
          for (const r of [0.55, 1.45, 2.3])
            node(X + Math.sin(i * 0.62 * 1.15) * r * S, Y + (0.5 + Math.cos(i * 0.62 * 1.15) * r) * S);
        node(X, Y - 0.2 * S);
        for (const i of [0, 1, 2])
          for (const [p, q] of [
            [i * 3, i * 3 + 1],
            [i * 3 + 1, i * 3 + 2],
            [9, i * 3],
          ]) {
            const A = pts[p].position,
              B = pts[q].position;
            const l = tube(
              0.055,
              0.055,
              A.distanceTo(B),
              glow(0x7affc0, 1.4),
              (A.x + B.x) / 2,
              (A.y + B.y) / 2,
              0,
              8,
            );
            l.rotation.z = Math.atan2(B.y - A.y, B.x - A.x) - Math.PI / 2;
            l.castShadow = false;
            ring.add(l);
            l.userData.at = Math.max(A.y, B.y);
          }
        pts.forEach((n) => (n.userData.at = n.position.y));
        ring.position.z = 8.4;
        s.add(ring);
        const bar = new THREE.Mesh(
          new THREE.PlaneGeometry(11, 0.16),
          new THREE.MeshBasicMaterial({ color: 0xaaffd8, fog: false }),
        );
        const veil = new THREE.Mesh(
          new THREE.PlaneGeometry(11, 3),
          new THREE.MeshBasicMaterial({
            color: 0x3affa0,
            transparent: true,
            opacity: 0.16,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false,
          }),
        );
        const corners = group(
          ...[
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ].flatMap(([x, y]) => [
            box(1.8, 0.22, 0.1, glow(0xffffff, 1), x * 6 - x * 0.9, y * 6.6, 0),
            box(0.22, 1.8, 0.1, glow(0xffffff, 1), x * 6, y * 6.6 - y * 0.8, 0),
          ]),
        );
        corners.position.set(X, 10.2, 9);
        corners.children.forEach((c) => (c.position.x *= 0.86));
        corners.traverse((m) => (m.castShadow = false));
        const tick = halo(0x7affc0, 18, 0);
        tick.position.set(X, 10.2, 7);
        s.add(bar, veil, corners, tick);
        return (t) => {
          const d = a.userData;
          const up = back2(part(t, 0.05, 0.55));
          a.position.set(-4.2, 0.6, -4);
          d.arms[1](X + 4.2, lerp(1, Y - 0.4, up), 10.6, 1.15 + 0.05 * Math.sin(t * 3), S);
          d.arms[0](-3, 4.6, 0.8, 0.8);
          const sweep = t < 1.9 ? part(t, 0.8, 1.9) : 1 - part(t, 1.9, 2.9);
          const y = lerp(4, 17.2, ease(sweep));
          const on = t > 0.75 && t < 2.95;
          bar.visible = veil.visible = on;
          bar.position.set(X, y, 9.2);
          veil.position.set(X, y - 1.5, 9.1);
          for (const n of ring.children) n.visible = t > 1.9 || (t > 0.8 && n.userData.at < y);
          corners.scale.setScalar(1 + 0.02 * Math.sin(t * 6) + 0.25 * (1 - part(t, 0.4, 0.75)));
          corners.visible = t > 0.4;
          tick.material.opacity = 0.7 * Math.max(0, 1 - Math.abs(t - 3.05) * 4);
          d.look(Math.sin(t * 3) * 0.3, on ? lerp(-0.7, 0.7, sweep) : 0);
          d.open(blink(t, 1.7, 0.3));
          d.bulbs.forEach((b, i) => b.scale.setScalar(1 + 0.25 * Math.sin(t * 12 + i * 3)));
          look(cam, [0.6 - t * 0.3, 11, 44], [-0.2, 12.4, 0], 37);
        };
      },
    },
    {
      from: 7.75,
      make(s, cam) {
        field(s);
        const a = alien();
        a.position.set(-4.6, 0, 9);
        a.rotation.y = 0.9;
        s.add(a);
        const c = cow();
        c.position.set(-1, -0.4, -12);
        c.rotation.y = 0.1;
        s.add(c);
        const post = group(brick(1.2, 14, 1.2, 0.2, clay(0x6b4429), 0, 6.6, -0.9));
        const b = board();
        b.scale.setScalar(1.25);
        b.position.y = 12.6;
        post.add(b);
        post.position.set(6.2, 0, -5);
        post.rotation.y = -0.25;
        s.add(post);
        const d = dart({ flight: 0x7affc0, barrel: 0xb9c6d8, fat: 1.5 });
        s.add(d);
        const trail = Array.from({ length: 26 }, (_, i) => {
          const h = halo([0x7affc0, 0xff7ad8, 0x7ac8ff][i % 3], 1.6, 0);
          s.add(h);
          return h;
        });
        const goal = post.localToWorld(new THREE.Vector3(0, 12.6, 0.1));
        // Round the moon-lit field, twice round the cow, and home.
        const path = curve(
          [-2.6, 9, 12],
          [3, 12, 14],
          [7, 19, 0],
          [-1, 22, -16],
          [-8, 13, -14],
          [-1, 5, -6],
          [6, 8, -13],
          [0, 12, -18],
          [-7, 9, -10],
          [-3, 13, 4],
          [2, 13.6, 4],
          [goal.x, goal.y, goal.z],
        );
        return (t) => {
          const u = a.userData;
          const p = track(t, [
            [0, 0],
            [0.45, 1],
            [0.6, 1],
            [0.78, -1],
            [1.2, 0],
            [9, 0],
          ]);
          const hand = [2.2 - p * 1.2, 7.4 + p, 3 - p * 2.2];
          u.arms[1](...hand, 0.4);
          u.arms[0](-3.2, 5, 0.6, 0.8);
          a.updateMatrixWorld();
          const go = part(t, 0.72, 2.8);
          const k = go < 1 ? 1 - (1 - go) ** 1.15 : 1;
          if (go <= 0) {
            d.position.copy(a.localToWorld(new THREE.Vector3(hand[0], hand[1] + 2.8, hand[2] + 1)));
            d.rotation.set(-0.3, 1.2, 0);
          } else fly(d, path, k, t * 18 * (go < 1));
          d.scale.setScalar(1.55);
          if (go >= 1) d.rotation.x += shiver(t, 2.8, 0.12, 60, 8);
          trail.forEach((h, i) => {
            const q = k - (i + 1) * 0.011;
            h.visible = go > 0 && q > 0 && go < 1;
            if (h.visible) h.position.copy(path.getPointAt(q));
            h.material.opacity = 0.75 * (1 - i / 26);
          });
          u.look(go > 0 && go < 1 ? Math.sin(go * 12) : 0.3, go > 0 && go < 1 ? Math.cos(go * 12) : 0);
          u.open(1.05);
          u.say(1.4);
          const v = d.position;
          c.userData.head.rotation.set(Math.sin(go * 14) * 0.3 - 0.2, Math.cos(go * 14) * 0.8, 0);
          c.userData.eyes.look(Math.cos(go * 14), Math.sin(go * 14));
          b.rotation.z = shiver(t, 2.8, 0.05, 45, 6);
          look(cam, [2, 11, 54], [lerp(0.4, v.x * 0.12, 0.5), 13.4, 0], 37);
        };
      },
    },
    {
      from: 11.1,
      drop: 0.01,
      make(s, cam) {
        field(s);
        const group3 = [-7.6, 0, 7.6].map((x, i) => {
          const a = alien();
          a.scale.setScalar(i === 1 ? 1.12 : 0.92);
          a.position.set(x, 0, i === 1 ? 2 : -3);
          s.add(a);
          const d = dart({ flight: [C.red, 0x7affc0, C.brass][i], fat: 1.6 });
          a.add(d);
          return { a, d };
        });
        return (t) => {
          group3.forEach(({ a, d }, i) => {
            const hop = Math.abs(Math.sin(t * 4.6 + i * 0.7));
            a.position.y = hop * 1.3;
            a.rotation.z = Math.sin(t * 4.6 + i * 0.7) * 0.06;
            const v = a.userData;
            v.arms[0](-2.9, 7.6 + hop * 0.6, 2, 0.5);
            v.arms[1](3, 5.2 + Math.sin(t * 9 + i) * 0.4, 1, 1);
            d.position.set(-2.9, 12.4 + hop * 0.6, 2.1);
            d.rotation.set(-1.3, 0.5, 0);
            d.scale.setScalar(1.4);
            v.open(blink(t, 2.1, i * 0.6));
            v.look(Math.sin(t * 1.5 + i) * 0.3, 0);
            v.say(1.5);
            v.bulbs.forEach((b, q) => b.scale.setScalar(1 + 0.25 * Math.sin(t * 12 + q * 3 + i)));
          });
          look(cam, [0, 9, 58], [0, 15, 0], 40);
        };
      },
    },
  ],
};
const back2 = (k) => (k <= 0 ? 0 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2);
