/** Rex has very short arms. */
import {
  C,
  THREE,
  aim,
  at,
  ball,
  blink,
  box,
  brick,
  clay,
  curve,
  dart,
  dice,
  ease,
  eyes,
  fly,
  glass,
  group,
  lerp,
  lathe,
  light,
  limb,
  look,
  out,
  part,
  pill,
  pub,
  redo,
  shiver,
  sky,
  track,
  tube,
} from '../kit.js';

export function rex() {
  const g = new THREE.Group();
  const skin = clay(0x5fae57),
    belly = clay(0xf1e3a8),
    dark = clay(0x3f8142),
    tooth = clay(0xfffbea, { roughness: 0.3 });
  const body = ball(3.5, skin, 0, 7, 0, 56);
  body.scale.set(0.98, 1.22, 1);
  const front = ball(3.12, belly, 0, 6.5, 0.72, 48);
  front.scale.set(0.8, 1.16, 0.95);
  const neck = pill(2.15, 2.4, skin, 0, 10.6, 0.7);
  neck.rotation.x = 0.18;
  g.add(body, front, neck);
  const head = new THREE.Group();
  head.position.set(0, 13.2, 1);
  const skull = brick(5.2, 3.5, 4.8, 1.4, skin, 0, 0.7, 0.2);
  const snout = brick(4.4, 2.3, 4, 1.05, skin, 0, 0.05, 3.1);
  head.add(skull, snout);
  for (const s of [-1, 1]) {
    head.add(ball(0.24, clay(0x2e5e33), s * 0.75, 0.75, 5.0, 16));
    const brow = pill(0.32, 1.1, dark, s * 1.4, 4.15, 2.2);
    brow.rotation.z = Math.PI / 2 + s * 0.2;
    head.add(brow);
    head.userData[`brow${s}`] = brow;
  }
  const e = eyes({ r: 1.02, gap: 1.3 });
  e.position.set(0, 3.0, 1.75);
  head.add(e);
  for (const s of [-1, 1]) head.add(ball(1.25, skin, s * 1.3, 2.75, 1.25, 28));
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.9, 0.6);
  const chin = brick(3.9, 1, 4.2, 0.48, skin, 0, -0.45, 2.1);
  const tongue = brick(2.4, 0.3, 3, 0.14, clay(C.pink), 0, 0.08, 2.2);
  jaw.add(chin, tongue);
  for (let i = 0; i < 6; i++) {
    const t = lathe(
      [
        [0, -0.75],
        [0.3, 0.1],
        [0, 0.1],
      ],
      tooth,
      10,
    );
    t.position.set(lerp(-1.65, 1.65, i / 5), -1.05, 4.7);
    head.add(t);
  }
  head.add(jaw);
  g.add(head);
  for (const s of [-1, 1]) {
    const leg = group(pill(1.35, 1.9, skin, 0, 3.4, 0), brick(2.5, 1.1, 3.6, 0.5, skin, 0, 0.6, 0.8));
    for (let i = -1; i <= 1; i++) leg.add(ball(0.3, tooth, i * 0.75, 0.45, 2.6, 14));
    leg.position.set(s * 2.3, 0, 0.2);
    g.add(leg);
  }
  for (let i = 0; i < 7; i++) {
    const sp = lathe(
      [
        [0, 1.1],
        [0.5, 0],
        [0, 0],
      ],
      dark,
      5,
    );
    sp.position.set(0, [15.9, 14.8, 13, 11, 9, 7, 5.4][i], [-0.7, -2, -1.9, -2.1, -3.1, -3.7, -4.1][i]);
    sp.rotation.x = -0.7 - i * 0.12;
    g.add(sp);
  }
  const arms = [-1, 1].map((s) => {
    const h = new THREE.Group();
    g.add(h);
    return (x, y, z) =>
      redo(h, () =>
        group(
          limb(
            [
              [s * 2.1, 8.7, 2.4],
              [(s * 2.3 + x) / 2 + s * 0.25, (8.5 + y) / 2 - 0.35, (2.8 + z) / 2 + 0.2],
              [x, y, z],
            ],
            0.42,
            0.32,
            skin,
            14,
          ),
          ball(0.42, skin, x, y, z, 16),
          ball(0.17, tooth, x - 0.2, y + 0.25, z + 0.3, 8),
          ball(0.17, tooth, x + 0.2, y + 0.25, z + 0.3, 8),
        ),
      );
  });
  const th = new THREE.Group();
  g.add(th);
  const tail = (pts) => redo(th, () => limb([[0, 6, -2], ...pts], 2.3, 0.34, skin, 60));
  tail([
    [0, 3.6, -6],
    [1.5, 1.6, -10],
    [4, 1.2, -13],
  ]);
  arms[0](-1.6, 7.7, 4.3);
  arms[1](1.6, 7.7, 4.3);
  Object.assign(g.userData, { head, eyes: e.userData, jaw, arms, tail });
  return g;
}

/** The pub from the thrower's side, or (`facing`) from the board's: the wall behind the camera stays away. */
export function room(scene, facing) {
  scene.fog = new THREE.Fog(0x1c1712, 60, 110);
  sky(scene, '#2a2018', '#1c1712');
  const p = pub();
  scene.add(p);
  if (!facing) return p;
  p.children.forEach((m, i) => (m.visible = i === 0));
  p.children[0].position.z = 25;
  // Behind the thrower: the bar, seen from the board's side.
  const bar = group(
    brick(44, 9, 4, 0.4, clay(0x6a3f22), 0, 4.5, 0),
    brick(46, 0.9, 5, 0.3, clay(0x8d5a34), 0, 9.3, 0.2),
  );
  bar.position.set(0, 0, 47);
  bar.rotation.y = Math.PI;
  const q = dice(8);
  for (let i = 0; i < 9; i++) {
    const s = tube(
      0.55,
      0.65,
      2.8,
      clay([0x2f7d4f, 0xb8452f, 0xe0a93b, 0x3f6f9c][i % 4], { roughness: 0.25 }),
      -18 + i * 4.6 + q(),
      17.6,
      51,
    );
    scene.add(s, tube(0.2, 0.3, 1.3, clay(0x20242a), s.position.x, 19.5, 51));
  }
  scene.add(
    bar,
    box(60, 40, 1, clay(0x24473b), 0, 20, 53),
    brick(42, 0.5, 2.6, 0.2, clay(0x5d361e), 0, 16, 51),
  );
  for (const x of [-13, 12]) {
    const gl = glass(2.2);
    gl.position.set(x, 9.7, 46);
    scene.add(gl);
  }
  for (const x of [-9, 9]) scene.add(tube(0.08, 0.08, 14, clay(0x111111), x, 36, 36), lamp(x, 28, 36));
  return p;
}
const lamp = (x, y, z) => {
  const s = lathe(
    [
      [0.4, 1.6],
      [2.1, 0],
      [1.95, 0],
      [0.3, 1.45],
    ],
    clay(0x1f6b4f, { side: THREE.DoubleSide }),
  );
  s.position.set(x, y, z);
  s.add(ball(0.7, clay(0xffe2a0, { emissive: 0xffd58a, emissiveIntensity: 2.4 }), 0, 0.2, 0, 16));
  return s;
};

export default {
  seconds: 13.6,
  music: { name: 'pub', calm: 1 },
  words: [
    {
      at: 0.15,
      to: 2.75,
      nl: 'Dit is Rex.\nRex is gek op darts.',
      en: 'This is Rex.\nRex loves darts.',
      de: 'Das ist Rex.\nRex liebt Darts.',
    },
    {
      at: 3.0,
      to: 5.9,
      nl: 'Alleen wil het nog niet zo lukken.',
      en: 'It just isn’t really working out.',
      de: 'Es will nur noch nicht so ganz klappen.',
    },
    {
      at: 6.5,
      to: 9.6,
      nl: 'Tot hij zijn eigen manier vond.',
      en: 'Until he found his own way.',
      de: 'Bis er seine eigene Art fand.',
    },
    {
      at: 10.1,
      end: true,
      nl: 'Iedereen gooit anders. Zoek de darts die bij jouw hand passen.',
      en: 'Everyone throws differently. Find the darts that fit your hand.',
      de: 'Jeder wirft anders. Finde die Darts, die zu deiner Hand passen.',
    },
  ],
  cues: [
    { t: 0.3, name: 'stomp' },
    { t: 1.7, name: 'hmm' },
    { t: 3.75, name: 'grunt' },
    { t: 4.3, name: 'drop' },
    { t: 4.42, name: 'clink' },
    { t: 4.9, name: 'hmm' },
    { t: 7.5, name: 'creak' },
    { t: 8.35, name: 'whoosh' },
    { t: 9.0, name: 'thunk' },
    { t: 10.1, name: 'cheer' },
    { t: 10.5, name: 'tada' },
  ],
  scenes: [
    {
      from: 0,
      wide: 1.35,
      make(s, cam) {
        room(s, true);
        light(s, { from: [12, 34, -22], at: [0, 8, 30], size: 24, key: 3, rim: 1.4, rimColor: 0xffc98a });
        const r = rex();
        r.position.set(0, 0, 30);
        r.rotation.y = Math.PI;
        s.add(r);
        const d = dart({ flight: C.red, fat: 1.5 });
        d.scale.setScalar(1.35);
        r.add(d);
        const u = r.userData;
        return (t) => {
          const wind = track(t, [
            [3.1, 0],
            [3.6, 1],
            [3.82, -1],
            [4.05, 0],
            [9, 0],
          ]);
          const down = part(t, 4.2, 4.5) * (1 - part(t, 5.4, 5.7));
          r.position.y = Math.abs(Math.sin(t * 3.1)) * 0.12 * (1 - part(t, 2.9, 3.1));
          const x = -1.35,
            y = 7.9 + wind * 0.45,
            z = 4.7 - wind * 0.55;
          u.arms[0](x, y, z);
          u.arms[1](1.5, 7.6 + 0.12 * Math.sin(t * 4), 4.3);
          const go = part(t, 3.82, 4.32);
          if (go <= 0) {
            d.position.set(x, y + 0.3, z + 2.1);
            d.rotation.set(-0.12 - wind * 0.25, 0, 0);
          } else {
            // It gets as far as his own toes.
            const h = 1 - go * go;
            d.position.set(x - go * 0.3, 0.05 + (y + 0.3) * h, z + 2.1 + go * 0.9);
            d.rotation.set(lerp(0.1, 1.5, out(go)) + shiver(t, 4.32, 0.25), 0, 0);
          }
          u.head.rotation.x = 0.16 * down * 2 - 0.12 * wind + 0.02 * Math.sin(t * 2);
          u.head.rotation.z = track(t, [
            [0, 0],
            [1.2, 0],
            [1.7, 0.13],
            [2.6, 0.13],
            [2.9, 0],
            [4.8, 0],
            [5.2, -0.16],
            [6, -0.16],
          ]);
          u.jaw.rotation.x = track(t, [
            [0, 0.12],
            [1.6, 0.12],
            [3.2, 0.05],
            [3.7, 0.4],
            [4.4, 0.5],
            [5, 0.12],
            [6, 0.1],
          ]);
          u.eyes.look(
            track(t, [
              [0, 0],
              [1.3, 0.3],
              [2.4, 0.3],
              [2.9, 0],
              [5.0, 0],
              [5.3, 0.4],
              [6, 0],
            ]),
            -down * 1.4 + 0.15 * wind,
          );
          u.eyes.open(blink(t, 2.3, 0.6));
          const lean = shiver(t, 3.82, 0.03, 30, 5);
          r.rotation.x = lean;
          const k = track(t, [
            [0, 0],
            [2.7, 0.35],
            [3.4, 1],
            [6, 1.1],
          ]);
          look(
            cam,
            [lerp(6, 2, k), lerp(10, 11, k), lerp(-4, -6, k)],
            [0, lerp(11.4, 10.6, k), 30],
            lerp(40, 38, k),
          );
        };
      },
    },
    {
      from: 6.1,
      wide: 1.12,
      make(s, cam) {
        const p = room(s);
        light(s, { from: [10, 34, 34], at: [0, 9, 14], size: 28, key: 3 });
        const r = rex();
        r.position.set(-3.2, 0, 25);
        r.rotation.y = Math.PI;
        s.add(r);
        const d = dart({ flight: C.red, fat: 1.5 });
        d.scale.setScalar(1.5);
        s.add(d);
        const [bx, by] = at('bull');
        const goal = new THREE.Vector3(bx, by + 17, 0.42);
        return (t) => {
          // The tail comes up, takes aim, and lashes over his shoulder.
          const up = ease(part(t, 0.1, 1.2)),
            whip = part(t, 2.0, 2.35);
          const sway = Math.sin(t * 5) * 0.4 * (1 - whip);
          const tip =
            whip > 0
              ? [lerp(-7.4, -5, whip), lerp(17, 15, whip ** 2), lerp(-5.4, 7, whip)]
              : [lerp(-6, -7.4, up) + sway * 0.4, lerp(1.4, 17, up), lerp(-11, -5.4, up)];
          const mid =
            whip > 0
              ? [-8.2, lerp(11, 13.4, whip), lerp(-7.4, 0, whip)]
              : [lerp(-4, -8.2, up), lerp(1.6, 11, up), lerp(-10, -7.4, up)];
          r.userData.tail([
            [-1.6, 3.4, -6.2],
            [mid[0] * 0.8, lerp(2, 5, up), lerp(-8.5, -9 + 3 * whip, up)],
            mid,
            tip,
          ]);
          r.updateMatrixWorld();
          const hand = r.localToWorld(new THREE.Vector3(...tip));
          const go = part(t, 2.22, 2.9);
          if (go <= 0) aim(d, hand.clone().add(new THREE.Vector3(0, 0.2, -1.4)), goal);
          else {
            fly(d, curve([1.9, 15.2, 18], [1.4, 18.8, 9], [goal.x, goal.y, goal.z]), go, t * 14);
            d.rotation.x += shiver(t, 2.9, 0.12, 60, 9);
          }
          r.userData.head.rotation.set(
            -0.1,
            track(t, [
              [0, 0],
              [0.6, 0.55],
              [1.5, 0.55],
              [1.9, 0],
              [4, 0],
            ]),
            0,
          );
          r.userData.arms[0](-1.5, 7.8, 4.2);
          r.userData.arms[1](1.5, 7.8, 4.2);
          r.rotation.x = -0.05 * ease(whip) + 0.05 * ease(part(t, 2.5, 3));
          p.userData.board.rotation.z = shiver(t, 2.9, 0.012, 50, 8);
          const k = ease(part(t, 2.2, 3.0));
          look(
            cam,
            [lerp(6.5, 2.2, k), lerp(19, 17, k), lerp(62, 20, k)],
            [lerp(0.6, 0, k), lerp(14.5, 18.2, k), 0],
            lerp(37, 26, k),
          );
          r.visible = k < 0.6;
        };
      },
    },
    {
      from: 10.0,
      wide: 1.5,
      drop: 0.04,
      make(s, cam) {
        room(s, true);
        light(s, { from: [12, 34, -22], at: [0, 8, 30], size: 24, key: 3, rim: 1.4, rimColor: 0xffc98a });
        const r = rex();
        r.position.set(0, 0, 30);
        r.rotation.y = Math.PI;
        s.add(r);
        const q = dice(5);
        const conf = Array.from({ length: 70 }, (_, i) => {
          const m = box(
            0.5,
            0.04,
            0.32,
            clay([C.red, C.brass, C.white, 0x4fb286, 0x5aa9e6][i % 5], { side: THREE.DoubleSide }),
            0,
            0,
            0,
          );
          s.add(m);
          return { m, x: (q() - 0.5) * 20, y: 24 + q() * 16, z: 16 + q() * 14, v: 5 + q() * 4, w: q() * 6 };
        });
        return (t) => {
          const u = r.userData;
          const hop = Math.abs(Math.sin(t * 5.2)) * Math.exp(-t * 0.35);
          r.position.y = hop * 1.5;
          r.scale.set(1 + 0.03 * (0.5 - hop), 1 - 0.05 * (0.5 - hop), 1);
          const w = Math.sin(t * 14) * 0.5;
          u.arms[0](-1.9, 9.6 + w * 0.6, 4.4);
          u.arms[1](1.9, 9.6 - w * 0.6, 4.4);
          u.tail([
            [Math.sin(t * 6) * 2, 3.6, -6],
            [Math.sin(t * 6 - 1) * 5, 4, -9],
            [Math.sin(t * 6 - 1.6) * 8, 8, -10],
          ]);
          u.jaw.rotation.x = 0.42 + 0.06 * Math.sin(t * 11);
          u.head.rotation.z = Math.sin(t * 5.2) * 0.09;
          u.head.rotation.x = -0.1;
          for (const q of [-1, 1])
            Object.assign(u.head.userData[`brow${q}`].rotation, { z: Math.PI / 2 - q * 0.25 });
          u.eyes.open(blink(t, 2.4, 1));
          conf.forEach((c) => {
            c.m.position.set(c.x + Math.sin(t * 2 + c.w) * 0.8, c.y - c.v * t, c.z);
            c.m.rotation.set(t * 4 + c.w, t * 3 + c.w * 2, 0);
          });
          look(cam, [-3.5 + t * 0.7, 10, -4], [0, 12.4, 30], 43);
        };
      },
    },
  ],
};
