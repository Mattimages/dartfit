/** For some hands every dart is too small. */
import {
  C,
  THREE,
  aim,
  ball,
  blink,
  board,
  box,
  brick,
  clay,
  dart,
  dice,
  ease,
  eyes,
  group,
  lathe,
  lerp,
  light,
  limb,
  look,
  mesh,
  out,
  part,
  redo,
  shiver,
  sky,
  stars,
  track,
  tube,
} from '../kit.js';
import { halo, house, moon, tree } from '../props.js';

const FUR = 0x8a63d2;
/** The moon is far away, but no haze gets in front of it. */
const clear = (g) =>
  g.traverse((x) => x.material && ((x.material = x.material.clone()), (x.material.fog = false)));
function giant() {
  const g = new THREE.Group();
  const skin = clay(FUR),
    belly = clay(0xcbb6f2),
    horn = clay(0xf6e4bd);
  const body = ball(9, skin, 0, 14, 0, 60);
  body.scale.set(1, 1.35, 0.92);
  const tum = ball(7.4, belly, 0, 11.6, 2.4, 48);
  tum.scale.set(0.86, 1.05, 0.82);
  g.add(body, tum);
  for (const s of [-1, 1]) {
    const h = limb(
      [
        [s * 4.6, 24, 0],
        [s * 6.6, 27, 0],
        [s * 6.2, 30.4, 0.4],
      ],
      1.25,
      0.2,
      horn,
      20,
    );
    const ear = ball(1.7, skin, s * 7.4, 22.4, 0, 20);
    ear.scale.set(1, 0.7, 0.5);
    g.add(h, ear, brick(5.6, 3.4, 8, 1.4, skin, s * 4.4, 1.6, 1.4));
    for (let i = -1; i <= 1; i++) g.add(ball(0.75, horn, s * 4.4 + i * 1.7, 1.2, 5.6, 14));
  }
  const e = eyes({ r: 2.3, gap: 2.5 });
  e.position.set(0, 21, 6.6);
  g.add(e);
  const m = new THREE.Group();
  m.position.set(0, 16.7, 8.6);
  g.add(m);
  const say = (kind) =>
    redo(m, () => {
      if (kind === 'o') {
        const o = ball(1.3, clay(0x3b1720), 0, 0, 0, 24);
        o.scale.set(1, 1.2, 0.4);
        return o;
      }
      const w = 3,
        mood = kind === 'sad' ? -1 : 1,
        pts = [];
      for (let i = -6; i <= 6; i++)
        pts.push([(i / 6) * w, mood * w * 0.42 * ((i / 6) ** 2 - 0.6), -0.5 * (i / 6) ** 2]);
      const k = group(limb(pts, 0.3, 0.3, clay(0x3b1720), 24));
      for (const s of [-1, 1]) {
        const t = lathe(
          [
            [0, 1.3],
            [0.45, 0],
            [0, 0],
          ],
          clay(0xffffff, { roughness: 0.3 }),
          12,
        );
        t.position.set(s * 1.5, mood > 0 ? -1.1 : 0.1, 0.2);
        k.add(t);
      }
      return k;
    });
  say('glad');
  const arms = [-1, 1].map((s) => {
    const h = new THREE.Group();
    g.add(h);
    /** The hand is at (x, y, z); `pinch` shuts its fingers. */
    return (x, y, z, pinch = 0, bend = 3) =>
      redo(h, () => {
        const a = limb(
          [
            [s * 7.6, 17.4, 1],
            [(s * 8 + x) / 2 + s * bend, (17 + y) / 2 - 2, (1 + z) / 2 + 1],
            [x, y, z],
          ],
          2.3,
          1.7,
          skin,
          26,
        );
        const hand = ball(2.3, skin, x, y, z, 24);
        const f = [-1, 0, 1].map((i) =>
          limb(
            [
              [x + i * 1.2, y + 1, z + 0.4],
              [x + i * 1.5 * (1 - pinch * 0.4), y + 2.6, z + 1.2],
              [x + i * 0.9 * (1 - pinch), y + 3.6 - pinch * 0.6, z + 1.4 + pinch * 0.8],
            ],
            0.75,
            0.55,
            skin,
            10,
          ),
        );
        const thumb = limb(
          [
            [x - s * 1.3, y - 0.2, z + 1],
            [x - s * 2 * (1 - pinch * 0.7), y + 1, z + 2.4],
            [x - s * 1.4 * (1 - pinch), y + 2.4 + pinch * 0.4, z + 2.8 - pinch * 0.4],
          ],
          0.75,
          0.55,
          skin,
          10,
        );
        return group(a, hand, ...f, thumb);
      });
  });
  Object.assign(g.userData, { eyes: e.userData, say, arms });
  return g;
}
/** The church tower: brick below, a green spire on top, a clock. Points up; the spire's tip is at y = 22. */
function tower() {
  const g = new THREE.Group();
  const stone = clay(0xd9a26b),
    dark = clay(0x9c6b43),
    roof = clay(0x2f7d6b);
  g.add(
    brick(4.4, 9, 4.4, 0.3, stone, 0, 4.5, 0),
    brick(5, 0.8, 5, 0.25, dark, 0, 9.2, 0),
    brick(3.6, 4, 3.6, 0.3, stone, 0, 11.4, 0),
    brick(4.2, 0.6, 4.2, 0.2, dark, 0, 13.6, 0),
  );
  const sp = lathe(
    [
      [0, 8.2],
      [0.16, 6.4],
      [1.9, 0.3],
      [2.3, 0],
      [0, 0],
    ],
    roof,
    8,
  );
  sp.position.y = 13.8;
  g.add(sp, ball(0.34, clay(C.brass, { metalness: 0.7, roughness: 0.3 }), 0, 21.7, 0, 16));
  for (const a of [0, 1, 2, 3]) {
    const f = tube(1.15, 1.15, 0.2, clay(0xfffaf0), 0, 0, 0, 30);
    f.rotation.x = Math.PI / 2;
    const c = group(
      f,
      box(0.16, 0.8, 0.1, clay(C.black), 0, 0.34, 0.15),
      box(0.6, 0.16, 0.1, clay(C.black), 0.24, 0, 0.15),
      box(1.1, 2.2, 0.2, clay(0x4a2f1e), 0, -5.4, 0.3),
    );
    c.position.set(Math.sin((a * Math.PI) / 2) * 1.85, 11.6, Math.cos((a * Math.PI) / 2) * 1.85);
    c.rotation.y = (a * Math.PI) / 2;
    g.add(c);
  }
  return g;
}
function town(s, { gap = 13, seed = 5 } = {}) {
  sky(s, '#16234f', '#e98a63');
  s.add(stars(500, 700, 6, 2.6));
  s.fog = new THREE.Fog(0x8a5a6a, 90, 260);
  const ground = mesh(new THREE.CircleGeometry(300, 60), clay(0x4d8a52));
  ground.rotation.x = -Math.PI / 2;
  s.add(ground);
  const q = dice(seed);
  const walls = [0xe9d9bd, 0xd98d6a, 0xb9cbb4, 0xe6c27a, 0xcfa3a0],
    roofs = [0xb8452f, 0x7a3b2c, 0x3b5f73, 0x5d4a3a];
  for (let row = 0; row < 5; row++)
    for (let i = -5; i <= 5; i++) {
      if (row < 2 && Math.abs(i) < 1.5 + (row === 1)) continue;
      const w = 8 + q() * 3;
      const h = house({
        w,
        h: 6 + q() * 5,
        d: 9,
        wall: walls[Math.floor(q() * 5)],
        roof: roofs[Math.floor(q() * 4)],
      });
      h.position.set(i * gap + (q() - 0.5) * 3, 0, 14 - row * 17 + (q() - 0.5) * 4);
      h.rotation.y = (q() - 0.5) * 0.3;
      h.scale.setScalar(0.62);
      s.add(h);
    }
  for (let i = 0; i < 22; i++) {
    const t = tree(q);
    t.scale.setScalar(0.5 + q() * 0.3);
    t.position.set((q() - 0.5) * 90, 0, 24 - q() * 60);
    if (Math.abs(t.position.x) > 9) s.add(t);
  }
}
const lights = (s, o = {}) =>
  light(s, {
    from: [-26, 40, 40],
    at: [0, 14, 0],
    size: 42,
    key: 2.7,
    color: 0xffd9b0,
    fill: 1.15,
    sky: 0xaab8ff,
    ground: 0x6a5a50,
    rim: 2,
    rimColor: 0xff9a6a,
    ...o,
  });

export default {
  seconds: 14.8,
  music: { name: 'march' },
  words: [
    {
      at: 0.15,
      to: 2.9,
      nl: 'Voor Gerrit is elke dart te klein.',
      en: 'Every dart is too small for Gary.',
      de: 'Für Gerd ist jeder Dart zu klein.',
    },
    {
      at: 4.1,
      to: 6.4,
      nl: 'Dus pakte hij de kerktoren.',
      en: 'So he took the church tower.',
      de: 'Also nahm er den Kirchturm.',
    },
    { at: 8.95, to: 10.2, nl: 'Raak!', en: 'Bullseye!', de: 'Volltreffer!' },
    {
      at: 10.75,
      end: true,
      nl: 'Voor jouw hand bestaat er gewoon een dart. Wij zoeken hem voor je op.',
      en: 'There’s a proper dart for your hand. We’ll find it for you.',
      de: 'Für deine Hand gibt es einen richtigen Dart. Wir suchen ihn dir heraus.',
    },
  ],
  cues: [
    { t: 0.1, name: 'boom' },
    { t: 1.2, name: 'hmm' },
    { t: 2.6, name: 'snap' },
    { t: 2.9, name: 'growl' },
    { t: 4.9, name: 'rip' },
    { t: 5.3, name: 'boom' },
    { t: 6.95, name: 'growl' },
    { t: 7.35, name: 'whoosh' },
    { t: 8.85, name: 'crash' },
    { t: 9.0, name: 'boom' },
    { t: 10.8, name: 'cheer' },
    { t: 11.2, name: 'tada' },
  ],
  scenes: [
    {
      from: 0,
      drop: 0.045,
      make(s, cam) {
        town(s);
        lights(s);
        const g = giant();
        g.position.set(0, 0, -4);
        s.add(g);
        const d = dart({ flight: C.red, fat: 1.5 });
        d.scale.setScalar(0.95);
        s.add(d);
        const bits = Array.from({ length: 3 }, (_, i) => {
          const m = i ? tube(0.1, 0.1, 0.9, clay(i > 1 ? C.red : C.steel)) : ball(0.2, clay(C.red));
          s.add(m);
          return m;
        });
        return (t) => {
          const u = g.userData;
          const snap = 2.6;
          const near = ease(part(t, 0.2, 1.1));
          const hand = [-3.6, lerp(12, 14.8, near), lerp(10, 12.5, near)];
          u.arms[0](...hand, 0.55 + 0.45 * part(t, snap - 0.12, snap), 4);
          u.arms[1](10, 9, 5);
          d.position.set(hand[0] + 0.9, hand[1] + 3.1, hand[2] - 4 + 3.0 + 0.6);
          d.rotation.set(-1.2, 0.5, 0);
          d.visible = t < snap;
          bits.forEach((m, i) => {
            const k = t - snap;
            m.visible = k > 0;
            m.position.set(-2.6 + (i - 1) * 3 * k, 17.6 + 5 * k - 24 * k * k, 12.5);
            m.rotation.set(k * 9 * i, k * 7, 0);
          });
          const cross = ease(part(t, 0.9, 1.5));
          u.eyes.look(-0.45 * cross, -0.75 * cross);
          u.eyes.open(
            t > snap
              ? 1.12
              : track(t, [
                  [0, 1],
                  [1.4, 1],
                  [1.8, 0.7],
                  [3, 0.7],
                ]),
          );
          u.say(t < 0.9 ? 'glad' : t < snap ? 'sad' : 'o');
          g.rotation.z = Math.sin(t * 1.5) * 0.015;
          const k = ease(part(t, 0.3, 1.7));
          look(
            cam,
            [lerp(3, -1, k), lerp(15, 20, k), lerp(72, 45, k)],
            [lerp(0, -0.8, k), lerp(20, 20.8, k), 0],
            lerp(40, 34, k),
          );
        };
      },
    },
    {
      from: 3.9,
      drop: 0.05,
      make(s, cam) {
        town(s, { seed: 9 });
        lights(s);
        const g = giant();
        g.position.set(3, 0, -10);
        s.add(g);
        const tw = tower();
        const lift = group(tw);
        s.add(lift);
        const rubble = Array.from({ length: 20 }, (_, i) => {
          const m = brick(0.9, 0.6, 0.6, 0.1, clay([0xd9a26b, 0x9c6b43][i % 2]));
          s.add(m);
          return m;
        });
        const q = dice(4);
        const r = rubble.map(() => [q() - 0.5, q(), q() - 0.5]);
        return (t) => {
          const u = g.userData;
          const reach = ease(part(t, 0.1, 0.85)),
            up = part(t, 1.05, 1.7),
            L = out(up);
          const base = [-6.6, 0, 0];
          const y = L * 11;
          lift.position.set(base[0] + (up <= 0 && t > 0.8 ? shiver(t, 0.85, 0.3, 70, 2) : 0), y, base[2]);
          lift.rotation.z = lerp(0, -0.12, L) + (t > 0.85 && up <= 0 ? Math.sin(t * 60) * 0.02 : 0);
          // His hand goes round the tower's middle, seen from him.
          u.arms[0](lerp(-13, -9.9, reach), lerp(12, 5.2, reach) + y, lerp(8, 12.4, reach), reach * 0.5, 4);
          u.arms[1](11, 9, 5);
          rubble.forEach((m, i) => {
            const k = t - 1.05;
            m.visible = k > 0;
            m.position.set(
              base[0] + r[i][0] * (5 + 12 * Math.min(k, 0.7)),
              Math.max(0.3, 1 + r[i][1] * 11 * k - 18 * k * k),
              base[2] + 2 + r[i][2] * 7,
            );
            m.rotation.set(i + Math.min(k, 0.7) * 6, i, 0);
          });
          u.eyes.look(-0.8, lerp(-0.6, 0.3, L));
          u.eyes.open(blink(t, 3));
          u.say(t < 1.4 ? 'o' : 'glad');
          look(cam, [-3 + shiver(t, 1.05, 0.4), 13, 62], [-2, lerp(15, 19, ease(part(t, 0.8, 2))), 0], 38);
        };
      },
    },
    {
      from: 6.55,
      make(s, cam) {
        town(s, { seed: 9 });
        lights(s, { from: [-20, 44, 40] });
        const m = moon(13);
        const b = board({ r: 8 });
        m.add(b);
        b.position.set(0, 0, 13.2);
        b.children[0].position.z = 0.25;
        clear(m);
        m.position.set(2, 66, -120);
        m.lookAt(0, 20, 40);
        s.add(m, halo(0xffe9c9, 62, 0.4).translateX(2).translateY(66).translateZ(-130));
        const g = giant();
        g.position.set(-4, 0, 2);
        g.rotation.y = Math.PI + 0.1;
        s.add(g);
        const tw = tower();
        tw.position.y = -22;
        const nose = group(tw);
        tw.rotation.x = 0;
        const d = new THREE.Group();
        // The spire is the point: along +z, like every dart here.
        nose.rotation.x = Math.PI / 2;
        d.add(nose);
        s.add(d);
        const goal = new THREE.Vector3(2, 66, -120);
        return (t) => {
          const u = g.userData;
          const wind = track(t, [
            [0, 0],
            [0.7, 1],
            [0.82, 1],
            [1.02, -1],
            [1.8, -0.7],
            [3, -0.7],
          ]);
          u.arms[0](-12.5, 24 + wind * 1.5, 4 - wind * 8, 0.4, 4);
          u.arms[1](10, 10, 5);
          g.rotation.x = -0.12 * wind * -1 * 0.6;
          g.updateMatrixWorld();
          const hand = g.localToWorld(new THREE.Vector3(-12.5, 26.5 + wind * 1.5, 5 - wind * 8));
          const go = part(t, 0.95, 2.35);
          const start = hand.clone().add(new THREE.Vector3(0, 2, -9));
          if (go <= 0) aim(d, start, goal);
          else {
            const c = new THREE.QuadraticBezierCurve3(
              new THREE.Vector3(9, 34, -14),
              new THREE.Vector3(14, 76, -60),
              m.localToWorld(new THREE.Vector3(0.1, 0.1, 13.4)),
            );
            const k = 1 - (1 - go) ** 1.6;
            const p = c.getPoint(k),
              v = c.getTangent(k);
            aim(d, p, p.clone().add(v));
            d.rotateZ(t * 5 * (go < 1 ? 1 : 0));
          }
          d.scale.setScalar(go > 0 ? lerp(1, 0.75, go) : 1);
          const hit = 2.35;
          m.rotation.z = shiver(t, hit, 0.05, 40, 5);
          const k = ease(part(t, 1.0, 2.4));
          look(
            cam,
            [
              lerp(10, 4, k) + shiver(t, hit, 0.5),
              lerp(17, 30, k) + shiver(t, hit, 0.4, 47),
              lerp(74, 20, k),
            ],
            [lerp(0, 2, k), lerp(29, 62, k), -120 * k],
            lerp(42, 22, k),
          );
        };
      },
    },
    {
      from: 10.5,
      drop: 0.05,
      make(s, cam) {
        town(s);
        lights(s);
        const g = giant();
        g.position.set(0, 0, -4);
        s.add(g);
        const m = moon(5);
        const b = board({ r: 3.1 });
        b.position.z = 5.05;
        m.add(b);
        m.position.set(13.5, 43, -44);
        m.lookAt(0, 20, 60);
        const tw = tower();
        tw.scale.setScalar(0.3);
        tw.position.set(0, 0.6, 11);
        tw.rotation.x = -Math.PI / 2 + 0.25;
        m.add(tw);
        clear(m);
        s.add(m);
        return (t) => {
          const u = g.userData;
          const hop = Math.abs(Math.sin(t * 4)) * Math.exp(-t * 0.25);
          g.position.y = hop * 2.4;
          u.arms[0](-11, 26 + hop * 3, 4 + Math.sin(t * 8), 0.2, 3);
          u.arms[1](11, 26 + hop * 3, 4 - Math.sin(t * 8), 0.2, 3);
          u.eyes.open(blink(t, 2.4, 1));
          u.eyes.look(0.1 * Math.sin(t * 2), 0);
          u.say('glad');
          g.rotation.z = Math.sin(t * 4) * 0.04;
          look(cam, [shiver(t, 0.8, 0.2), 16, 84], [0, 24, 0], 41);
        };
      },
    },
  ],
};
