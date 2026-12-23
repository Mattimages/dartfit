/** Two million years of throwing things. */
import {
  C,
  THREE,
  ball,
  blink,
  box,
  brick,
  buddy,
  canvasTexture,
  clay,
  curve,
  dart,
  dice,
  ease,
  fly,
  group,
  lathe,
  lerp,
  light,
  limb,
  look,
  mesh,
  metal,
  part,
  puff,
  shiver,
  sky,
  track,
  tube,
} from '../kit.js';
import { halo, scatter } from '../props.js';
import { room } from './trex.js';

const me = (shirt) => {
  const b = buddy({ body: 0xf2b38a, shirt });
  b.scale.setScalar(1.5);
  return b;
};
/** A rough drawing of a board, burnt or painted on: rings and spokes in one colour. */
const drawn = (paper, ink) =>
  canvasTexture(1024, 1024, (g, w) => {
    const q = dice(3);
    g.fillStyle = paper;
    g.fillRect(0, 0, w, w);
    g.strokeStyle = g.fillStyle = ink;
    g.lineCap = 'round';
    for (const r of [0.42, 0.27, 0.11])
      for (let k = 0; k < 3; k++) {
        g.lineWidth = 12 + q() * 10;
        g.beginPath();
        for (let i = 0; i <= 40; i++) {
          const a = (i / 40) * 6.4,
            d = r * w * (1 + 0.03 * (q() - 0.5));
          g.lineTo(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d);
        }
        g.stroke();
      }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + 0.1;
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(w / 2 + Math.cos(a) * w * 0.12, w / 2 + Math.sin(a) * w * 0.12);
      g.lineTo(w / 2 + Math.cos(a + 0.03) * w * 0.41, w / 2 + Math.sin(a + 0.03) * w * 0.41);
      g.stroke();
    }
    g.beginPath();
    g.arc(w / 2, w / 2, w * 0.045, 0, 7);
    g.fill();
  });
const disc = (r, tex, rim, d = 0.8) => {
  const e = tube(r * 1.05, r * 1.05, d, clay(rim), 0, 0, -d / 2 - 0.02, 40);
  e.rotation.x = Math.PI / 2;
  return group(e, mesh(new THREE.CircleGeometry(r, 48), clay(0xffffff, { map: tex, roughness: 1 })));
};
const hold = (b, t, t0, at = 0) => {
  // Wind up and throw at t0; gives back where the hand is.
  const p = track(t, [
    [t0 - 1, 0],
    [t0 - 0.35, 1],
    [t0 - 0.15, 1],
    [t0 + 0.05, -1],
    [t0 + 0.5, -0.4],
    [99, -0.4],
  ]);
  const hand = [-3.4 + at, 7.6 + p * 0.9, 2.2 - p * 2.8];
  b.userData.arm[0](...hand, 1);
  b.updateMatrixWorld();
  return b.localToWorld(new THREE.Vector3(hand[0], hand[1] + 0.8, hand[2] + 0.2));
};

export default {
  seconds: 15.4,
  music: { name: 'march' },
  words: [
    {
      at: 0.15,
      to: 3.4,
      nl: 'Eerst gooiden we met stenen.',
      en: 'First, we threw rocks.',
      de: 'Erst haben wir Steine geworfen.',
    },
    {
      at: 3.9,
      to: 7.0,
      nl: 'Toen gooiden we met bijlen.',
      en: 'Then we threw axes.',
      de: 'Dann haben wir Äxte geworfen.',
    },
    {
      at: 7.5,
      to: 10.7,
      nl: 'En nu gooi jij met de oude darts van je zwager.',
      en: 'And now you’re throwing your brother-in-law’s old darts.',
      de: 'Und jetzt wirfst du mit den alten Darts von deinem Schwager.',
    },
    {
      at: 11.3,
      end: true,
      nl: 'Dat kan beter. Zoek de darts die bij jouw hand passen.',
      en: 'You can do better. Find the darts that fit your hand.',
      de: 'Das geht besser. Finde die Darts, die zu deiner Hand passen.',
    },
  ],
  cues: [
    { t: 0.2, name: 'drop' },
    { t: 1.55, name: 'grunt' },
    { t: 1.6, name: 'swish' },
    { t: 2.0, name: 'thunk' },
    { t: 2.45, name: 'boing' },
    { t: 2.6, name: 'grunt' },
    { t: 5.1, name: 'growl' },
    { t: 5.25, name: 'whoosh' },
    { t: 5.75, name: 'crash' },
    { t: 6.4, name: 'creak' },
    { t: 8.95, name: 'swish' },
    { t: 9.3, name: 'tap' },
    { t: 9.55, name: 'drop' },
    { t: 9.9, name: 'clink' },
    { t: 10.4, name: 'hmm' },
    { t: 11.35, name: 'tada' },
    { t: 12.0, name: 'cheer' },
  ],
  scenes: [
    {
      from: 0,
      make(s, cam) {
        sky(s, '#7fc4d8', '#f6d9a0');
        s.fog = new THREE.Fog(0xf0d6a4, 60, 170);
        light(s, { from: [-16, 34, 34], at: [0, 9, 8], size: 28, color: 0xffecc8, ground: 0xc09060 });
        const ground = mesh(new THREE.CircleGeometry(200, 60), clay(0xd9a765));
        ground.rotation.x = -Math.PI / 2;
        const rock = clay(0xa9805a, { roughness: 1 });
        const cliff = group();
        const q = dice(14);
        for (let i = 0; i < 16; i++) {
          const b = ball(7 + q() * 5, rock, (q() - 0.5) * 34, 4 + q() * 22, -9 - q() * 4, 9);
          b.rotation.set(q() * 3, q() * 3, 0);
          cliff.add(b);
        }
        const volcano = lathe(
          [
            [26, 0],
            [14, 16],
            [6, 30],
            [3.4, 30],
            [0, 26],
          ],
          clay(0x8c5a4a),
          24,
        );
        volcano.position.set(-42, 0, -110);
        const smoke = Array.from({ length: 6 }, (_, i) => {
          const p = puff(3, clay(0xfff4e4), i + 1);
          s.add(p);
          return p;
        });
        const target = disc(4.6, drawn('#c39a6c', '#7a2c1a'), 0x9b7450, 1.6);
        target.position.set(1.2, 17, 1.4);
        s.add(ground, cliff, volcano, target);
        const b = me(0xc98a3f);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * 6.28;
          b.add(ball(0.34, clay(0x5a3520), Math.cos(a) * 2.08, 2.6 + (i % 3) * 0.9, Math.sin(a) * 2.08, 10));
        }
        const hair = clay(0x4a2b1a);
        for (let i = 0; i < 12; i++)
          b.add(
            limb(
              [
                [0, 8.7, 0],
                [Math.cos(i * 0.52) * 1.5, 9.6, Math.sin(i * 0.52) * 1.5],
                [Math.cos(i * 0.52) * 2.5, 8.2 + (i % 2) * 0.7, Math.sin(i * 0.52) * 2.5],
              ],
              0.6,
              0.2,
              hair,
              8,
            ),
          );
        b.position.set(-2.9, 0, 22);
        s.add(b);
        const stone = ball(1.25, clay(0x8f949c, { roughness: 1 }), 0, 0, 0, 8);
        s.add(stone);
        const hit = 2.0,
          bonk = 2.45;
        return (t) => {
          smoke.forEach((p, i) => {
            const k = (t * 0.16 + i / 6) % 1;
            p.position.set(-42 + k * 12, 32 + k * 30, -110);
            p.scale.setScalar(0.6 + k * 2.2);
          });
          const w = hold(b, t, 1.6);
          const h = b.position;
          if (t < 1.6) stone.position.copy(w).add(new THREE.Vector3(0, 0.9, 0));
          else if (t < hit)
            stone.position.lerpVectors(
              new THREE.Vector3(1.8, 14.5, 18),
              new THREE.Vector3(1.2, 17, 2.6),
              part(t, 1.6, hit),
            );
          else if (t < bonk) {
            // Straight back where it came from.
            const k = part(t, hit, bonk);
            stone.position.set(
              lerp(1.2, h.x, k),
              lerp(17, 13.9, k) + 9 * k * (1 - k),
              lerp(2.6, h.z - 0.6, k),
            );
          } else {
            const k = t - bonk;
            stone.position.set(
              h.x - 7 * Math.min(k, 0.75),
              Math.max(1.1, 13.9 + 6 * k - 34 * k * k),
              h.z + 1 - 3 * Math.min(k, 0.75),
            );
          }
          stone.rotation.set(t * 7, t * 5, 0);
          target.rotation.z = shiver(t, hit, 0.05, 40, 6);
          const flat = t > bonk ? Math.exp(-(t - bonk) * 5) : 0;
          b.scale.set(1.5 * (1 + 0.2 * flat), 1.5 * (1 - 0.28 * flat), 1.5 * (1 + 0.2 * flat));
          const turn = ease(part(t, bonk + 0.25, bonk + 0.65));
          b.rotation.set(
            0,
            Math.PI - 2.85 * turn,
            t > bonk ? Math.sin((t - bonk) * 9) * 0.14 * Math.exp(-(t - bonk)) : 0,
          );
          b.userData.eyes.open(turn > 0.5 ? 0.62 : 1);
          b.userData.eyes.look(turn > 0.5 ? Math.sin(t * 9) : 0, turn > 0.5 ? Math.cos(t * 9) : 0);
          b.userData.say(-0.8);
          if (turn > 0) b.userData.arm[0](lerp(-3.4, -1.4, turn), lerp(7.6, 9.6, turn), 1.2, 1.6);
          look(cam, [6, 17, 58], [0.2, 14.8, 0], 38);
        };
      },
    },
    {
      from: 3.75,
      make(s, cam) {
        sky(s, '#6d8fb0', '#dfe6e3');
        s.fog = new THREE.Fog(0xc9d6d8, 70, 190);
        light(s, { from: [-16, 34, 34], at: [0, 9, 8], size: 28, color: 0xfff4e0, ground: 0x6a7a55 });
        const ground = mesh(new THREE.CircleGeometry(200, 60), clay(0x6fa05a));
        ground.rotation.x = -Math.PI / 2;
        s.add(ground);
        const pine = () => {
          const g = group(tube(0.5, 0.7, 3, clay(0x6b4429), 0, 1.5, 0, 10));
          for (let i = 0; i < 3; i++) {
            const c = lathe(
              [
                [0, 5],
                [3 - i * 0.7, 0],
                [0, 0],
              ],
              clay(0x2f6b4a),
              12,
            );
            c.position.y = 2.4 + i * 2.6;
            g.add(c);
          }
          return g;
        };
        s.add(scatter(24, pine, (q, i) => [(i % 2 ? 1 : -1) * (7 + q() * 40), 0, -14 - q() * 50], 4));
        const sail = group(
          limb(
            [
              [-9, 4, 0],
              [-5, 0.8, 0],
              [5, 0.8, 0],
              [9, 5, 0],
            ],
            1,
            0.6,
            clay(0x7a4a2c),
            30,
          ),
          tube(0.3, 0.35, 15, clay(0x5d361e), 0, 8, 0),
          box(9, 7.5, 0.3, clay(0xfff3e0), 0, 11, 0),
          ...[-3, 0, 3].map((x) => box(1.5, 7.5, 0.34, clay(C.red), x, 11, 0)),
        );
        sail.position.set(-20, 0, -46);
        s.add(sail);
        const wood = canvasTexture(512, 512, (g, w) => {
          g.drawImage(drawn('#c08a55', '#5a2f18').image, 0, 0, w, w);
          g.fillStyle = 'rgba(60,30,10,.5)';
          for (let i = 1; i < 6; i++) g.fillRect((i * w) / 6, 0, 4, w);
        });
        const halves = [0, 1].map((i) => {
          const f = mesh(
            new THREE.CircleGeometry(4.8, 40, Math.PI / 2 + i * Math.PI, Math.PI),
            clay(0xffffff, { map: wood }),
          );
          const e = mesh(
            new THREE.CylinderGeometry(5, 5, 1.2, 40, 1, false, i ? 0 : Math.PI, Math.PI),
            clay(0x7a4a2c, { side: THREE.DoubleSide }),
          );
          e.rotation.x = Math.PI / 2;
          e.position.z = -0.62;
          return group(f, e);
        });
        const target = group(...halves);
        target.position.set(1.2, 16.5, 0.6);
        const legs = group(
          brick(1, 13, 1, 0.2, clay(0x6b4429), -3, 6, 0),
          brick(1, 13, 1, 0.2, clay(0x6b4429), 3, 6, 0),
        );
        legs.position.set(1.2, 0, -1.2);
        s.add(target, legs);
        const b = me(0x6b4a34);
        const helm = lathe(
          [
            [2.25, 0],
            [2.2, 0.8],
            [1.6, 1.8],
            [0, 2.4],
          ],
          metal(0xaab4bd, 0.4),
          36,
        );
        helm.position.y = 7.5;
        const beard = ball(1.75, clay(0xd9762b), 0, 5.4, 1.05, 24);
        beard.scale.set(1, 1.05, 0.72);
        b.add(
          helm,
          beard,
          ...[-1, 1].map((q) =>
            limb(
              [
                [q * 2, 8.4, 0],
                [q * 3.6, 8.9, 0],
                [q * 3.7, 10.9, 0],
              ],
              0.55,
              0.12,
              clay(0xf6e4bd),
              14,
            ),
          ),
        );
        b.position.set(-2.9, 0, 22);
        s.add(b);
        const blade = new THREE.Shape();
        blade.moveTo(0, 0.7);
        blade.bezierCurveTo(1, 0.8, 1.7, 1.6, 2.3, 2);
        blade.bezierCurveTo(2.9, 0.8, 2.9, -0.8, 2.3, -2);
        blade.bezierCurveTo(1.7, -1.6, 1, -0.8, 0, -0.7);
        const axe = group(
          tube(0.24, 0.28, 7, clay(0x8a5532), 0, -2.4, 0),
          mesh(
            new THREE.ExtrudeGeometry(blade, {
              depth: 0.34,
              bevelSize: 0.1,
              bevelThickness: 0.1,
              bevelSegments: 2,
            }),
            metal(0xb9c2ca, 0.35),
            0,
            0,
            -0.17,
          ),
        );
        axe.scale.setScalar(1.15);
        s.add(axe);
        const hit = 2.0;
        return (t) => {
          const w = hold(b, t, 1.5);
          if (t < 1.5) {
            axe.position.copy(w).add(new THREE.Vector3(0, 2.6, 0));
            axe.rotation.set(0, Math.PI / 2, 0);
          } else {
            const k = part(t, 1.5, hit);
            axe.position.set(lerp(2, 1.2, k), lerp(16, 17.4, k) + 5 * k * (1 - k), lerp(18, 3.2, k));
            axe.rotation.set(0, Math.PI / 2, 0);
            axe.rotateZ(k < 1 ? -k * 12.566 - 0.4 : -0.4 + shiver(t, hit, 0.1, 50, 8));
          }
          // It lands, waits a moment, and the whole thing falls apart.
          const fall = into2(part(t, hit + 0.55, hit + 1.05));
          halves[0].position.set(-fall * 3.4, -fall * 11, fall * 2);
          halves[0].rotation.z = fall * 1.0;
          halves[1].position.set(fall * 3.4, -fall * 11, fall * 2);
          halves[1].rotation.z = -fall * 1.0;
          const crack = part(t, hit, hit + 0.05) * (1 - fall) * 0.14;
          halves[0].position.x -= crack;
          halves[1].position.x += crack;
          if (fall > 0) axe.position.y = 17.4 - 15.4 * fall;
          target.position.x = 1.2 + shiver(t, hit, 0.3, 45, 7);
          const turn = ease(part(t, hit + 1.05, hit + 1.4));
          b.rotation.y = Math.PI - 2.85 * turn;
          b.userData.eyes.look(0, 0);
          b.userData.eyes.open(blink(t, 1.4, 0.35));
          look(cam, [6 + shiver(t, hit, 0.3), 17 + shiver(t, hit, 0.3, 47), 58], [0.2, 14.8, 0], 38);
        };
      },
    },
    {
      from: 7.4,
      make(s, cam) {
        const p = room(s);
        light(s, { from: [10, 34, 34], at: [0, 9, 14], size: 28 });
        const b = me(C.navy);
        b.position.set(-2.9, 0, 22);
        s.add(b);
        // Bent, taped up, and a flight with a bite out of it.
        const d = dart({ flight: 0xb9a06a, barrel: 0x8d6f4e, fat: 1.5 });
        const sp = d.userData.spin;
        sp.children[0].rotation.z = 0.5;
        sp.children[sp.children.length - 1].visible = false;
        sp.children[sp.children.length - 2].rotation.x = 0.4;
        const tape = tube(0.2, 0.2, 0.3, clay(0xd8dfe3), 0, 0, -0.75, 18);
        tape.rotation.x = Math.PI / 2;
        sp.add(tape);
        d.scale.setScalar(1.7);
        s.add(d);
        p.userData.board.position.x = 1.2;
        p.children[p.children.length - 2].position.x = 1.2;
        const hit = 1.95;
        return (t) => {
          const w = hold(b, t, 1.5);
          if (t < 1.5) {
            d.position.copy(w).add(new THREE.Vector3(0, 0.3, -1.6));
            d.rotation.set(0.1, Math.PI, 0);
          } else if (t < hit) {
            fly(d, curve([1.8, 14, 17], [1.6, 17.6, 8], [1.3, 16, 0.5]), part(t, 1.5, hit), t * 9);
            d.rotation.z = Math.sin(t * 40) * 0.5;
          } else {
            // It touches the board, thinks about it, and drops.
            const k = Math.max(0, t - hit - 0.12);
            const y = Math.max(0.3, 16 - 40 * k * k);
            d.position.set(1.3, y, 0.7 + Math.min(k, 0.62) * 5);
            d.rotation.set(Math.min(1.5, k * 5), Math.PI + (y < 0.4 ? 0.5 : 0), 0);
          }
          const turn = ease(part(t, 2.7, 3.1));
          b.rotation.y = Math.PI - 2.85 * turn;
          b.userData.eyes.look(0, 0);
          b.userData.eyes.open(turn > 0.5 ? 0.55 : 1);
          b.userData.say(-1);
          look(cam, [6, 17, 58], [0.2, 14.8, 0], 38);
        };
      },
    },
    {
      from: 11.05,
      wide: 1.12,
      drop: 0.085,
      make(s, cam) {
        const p = room(s);
        light(s, { from: [10, 34, 34], at: [0, 9, 14], size: 28 });
        const b = me(C.green);
        b.position.set(-3.6, 0, 14);
        s.add(b);
        p.userData.board.position.x = 2.4;
        p.children[p.children.length - 2].position.x = 2.4;
        const darts = [
          [0, 0],
          [0.18, 0.1],
          [-0.16, 0.12],
        ].map(([x, y], i) => {
          const d = dart({ flight: C.brass, fat: 1.4 });
          d.scale.setScalar(1.5);
          s.add(d);
          return { d, x, y, at: 0.25 + i * 0.4 };
        });
        const shine = halo(0xffe2a0, 16, 0);
        shine.position.set(2.4, 17, 0.6);
        s.add(shine);
        return (t) => {
          darts.forEach(({ d, x, y, at }, i) => {
            const go = part(t, at - 0.24, at);
            fly(d, curve([1.4, 14, 20], [1.7, 18.4, 9], [2.4 + x, 17 + y, 0.4]), go, t * 16 * (go < 1) + i);
            d.visible = go > 0;
            if (go >= 1) d.rotation.x += shiver(t, at, 0.12, 60, 8);
          });
          shine.material.opacity = 0.35 * part(t, 1, 1.3) * (0.8 + 0.2 * Math.sin(t * 9));
          const turn = ease(part(t, 1.2, 1.6));
          b.rotation.y = Math.PI - 3.0 * turn;
          const hop = turn >= 1 ? Math.abs(Math.sin((t - 1.6) * 5)) : 0;
          b.position.y = hop * 1.4;
          b.userData.eyes.open(blink(t, 2.2, 0.6));
          b.userData.say(1.3);
          b.userData.arm[0](-4, 7.6 + hop, 1.4, 0.8);
          b.userData.arm[1](4, turn > 0.5 ? 7.6 + hop : 4, 1.4, 0.8);
          look(cam, [2, 14, 52], [0, 13.6, 0], 40);
        };
      },
    },
  ],
};
const into2 = (k) => k * k;
