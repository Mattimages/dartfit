/** One dart, once round the moon. */
import {
  C,
  THREE,
  aim,
  ball,
  brick,
  buddy,
  clay,
  clamp,
  curve,
  dart,
  dice,
  ease,
  fly,
  group,
  into,
  lerp,
  light,
  look,
  mesh,
  part,
  puff,
  shiver,
  sky,
  stars,
  track,
} from '../kit.js';
import { astronaut, cow, earth, halo, house, moon, scatter, tree } from '../props.js';
import { room } from './trex.js';

const RED = { flight: C.red, fat: 1.5 };
const me = () => buddy({ body: 0xf2b38a, shirt: C.navy });

/** A hole knocked in a wall that faces +z: night behind it, broken edge round it. */
function hole(r = 1.7) {
  const q = dice(9);
  const pts = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 15) * Math.PI * 2,
      k = r * (i % 2 ? 0.8 : 1.15) * (0.9 + 0.2 * q());
    return new THREE.Vector2(Math.cos(a) * k, Math.sin(a) * k);
  });
  const dark = mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)), clay(0x0d1730, { roughness: 1 }));
  const edge = mesh(
    new THREE.ShapeGeometry(new THREE.Shape(pts.map((p) => p.clone().multiplyScalar(1.22)))),
    clay(0xcbb594),
  );
  edge.position.z = -0.02;
  return group(
    edge,
    dark,
    ball(0.28, clay(0xf3ecd2, { emissive: 0xf3ecd2, emissiveIntensity: 0.8 }), r * 0.25, r * 0.25, 0.01, 16),
  );
}
const rubble = (scene, n, colors, seed) => {
  const q = dice(seed);
  return Array.from({ length: n }, () => {
    const s = 0.25 + q() * 0.6;
    const m = brick(s * 1.6, s, s, 0.08, clay(colors[Math.floor(q() * colors.length)]));
    scene.add(m);
    return {
      m,
      v: [(q() - 0.5) * 13, q() * 9 + 1, q() * 13 + 3],
      w: [q() * 9, q() * 9],
      o: [(q() - 0.5) * 1.6, (q() - 0.5) * 1.6],
    };
  });
};
const scatterAt = (bits, t, [x, y, z], dir = 1, floor = 0.2) =>
  bits.forEach(({ m, v, w, o }) => {
    m.visible = t > 0;
    m.position.set(
      x + o[0] + v[0] * t,
      Math.max(floor, y + o[1] + v[1] * t - 26 * t * t),
      z + dir * v[2] * Math.min(t, 0.9),
    );
    m.rotation.set(w[0] * Math.min(t, 0.9), w[1] * Math.min(t, 0.9), 0);
  });

const night = (scene) => {
  sky(scene, '#0c1636', '#3b4a86');
  scene.add(stars(700, 500, 3, 3));
};

export default {
  seconds: 16.4,
  music: { name: 'stroll' },
  words: [
    {
      at: 0.15,
      to: 2.0,
      nl: 'Ik mikte op de bull.',
      en: 'I was aiming for the bull.',
      de: 'Ich habe auf das Bull gezielt.',
    },
    {
      at: 2.55,
      to: 4.7,
      nl: 'Dat ging een heel klein beetje mis.',
      en: 'It went a tiny bit wrong.',
      de: 'Das ging ein ganz kleines bisschen daneben.',
    },
    { at: 5.0, to: 7.2, nl: 'Geen paniek.', en: 'Don’t panic.', de: 'Keine Panik.' },
    { at: 9.6, to: 11.2, nl: 'Hij komt er al aan.', en: 'Here it comes.', de: 'Da kommt er schon.' },
    {
      at: 11.95,
      to: 13.35,
      nl: 'Precies zoals ik het bedoelde.',
      en: 'Exactly what I meant to do.',
      de: 'Genau so war das gedacht.',
    },
    {
      at: 13.5,
      end: true,
      nl: 'Het kan ook makkelijker, met darts die bij je hand passen.',
      en: 'It’s easier with darts that fit your hand.',
      de: 'Einfacher geht es mit Darts, die zu deiner Hand passen.',
    },
  ],
  cues: [
    { t: 1.1, name: 'swish' },
    { t: 1.55, name: 'crash' },
    { t: 2.7, name: 'crash' },
    { t: 2.9, name: 'whoosh' },
    { t: 3.7, name: 'moo' },
    { t: 5.0, name: 'space' },
    { t: 6.1, name: 'whoosh' },
    { t: 7.5, name: 'space' },
    { t: 8.9, name: 'whoosh' },
    { t: 9.5, name: 'burn' },
    { t: 11.4, name: 'crash' },
    { t: 11.55, name: 'thunk' },
    { t: 12.2, name: 'hmm' },
    { t: 13.6, name: 'cheer' },
  ],
  scenes: [
    {
      from: 0,
      make(s, cam) {
        room(s);
        light(s, { from: [10, 34, 34], at: [0, 9, 14], size: 28 });
        const b = me();
        b.scale.setScalar(1.5);
        b.position.set(-3.4, 0, 25);
        b.rotation.y = Math.PI;
        s.add(b);
        const d = dart(RED);
        d.scale.setScalar(1.5);
        s.add(d);
        const h = hole();
        h.position.set(8.2, 20.6, -0.3);
        s.add(h);
        const bits = rubble(s, 26, [0x2d6b56, 0xcbb594, 0xb3664a], 4);
        return (t) => {
          const p = track(t, [
            [0, 0],
            [0.75, 1],
            [0.95, 1],
            [1.12, -1],
            [1.5, -0.6],
            [2.6, -0.6],
          ]);
          const hand = [-3.2, 8 + p * 0.5, 2.2 - p * 2.4];
          b.userData.arm[0](...hand, 1);
          b.updateMatrixWorld();
          const w = b.localToWorld(new THREE.Vector3(hand[0], hand[1] + 0.3, hand[2] + 1.6));
          const go = part(t, 1.1, 1.55);
          if (go <= 0) aim(d, w, new THREE.Vector3(1.5, 18, 0));
          else fly(d, curve([1.6, 13, 18], [4.6, 18.4, 9], [8.2, 20.6, -1]), go, t * 20);
          d.visible = go < 1;
          h.visible = go >= 1;
          scatterAt(bits, t - 1.55, [8.2, 20.6, 0]);
          b.rotation.y = Math.PI - 0.5 * ease(part(t, 1.7, 2.1));
          b.rotation.x = -0.05 * p;
          const k = ease(part(t, 0.2, 2.4));
          look(
            cam,
            [lerp(7, 5, k) + shiver(t, 1.55, 0.35), lerp(17, 18, k) + shiver(t, 1.55, 0.3, 45), 60],
            [lerp(-0.3, 1, k), 14.6, 0],
            38,
          );
        };
      },
    },
    {
      from: 2.5,
      wide: 1.08,
      drop: 0.02,
      make(s, cam) {
        night(s);
        light(s, {
          from: [-20, 34, 30],
          at: [0, 8, 0],
          size: 40,
          key: 2.2,
          color: 0xbcd0ff,
          fill: 1.1,
          sky: 0x8fa6e8,
          ground: 0x2d4a3a,
          rim: 1,
        });
        const g = ball(300, clay(0x3e7a45), 0, -300, 0, 90);
        s.add(g);
        const h = house({ w: 18, h: 14 });
        h.position.set(-5, 0, -8);
        s.add(h);
        const sign = group(
          brick(7.6, 2.2, 0.5, 0.4, clay(C.green)),
          ball(0.75, clay(C.red), 0, 0, 0.25, 20),
          ball(0.35, clay(C.cream), 0, 0, 0.75, 16),
        );
        sign.position.set(-5, 8.8, -0.6);
        s.add(sign);
        const ho = hole(1.9);
        ho.position.set(-8.6, 11.6, -0.7);
        s.add(ho);
        s.add(scatter(16, tree, (q, i) => [(i % 2 ? 1 : -1) * (15 + q() * 30), -0.6, -22 - q() * 40]));
        const c = cow();
        c.scale.setScalar(1.15);
        c.position.set(2.6, -0.2, 10);
        c.rotation.y = 0.25;
        s.add(c);
        const m = moon(6);
        m.position.set(13, 60, -90);
        s.add(m, halo(0xbfd0ff, 34, 0.35).translateX(13).translateY(60).translateZ(-92));
        const d = dart(RED);
        d.scale.setScalar(2.6);
        s.add(d);
        const bits = rubble(s, 24, [0xe9d9bd, 0xcbb594, 0xb3664a], 7);
        const path = curve([-8.6, 11.6, -1], [-3, 13, 14], [3, 20, 18], [9, 40, -10], [13, 60, -86]);
        return (t) => {
          const go = part(t, 0.2, 2.35);
          d.visible = go > 0;
          ho.visible = go > 0;
          fly(d, path, into(go) * 0.35 + go * 0.65, t * 16);
          d.scale.setScalar(2.6);
          scatterAt(bits, t - 0.2, [-8.6, 11.6, 0]);
          const up = clamp((d.position.y - 10) / 26);
          c.userData.head.rotation.set(-0.75 * up, -0.35 + 0.35 * up, 0.1 * up);
          c.userData.eyes.look(-0.4 + up * 0.6, up);
          const k = ease(part(t, 0.9, 2.4));
          look(
            cam,
            [3 + shiver(t, 0.2, 0.3), 6, 52],
            [lerp(-0.5, 1.5, k), lerp(13, 21, k), 0],
            lerp(38, 44, k),
          );
        };
      },
    },
    {
      from: 4.95,
      make(s, cam) {
        sky(s, '#050814', '#0d1b3f');
        s.add(stars(1300, 800, 8, 3));
        light(s, { from: [30, 30, 40], at: [0, 0, 0], size: 40, key: 3.2, fill: 0.7, rim: 1.6 });
        const e = earth(120);
        e.position.set(0, -138, -40);
        s.add(e, halo(0x5fb4ff, 330, 0.35).translateY(-138).translateZ(-60));
        const a = astronaut();
        a.scale.setScalar(1.25);
        s.add(a);
        const d = dart(RED);
        s.add(d);
        const path = curve([-16, -24, -20], [-9, -9, 4], [-1.6, 6, 14], [6, 26, 4], [14, 50, -30]);
        return (t) => {
          e.rotation.y = 0.6 + t * 0.03;
          a.position.set(4.6, -6 + Math.sin(t * 1.4) * 0.5, 0);
          a.rotation.set(0.05, -0.35, 0.16 + 0.08 * Math.sin(t));
          const go = part(t, 0.25, 2.5);
          fly(d, path, go, t * 14);
          d.scale.setScalar(2.4);
          a.userData.eyes.look(lerp(-1, 0.5, go), lerp(-0.8, 1, go));
          a.userData.arm[0](-4 + Math.sin(t * 9) * 0.6, 8.6, 1.4);
          a.userData.arm[1](3.4, 3.6, 1);
          look(cam, [0, 1 + t, 42], [0, 0.6 + t * 1.6, 0], 42);
        };
      },
    },
    {
      from: 7.4,
      make(s, cam) {
        sky(s, '#04060f', '#0a1230');
        s.add(stars(1300, 800, 5, 3));
        light(s, { from: [-34, 26, 34], at: [0, 0, 0], size: 40, key: 3.4, fill: 0.35, rim: 0.7 });
        const m = moon(13, { face: true });
        s.add(m, halo(0xd9e2ff, 60, 0.25).translateZ(-16));
        const d = dart(RED);
        s.add(d);
        const path = curve(
          [-30, -26, 30],
          [-17, -9, 15],
          [-15, 6, -8],
          [3, 13, -19],
          [17, 7, -4],
          [12, -4, 20],
          [2, -13, 44],
        );
        return (t) => {
          const go = part(t, 0, 2.15);
          fly(d, path, go * 0.98, t * 14);
          d.scale.setScalar(3);
          const v = d.position.clone().project(cam);
          m.userData.eyes.look(clamp(v.x * 1.2, -1, 1), clamp(v.y, -1, 1));
          m.userData.eyes.open(go > 0.35 && go < 0.6 ? 0.75 : 1);
          m.rotation.z = Math.sin(t * 2) * 0.05;
          look(cam, [0, 0, 62], [0, 1, 0], 40);
        };
      },
    },
    {
      from: 9.5,
      make(s, cam) {
        sky(s, '#10245c', '#f09a5a');
        s.add(stars(400, 700, 5, 2.5));
        light(s, { from: [20, 30, 40], at: [0, 0, 0], size: 30, key: 3, rim: 2.4, rimColor: 0xff8a3a });
        const d = dart(RED);
        d.scale.setScalar(5);
        const hot = [halo(0xffe08a, 9, 0.95), halo(0xff8a2a, 17, 0.8), halo(0xff4a1a, 27, 0.4)];
        s.add(d, ...hot);
        const clouds = Array.from({ length: 16 }, (_, i) => {
          const c = puff(3.4, clay(0xffe9d6, { roughness: 1 }), i + 1);
          s.add(c);
          return c;
        });
        const sparks = Array.from({ length: 34 }, () => {
          const h = halo(0xffb25a, 1.2, 0.9);
          s.add(h);
          return h;
        });
        const q = dice(3);
        const r = sparks.map(() => [q() * 6 - 3, q(), q() * 4 - 2]);
        return (t) => {
          // It falls towards us, nose down; the clouds rush up past it.
          const j = [Math.sin(t * 41) * 0.12, Math.sin(t * 33) * 0.12];
          d.position.set(-1.6 + j[0], -5 + j[1], 0);
          d.lookAt(-4.4 + j[0], -22, 9);
          d.userData.spin.rotation.z = t * 16;
          hot.forEach(
            (h, i) => (
              h.position.set(-1.8, -5.2 + i * 0.9, 0.4),
              h.scale.setScalar([9, 17, 27][i] * (0.93 + 0.1 * Math.sin(t * 50 + i)))
            ),
          );
          clouds.forEach((c, i) =>
            c.position.set(
              ((i * 7.3) % 34) - 17,
              ((i * 9.1 + t * 74) % 90) - 45,
              i % 3 ? -14 - (i % 5) * 5 : 9,
            ),
          );
          sparks.forEach((h, i) => {
            const k = (r[i][1] + t * 1.9) % 1;
            h.position.set(-1.6 + r[i][0] * (0.3 + k), -5 + k * 24, r[i][2]);
            h.material.opacity = (1 - k) * 0.9;
          });
          look(cam, [Math.sin(t * 27) * 0.12, 0, 42], [0, 0, 0], 40);
        };
      },
    },
    {
      from: 11.25,
      wide: 1.12,
      drop: 0.085,
      make(s, cam) {
        const p = room(s);
        light(s, { from: [12, 34, 30], at: [0, 12, 6], size: 26 });
        const b = me();
        b.scale.setScalar(1.6);
        b.position.set(-2.4, 0, 8);
        s.add(b);
        const d = dart(RED);
        d.scale.setScalar(1.7);
        s.add(d);
        const bits = rubble(s, 30, [0xe9d9bd, 0xcbb594, 0x8a5532], 12);
        const dust = Array.from({ length: 7 }, (_, i) => {
          const c = puff(1, clay(0xe6dccb, { transparent: true, opacity: 0.8 }), i + 3);
          s.add(c);
          return c;
        });
        const top = p.userData.board.position;
        p.userData.board.position.x = 3.2;
        p.children[p.children.length - 2].position.x = 3.2;
        return (t) => {
          const go = part(t, 0.08, 0.3);
          fly(d, curve([9, 40, 10], [5.2, 26, 4.4], [3.2, top.y, 0.4]), into(go) * 0.4 + go * 0.6, t * 16);
          if (go >= 1) d.rotation.x += shiver(t, 0.3, 0.14, 60, 8);
          p.userData.board.rotation.z = shiver(t, 0.3, 0.03, 50, 7);
          scatterAt(bits, t - 0.1, [7, 34, 8], 0.4);
          dust.forEach((c, i) => {
            const k = part(t, 0.1, 2.2);
            c.position.set(7 + (i - 3) * 1.4, 33 - k * 12 - i, 6 + (i % 3));
            c.scale.setScalar(0.001 + Math.sin(Math.PI * k) * 1.4);
          });
          const u = b.userData;
          // He ducks, looks, and then acts as if nothing happened.
          const duck = track(t, [
            [0, 0],
            [0.12, 0],
            [0.3, 1],
            [0.7, 1],
            [1.05, 0],
            [9, 0],
          ]);
          b.scale.set(1.6 * (1 + 0.12 * duck), 1.6 * (1 - 0.2 * duck), 1.6);
          u.eyes.look(
            track(t, [
              [0, 0.2],
              [0.5, 1],
              [1.2, 1],
              [1.5, 0],
              [9, 0],
            ]),
            track(t, [
              [0, 0.6],
              [0.5, 0.3],
              [1.5, 0],
            ]),
          );
          u.eyes.open(duck > 0.4 ? 1.25 : blinkish(t));
          if (t > 0.35 && t < 1.15) u.gape(1);
          else u.say(t < 0.35 ? 0.2 : 1.1);
          const nod = Math.sin(clamp(t - 1.6, 0, 1.2) * 11) * 0.06;
          b.rotation.set(
            nod,
            track(t, [
              [0, 0.1],
              [0.5, 0.35],
              [1.2, 0.35],
              [1.6, 0],
            ]),
            0,
          );
          const hips = ease(part(t, 1.2, 1.6)),
            wave = part(t, 2.4, 2.7);
          u.arm[1](lerp(3.1, 2.3, hips), lerp(3.4, 3.7, hips), lerp(0.4, 0.9, hips), lerp(0.7, 1.5, hips));
          u.arm[0](
            lerp(-3.1, -2.3, hips) - wave * 1.4,
            lerp(3.4, 3.7, hips) + wave * 5.2 + wave * Math.sin(t * 11) * 0.3,
            lerp(0.4, 0.9, hips) + wave,
            lerp(0.7, 1.5, hips),
          );
          look(cam, [shiver(t, 0.3, 0.4), 12.6 + shiver(t, 0.3, 0.4, 47), 47], [0, 14.2, 0], 38);
        };
      },
    },
  ],
};
const blinkish = (t) => (t % 2.6 < 0.14 && t > 1 ? 0.1 : 1);
