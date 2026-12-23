/** One throw at night, in lights. */
import {
  THREE,
  canvasTexture,
  dart,
  dice,
  ease,
  group,
  into,
  lerp,
  light,
  look,
  out,
  part,
  shiver,
  sky,
  stars,
} from '../kit.js';
import { halo } from '../props.js';

const PINK = 0xff3d9a,
  CYAN = 0x35e6ff,
  GREEN = 0x3dffa0,
  GOLD = 0xffd23d;
const lineMat = (color, opacity = 1) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: true,
    side: THREE.DoubleSide,
  });
/** A tube of light: a bright core in a wide faint coat. */
const neon = (geo, wide, color) =>
  group(
    new THREE.Mesh(geo(1), lineMat(0xffffff, 0.9)),
    new THREE.Mesh(geo(2.4), lineMat(color, 0.75)),
    new THREE.Mesh(geo(wide), lineMat(color, 0.16)),
  );
const hoop = (r, w, color) => neon((k) => new THREE.TorusGeometry(r, w * k, 8, 72), 7, color);
const HIT = 6.0;
const BEAT = 60 / 112;

export default {
  seconds: 11.6,
  music: { name: 'night', drop: HIT },
  words: [
    {
      at: 0.4,
      to: 5.2,
      nl: 'Zo voelt het als een dart echt bij je past.',
      en: 'This is how it feels when a dart really fits you.',
      de: 'So fühlt es sich an, wenn ein Dart wirklich zu dir passt.',
    },
    {
      at: 7.0,
      end: true,
      nl: 'Zoek de darts die bij jouw hand passen.',
      en: 'Find the darts that fit your hand.',
      de: 'Finde die Darts, die zu deiner Hand passen.',
    },
  ],
  cues: [
    { t: 0.05, name: 'swish' },
    { t: 4.9, name: 'riser' },
    { t: HIT, name: 'boom' },
    { t: HIT, name: 'thunk' },
  ],
  scenes: [
    {
      from: 0,
      make(s, cam) {
        sky(s, '#060214', '#3a0f55');
        s.fog = new THREE.Fog(0x2a0b46, 60, 330);
        s.add(stars(900, 900, 5, 3));
        light(s, {
          from: [-10, 20, 20],
          at: [0, 0, 0],
          size: 14,
          key: 2.2,
          color: 0xffb0e0,
          fill: 1.2,
          sky: 0x9a6bff,
          ground: 0xff4aa8,
          rim: 3.4,
          rimColor: CYAN,
        });
        // The floor: a grid that rushes past.
        const grid = canvasTexture(256, 256, (g, w) => {
          g.fillStyle = '#0a0322';
          g.fillRect(0, 0, w, w);
          for (const [lw, a] of [
            [22, 0.14],
            [11, 0.3],
            [4, 1],
          ]) {
            g.strokeStyle = `rgba(255,70,190,${a})`;
            g.lineWidth = lw;
            g.strokeRect(0, 0, w, w);
          }
        });
        grid.wrapS = grid.wrapT = THREE.RepeatWrapping;
        grid.repeat.set(70, 90);
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(560, 720),
          new THREE.MeshBasicMaterial({ map: grid }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -11, -250);
        s.add(floor);
        const q = dice(6);
        for (const side of [-1, 1])
          for (let i = 0; i < 16; i++) {
            const h = 14 + q() * 30;
            const g = new THREE.ConeGeometry(16 + q() * 12, h, 5, 1);
            const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x14063a }));
            m.add(
              new THREE.LineSegments(
                new THREE.EdgesGeometry(g),
                new THREE.LineBasicMaterial({ color: i % 2 ? CYAN : PINK }),
              ),
            );
            m.position.set(side * (62 + q() * 34), -11 + h / 2, 30 - i * 24);
            m.rotation.y = q() * 3;
            s.add(m);
          }
        // Far off, where the sun should be: a board of light.
        const target = new THREE.Group();
        const R = 34;
        const sun = canvasTexture(1024, 1024, (g, w) => {
          const c = w / 2;
          for (let i = 0; i < 20; i++) {
            const a = ((i - 0.5) * Math.PI) / 10 - Math.PI / 2;
            for (const [r1, r2, x, y] of [
              [0.08, 0.96, '#2a0a4a', '#ffb347'],
              [0.54, 0.62, '#35e6ff', '#ff3d9a'],
              [0.88, 0.96, '#35e6ff', '#ff3d9a'],
            ]) {
              g.beginPath();
              g.arc(c, c, r1 * c, a, a + Math.PI / 10);
              g.arc(c, c, r2 * c, a + Math.PI / 10, a, true);
              g.fillStyle = i % 2 ? y : x;
              g.fill();
            }
          }
          g.beginPath();
          g.arc(c, c, 0.085 * c, 0, 7);
          g.fillStyle = '#3dffa0';
          g.fill();
          g.beginPath();
          g.arc(c, c, 0.04 * c, 0, 7);
          g.fillStyle = '#ffffff';
          g.fill();
          g.globalCompositeOperation = 'source-atop';
          const k = g.createLinearGradient(0, 0, 0, w);
          k.addColorStop(0, 'rgba(255,214,61,.35)');
          k.addColorStop(1, 'rgba(255,40,150,.45)');
          g.fillStyle = k;
          g.fillRect(0, 0, w, w);
        });
        const face = new THREE.Mesh(
          new THREE.CircleGeometry(R, 90),
          new THREE.MeshBasicMaterial({ map: sun, transparent: true, fog: false }),
        );
        target.add(face, hoop(R * 1.01, 0.32, GOLD));
        target.traverse((m) => m.material && (m.material.fog = false));
        const flare = halo(0xff7ac0, 150, 0.4);
        flare.position.z = -4;
        target.add(flare);
        target.position.set(0, 17, -430);
        s.add(target);
        const hoops = Array.from({ length: 24 }, (_, i) => {
          const h = hoop(9.5, 0.12, [PINK, CYAN, GREEN, GOLD][i % 4]);
          s.add(h);
          return h;
        });
        const d = dart({ flight: PINK, barrel: 0xd9e2f0, fat: 1.35 });
        d.scale.setScalar(4.2);
        s.add(d);
        const wake = [0, 1, 2, 3].map((i) => {
          const m = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.02, 34, 8),
            lineMat([PINK, CYAN, PINK, CYAN][i], 0.85),
          );
          const g = group(m);
          m.rotation.x = Math.PI / 2;
          s.add(g);
          return m;
        });
        const streaks = Array.from({ length: 70 }, () => {
          const m = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.06, 9 + q() * 12),
            lineMat([PINK, CYAN, 0xffffff][Math.floor(q() * 3)], 0.6),
          );
          s.add(m);
          return { m, a: q() * 6.283, r: 12 + q() * 34, z: q() * 260 };
        });
        const blast = Array.from({ length: 5 }, (_, i) => {
          const h = hoop(1, 0.012, [0xffffff, PINK, CYAN, GOLD, GREEN][i]);
          h.traverse((m) => m.material && (m.material.fog = false));
          s.add(h);
          return h;
        });
        const sparks = Array.from({ length: 90 }, () => {
          const h = halo([PINK, CYAN, GOLD, GREEN][Math.floor(q() * 4)], 3, 0);
          s.add(h);
          return { h, a: q() * 6.283, v: 12 + q() * 46, w: q() * 10 };
        });
        const flash = halo(0xffffff, 200, 0);
        s.add(flash);
        return (t) => {
          const near = part(t, 3.6, HIT);
          const gone = t >= HIT;
          const run = t < HIT ? t * 95 : HIT * 95;
          const tz = lerp(-430, -52, into(near));
          target.position.set(0, lerp(17, 6, ease(near)), tz);
          target.rotation.z = shiver(t, HIT, 0.05, 40, 4);
          const pulse = Math.exp(-((t % BEAT) / BEAT) * 4);
          face.scale.setScalar(1 + 0.02 * pulse);
          grid.offset.y = run / 8;
          hoops.forEach((h, i) => {
            const z = 40 - ((i * 26 + 624 - (run % 624)) % 624);
            h.position.set(Math.sin((z - run) * 0.012) * 3, Math.cos((z - run) * 0.017) * 2, z);
            h.scale.setScalar(1 + 0.05 * pulse);
            h.rotation.z = z * 0.02;
            h.visible = !gone && z > tz + 14;
          });
          const sway = 1 - near;
          const p = new THREE.Vector3(
            Math.sin(t * 1.7) * 2.2 * sway,
            Math.cos(t * 1.3) * 1.4 * sway + lerp(0, 6, ease(near)),
            0,
          );
          if (gone) p.z = tz + 0.3;
          else p.z = lerp(0, tz + 0.3, into(part(t, HIT - 0.42, HIT)));
          d.scale.setScalar(gone ? 7.5 : lerp(4.2, 7.5, into(near)));
          d.position.copy(p);
          d.rotation.set(
            Math.sin(t * 1.3) * 0.05 * sway + shiver(t, HIT, 0.14, 55, 6),
            Math.PI + Math.cos(t * 1.7) * 0.08 * sway,
            0,
          );
          d.userData.spin.rotation.z = gone ? HIT * 9 : t * 9;
          wake.forEach((m, i) => {
            const a = d.userData.spin.rotation.z + (i * Math.PI) / 2 + Math.PI / 4;
            m.parent.position.set(p.x - Math.cos(a) * 1.7, p.y + Math.sin(a) * 1.7, p.z + 25);
            m.visible = !gone;
          });
          streaks.forEach(({ m, a, r, z }) => {
            m.position.set(
              Math.cos(a) * r,
              Math.max(-9, Math.sin(a) * r),
              40 - ((z + 260 - ((run * 1.4) % 260)) % 260),
            );
            m.visible = !gone;
          });
          const k = t - HIT;
          blast.forEach((h, i) => {
            const q2 = Math.max(0, k - i * 0.09);
            h.visible = q2 > 0 && q2 < 1.6;
            h.position.set(0, 6, tz + 1 + i * 0.2);
            h.scale.setScalar(2 + 70 * (1 - Math.exp(-q2 * 2.2)));
            h.children.forEach(
              (m, j) => (m.material.opacity = [0.9, 0.75, 0.16][j] * (1 - part(q2, 0.3, 1.6))),
            );
          });
          sparks.forEach(({ h, a, v, w }) => {
            h.visible = k > 0;
            const r = v * (1 - Math.exp(-Math.max(0, k) * 1.9));
            h.position.set(
              Math.cos(a) * r,
              6 + Math.sin(a) * r - 3 * Math.max(0, k) ** 2,
              tz + 3 + w * Math.max(0, k),
            );
            h.material.opacity = 0.95 * (1 - part(k, 0.6, 3.4)) * (0.6 + 0.4 * Math.sin(k * 30 + a * 9));
          });
          flash.position.set(0, 6, tz + 8);
          flash.material.opacity = k > 0 ? Math.exp(-k * 7) : 0;
          flare.material.opacity = 0.35 + 0.15 * pulse;
          const wide = gone ? out(part(k, 0.15, 3.2)) : 0;
          const cz = gone ? lerp(6, 46, wide) : lerp(27, 6, into(part(t, HIT - 0.5, HIT)));
          look(
            cam,
            [
              Math.sin(t * 0.9) * 3 * sway + 17 * wide + shiver(t, HIT, 1.2, 50, 5),
              3.4 + 2.6 * ease(near) + shiver(t, HIT, 1, 43, 5),
              cz,
            ],
            [0, lerp(3.2, 9, ease(near)) + 10 * wide, -60],
            lerp(52, 62, 0.5 + 0.5 * Math.sin(t * 0.6)) + (gone ? 0 : 14 * into(near)),
            Math.sin(t * 0.8) * 0.09 * sway,
          );
        };
      },
    },
  ],
};
