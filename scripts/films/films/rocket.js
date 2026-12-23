/** 501, 321, 141, lift-off. */
import {
  C,
  THREE,
  ball,
  blink,
  board,
  box,
  brick,
  buddy,
  canvasTexture,
  clay,
  dart,
  dice,
  ease,
  eyes,
  glow,
  group,
  into,
  lerp,
  light,
  look,
  mesh,
  out,
  part,
  pill,
  puff,
  redo,
  shiver,
  sky,
  stars,
  track,
  tube,
} from '../kit.js';
import { earth, halo } from '../props.js';

/** The rocket: a dart as tall as a house, nose up, its flight on the ground. */
const ship = () => {
  const d = dart({ flight: C.red, fat: 1.45 });
  d.scale.setScalar(16);
  const g = group(d);
  d.rotation.x = -Math.PI / 2;
  d.position.y = 37.4;
  // A porthole, so there is somebody to wave at.
  const w = tube(1.05, 1.05, 0.5, clay(C.brass, { metalness: 0.6, roughness: 0.3 }), 0, 25.2, 2.15, 30);
  w.rotation.x = Math.PI / 2;
  const gl = tube(
    0.78,
    0.78,
    0.56,
    clay(0x9fe3ff, { emissive: 0x4aa7d8, emissiveIntensity: 0.5, roughness: 0.1 }),
    0,
    25.2,
    2.2,
    30,
  );
  gl.rotation.x = Math.PI / 2;
  g.add(w, gl);
  return g;
};
const digits = ['501', '321', '141', '0'].map(
  (n) => () =>
    canvasTexture(1024, 512, (g, w, h) => {
      g.fillStyle = '#0c0d10';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ff5a3c';
      g.shadowColor = '#ff3a1a';
      g.shadowBlur = 40;
      g.font = '800 400px Geist';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(n, w / 2, h / 2 + 16);
    }),
);
function pad(s) {
  sky(s, '#4fa9dc', '#ffe3b3');
  s.fog = new THREE.Fog(0xf3dcb4, 120, 420);
  const ground = mesh(new THREE.CircleGeometry(420, 70), clay(0xd8b780));
  ground.rotation.x = -Math.PI / 2;
  s.add(
    ground,
    tube(15, 17, 2.6, clay(0x9aa3ad), 0, 1.3, 0, 60),
    tube(11, 11, 0.4, clay(0x3a3f47), 0, 2.7, 0, 60),
  );
  const steel = clay(C.red),
    gantry = group();
  for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) gantry.add(box(0.5, 34, 0.5, steel, x, 17, z));
  for (let i = 0; i < 9; i++) {
    gantry.add(box(3.6, 0.4, 0.4, steel, 0, 2 + i * 4, 1.6), box(3.6, 0.4, 0.4, steel, 0, 2 + i * 4, -1.6));
    const k = box(0.35, 5.1, 0.35, steel, 0, 4 + i * 4, 1.6);
    k.rotation.z = i % 2 ? 0.75 : -0.75;
    if (i < 8) gantry.add(k);
  }
  const arm = group(box(9, 0.8, 1.2, clay(C.brass), 4.5, 0, 0));
  arm.position.set(1.6, 27, 0);
  gantry.add(arm);
  gantry.position.set(-10.6, 2.6, -3);
  s.add(gantry);
  const q = dice(2);
  for (let i = 0; i < 9; i++) {
    const p = puff(6 + q() * 4, clay(0xffffff), i + 2, 8);
    p.position.set((q() - 0.5) * 230, 60 + q() * 90, -170 - q() * 60);
    p.traverse((m) => (m.castShadow = false));
    s.add(p);
  }
  return { arm };
}
const smoke = (s, n, seed, color = 0xfffaf0) => {
  const q = dice(seed);
  const m = clay(color, { roughness: 1 });
  return Array.from({ length: n }, () => {
    const b = ball(1, m, 0, 0, 0, 16);
    s.add(b);
    return { b, a: q() * 6.283, v: 0.5 + q(), w: q(), r: 2 + q() * 3.4 };
  });
};

export default {
  seconds: 15.4,
  music: { name: 'drive' },
  words: [
    {
      at: 0.15,
      to: 3.5,
      nl: 'Je hebt negen darts nodig om van 501 naar nul te komen.',
      en: 'It takes nine darts to get from 501 to zero.',
      de: 'Man braucht neun Darts, um von 501 auf null zu kommen.',
    },
    {
      at: 6.4,
      to: 9.2,
      nl: 'Of eentje, als het echt een goeie is.',
      en: 'Or just the one, if it’s a really good one.',
      de: 'Oder nur einen, wenn es ein richtig guter ist.',
    },
    {
      at: 11.4,
      end: true,
      nl: 'Zoek die ene dart die bij jouw hand past.',
      en: 'Find that one dart that fits your hand.',
      de: 'Finde den einen Dart, der zu deiner Hand passt.',
    },
  ],
  cues: [
    { t: 0.1, name: 'blip' },
    { t: 1.15, name: 'blip' },
    { t: 2.2, name: 'blip' },
    { t: 3.25, name: 'horn' },
    { t: 3.35, name: 'rocket' },
    { t: 6.3, name: 'space' },
    { t: 7.4, name: 'whoosh' },
    { t: 9.55, name: 'burn' },
    { t: 10.55, name: 'boom' },
    { t: 10.6, name: 'thunk' },
    { t: 11.5, name: 'boing' },
    { t: 11.9, name: 'tada' },
    { t: 12.8, name: 'blip' },
  ],
  scenes: [
    {
      from: 0,
      wide: 1.08,
      drop: 0.04,
      make(s, cam) {
        const { arm } = pad(s);
        const li = light(s, {
          from: [-40, 60, 60],
          at: [0, 14, 10],
          size: 60,
          color: 0xfff0d0,
          ground: 0xc09a68,
        });
        li.key.shadow.camera.far = 260;
        const r = ship();
        s.add(r);
        const screens = digits.map((d) =>
          clay(0xffffff, { map: d(), emissive: 0xffffff, emissiveMap: d(), emissiveIntensity: 0.9 }),
        );
        const face = mesh(new THREE.PlaneGeometry(14, 7), screens[0], 0, 0, 0.62);
        const sign = group(
          brick(15.4, 8.4, 1, 0.8, clay(0x1b1c20)),
          face,
          box(1, 9, 0.8, clay(0x3a3f47), -5, -8, 0),
          box(1, 9, 0.8, clay(0x3a3f47), 5, -8, 0),
        );
        sign.position.set(8.5, 12.4, 27);
        s.add(sign);
        const fans = [-11, -5.4, 0.2].map((x, i) => {
          const b = buddy({ body: [0xf2b38a, 0x8a5a3c, 0xffd1a8][i], shirt: [C.navy, C.green, C.brass][i] });
          b.position.set(x, 0, 36 + (i % 2) * 2);
          b.scale.setScalar(0.92);
          const g = group(
            brick(1.4, 0.95, 0.3, 0.3, clay(C.black, { roughness: 0.15 }), -0.75, 0, 0),
            brick(1.4, 0.95, 0.3, 0.3, clay(C.black, { roughness: 0.15 }), 0.75, 0, 0),
            box(0.5, 0.18, 0.2, clay(C.black)),
          );
          g.position.set(0, b.userData.top - 1.45, 2.25);
          b.add(g);
          b.userData.eyes.open(0.4);
          s.add(b);
          return b;
        });
        const sm = smoke(s, 90, 5);
        const fire = [halo(0xfff0b0, 14, 0), halo(0xff9a2a, 30, 0), halo(0xff4a1a, 50, 0)];
        s.add(...fire);
        const go = 3.3;
        return (t) => {
          const n = t < 1.15 ? 0 : t < 2.2 ? 1 : t < go - 0.05 ? 2 : 3;
          face.material = screens[n];
          const since = t - [0, 1.15, 2.2, go - 0.05][n];
          sign.scale.setScalar(1 + 0.07 * Math.exp(-since * 8));
          arm.rotation.y = 1.5 * ease(part(t, 2.3, 3.1));
          const k = Math.max(0, t - go);
          const rumble = t > go - 0.3 ? 0.16 : 0;
          r.position.set(
            Math.sin(t * 71) * rumble,
            2.8 + 9 * k * k + (k > 0 ? 0.5 * k : 0),
            Math.cos(t * 63) * rumble,
          );
          fire.forEach((f, i) => {
            f.position.set(r.position.x, r.position.y - 1 - i * 2.5, 2);
            f.material.opacity =
              [0.95, 0.75, 0.4][i] * part(t, go - 0.3, go) * (0.85 + 0.15 * Math.sin(t * 60 + i));
          });
          sm.forEach(({ b, a, v, w, r: size }) => {
            const q = t - (go - 0.35) - w * 1.5;
            b.visible = q > 0;
            const d = 24 * v * (1 - Math.exp(-q * 1.6)) + 3;
            b.position.set(Math.cos(a) * d, 2 + q * 2.4 * v, Math.sin(a) * d * 0.7 + 2);
            b.scale.setScalar(size * Math.min(1.6, 0.4 + q * 1.5));
          });
          fans.forEach((b, i) => {
            const hop = t > go ? Math.abs(Math.sin(t * 7 + i)) * 0.9 : 0;
            b.position.y = hop;
            b.rotation.y = lerp(0.1 * (1 - i), 0, 0);
            const up = part(t, go, go + 0.4);
            b.userData.arm[0](-3.2, 4 + 5 * up + Math.sin(t * 11 + i) * 0.4 * up, 1);
            b.userData.arm[1](3.2, 4 + 5 * up - Math.sin(t * 11 + i) * 0.4 * up, 1);
            b.userData.say(up > 0.5 ? 1.3 : 0.5);
          });
          const up = into(part(t, go + 0.3, 6.2));
          look(
            cam,
            [6 + shiver(t, go, 0.5, 60, 0.8), lerp(9, 6, up) + shiver(t, go, 0.4, 53, 0.8), 92],
            [2, lerp(21, 58, up), 0],
            lerp(38, 46, up),
          );
        };
      },
    },
    {
      from: 6.0,
      make(s, cam) {
        sky(s, '#050814', '#122455');
        s.add(stars(1500, 900, 12, 3));
        light(s, { from: [40, 40, 50], at: [0, 0, 0], size: 50, key: 3.2, fill: 0.6, rim: 1.6 });
        const e = earth(90);
        e.position.set(-40, -120, -60);
        s.add(e, halo(0x5fb4ff, 250, 0.35).translateX(-40).translateY(-120).translateZ(-80));
        const mars = ball(17, clay(0xd9693a, { roughness: 1 }), 34, 58, -150, 60);
        s.add(mars, halo(0xff9a5a, 66, 0.3).translateX(34).translateY(58).translateZ(-160));
        const r = ship();
        const holder = group(r);
        r.position.y = -20;
        s.add(holder);
        const fire = Array.from({ length: 22 }, (_, i) => {
          const f = halo([0xfff0b0, 0xffa83a, 0xff5a1a][Math.min(2, Math.floor(i / 7))], 8, 0.9);
          s.add(f);
          return f;
        });
        const pilot = buddy({ body: 0xf2b38a, shirt: C.white });
        return (t) => {
          e.rotation.y = t * 0.05 + 1;
          const k = part(t, 0, 3.6);
          const p = new THREE.Vector3(lerp(-15, 12, ease(k)), lerp(-34, 20, ease(k)), lerp(16, -70, into(k)));
          const v = new THREE.Vector3(27, 54 - 8 * k, -12 - 70 * k).normalize();
          holder.position.copy(p);
          holder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
          r.rotation.y = t * 1.4;
          fire.forEach((f, i) => {
            f.position.copy(p).addScaledVector(v, -19 - i * 1.25);
            f.scale.setScalar((9 - i * 0.28) * (0.85 + 0.25 * Math.sin(t * 55 + i * 2)));
            f.material.opacity = 0.85 * (1 - i / 22);
          });
          pilot.visible = false;
          look(cam, [0, 0, 84], [2, 4 + 8 * ease(k), 0], 42);
        };
      },
    },
    {
      from: 9.45,
      make(s, cam) {
        sky(s, '#7a2f2a', '#f0a868');
        s.fog = new THREE.Fog(0xe0945c, 70, 240);
        light(s, {
          from: [-24, 42, 36],
          at: [0, 8, 0],
          size: 40,
          key: 2.9,
          color: 0xffe0c0,
          ground: 0x9a4a2a,
          sky: 0xffc9a0,
        });
        const red = clay(0xc9582f, { roughness: 1 }),
          dark = clay(0xa8431f, { roughness: 1 });
        s.add(ball(400, red, 0, -400, 0, 120));
        const q = dice(17);
        for (let i = 0; i < 26; i++) {
          const b = ball(
            1.5 + q() * 5,
            q() > 0.5 ? red : dark,
            (i % 2 ? 1 : -1) * (13 + q() * 46),
            0.4,
            -12 - q() * 70,
            10,
          );
          b.scale.y = 0.6 + q() * 0.7;
          s.add(b);
        }
        for (const [x, z, k] of [
          [-13, 8, 1],
          [15, 14, 0.8],
          [11, -16, 1.4],
        ]) {
          const c = mesh(new THREE.TorusGeometry(4 * k, 0.8 * k, 14, 40), dark, x, 0, z);
          c.rotation.x = Math.PI / 2;
          c.scale.z = 0.7;
          s.add(c);
        }
        for (const [x, y, r2] of [
          [-24, 74, 2.6],
          [20, 88, 1.7],
        ])
          s.add(ball(r2, clay(0xf6e2cc, { fog: false }), x, y, -160, 24));
        const r = ship();
        const hang = group(r);
        r.rotation.z = Math.PI;
        r.position.y = 37;
        r.scale.setScalar(0.94);
        s.add(hang);
        const hot = [halo(0xffe08a, 16, 0.9), halo(0xff7a2a, 34, 0.7)];
        s.add(...hot);
        const dust = smoke(s, 70, 9, 0xe08a58);
        const ring = mesh(new THREE.TorusGeometry(6.5, 1.5, 16, 50), dark);
        ring.rotation.x = Math.PI / 2;
        s.add(ring);
        // Someone lives here.
        const local = group();
        const skin = clay(0x9be27c, { roughness: 0.45 });
        const e = eyes({ r: 0.95, gap: 1.05 });
        e.position.set(0, 3.6, 1.5);
        local.add(
          pill(2, 1.6, skin, 0, 2.2, 0),
          e,
          ...[-1, 1].flatMap((x) => [
            tube(0.12, 0.12, 1.6, skin, x * 0.9, 5.6, 0, 10),
            ball(0.34, glow(0xffe066, 1.2), x * 0.9, 6.5, 0, 12),
          ]),
        );
        const m = new THREE.Group();
        m.position.set(0, 2.2, 1.98);
        local.add(m);
        const lip = (g) =>
          redo(m, () => {
            const o = ball(0.5, clay(0x2f4a22), 0, 0, 0, 16);
            o.scale.set(g > 0.5 ? 1 : 1.7, g > 0.5 ? 1.2 : 0.35, 0.3);
            return o;
          });
        s.add(local);
        const flag = group(
          tube(0.14, 0.14, 7, clay(0xffffff), 0, 3.5, 0, 10),
          box(4.6, 3, 0.1, clay(C.cream), 2.4, 5.4, 0),
          board({ r: 1.2 }),
        );
        flag.children[2].position.set(2.4, 5.4, 0.1);
        flag.children[2].children[1].visible = false;
        s.add(flag);
        const hit = 1.1;
        return (t) => {
          const k = part(t, 0, hit);
          const y = lerp(95, -4.6, k);
          hang.position.set(lerp(12, 0, k), y, 0);
          hang.rotation.z = lerp(-0.12, 0.12, k) + (t > hit ? shiver(t, hit, 0.12, 32, 3.4) : 0);
          hot.forEach(
            (h, i) => (
              h.position.set(lerp(12, 0, k), y + 2 + i * 2, 2),
              (h.material.opacity =
                (1 - part(t, hit, hit + 0.25)) * [0.9, 0.7][i] * (0.85 + 0.15 * Math.sin(t * 60)))
            ),
          );
          ring.scale.setScalar(0.001 + out(part(t, hit, hit + 0.25)));
          dust.forEach(({ b, a, v, w, r: size }) => {
            const q2 = t - hit - w * 0.12;
            b.visible = q2 > 0 && q2 < 2.4;
            const d = 5 + 19 * v * (1 - Math.exp(-q2 * 2.4));
            b.position.set(
              Math.cos(a) * d,
              0.6 + v * 6 * q2 * Math.exp(-q2 * 0.9),
              Math.sin(a) * d * 0.8 + 3,
            );
            b.scale.setScalar(Math.max(0.001, size * 0.42 * (0.4 + q2) * (1 - part(q2, 1.1, 2.4))));
          });
          const pop = out(part(t, 2.0, 2.35)),
            j = Math.abs(Math.sin(Math.max(0, t - 2.5) * 5));
          local.position.set(9, lerp(-7.5, 0, pop) + (t > 3 ? j * 1.2 : 0), 14);
          local.rotation.y = track(t, [
            [0, -0.6],
            [2.4, -0.6],
            [2.9, 0],
            [99, 0],
          ]);
          e.userData.look(
            track(t, [
              [0, -1],
              [2.5, -1],
              [2.9, 0],
              [99, 0],
            ]),
            track(t, [
              [0, 0.8],
              [2.5, 0.8],
              [2.9, 0],
              [99, 0],
            ]),
          );
          e.userData.open(t < 2.9 ? 1.15 : blink(t, 2, 0.6));
          lip(t < 3 ? 1 : 0);
          const fl = out(part(t, 2.5, 2.8));
          flag.position.set(-9.5, lerp(-9, 0, fl), 13);
          flag.rotation.z = 0.06 * Math.sin(t * 5);
          const back = ease(part(t, 1.5, 2.2));
          look(
            cam,
            [shiver(t, hit, 1, 40, 4), 12 + shiver(t, hit, 0.8, 47, 4), 74],
            [0, lerp(19.5, 26, back), 0],
            lerp(41, 53, back),
          );
        };
      },
    },
  ],
};
