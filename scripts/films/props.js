/** Things that turn up in more than one film. */
import {
  C,
  THREE,
  ball,
  box,
  brick,
  buddy,
  canvasTexture,
  clay,
  dice,
  eyes,
  glow,
  group,
  lathe,
  limb,
  mesh,
  pill,
  tube,
} from './kit.js';

export function cow() {
  const g = new THREE.Group();
  const white = clay(0xfbf6ee),
    black = clay(0x26262b),
    pink = clay(0xf3a7ac),
    horn = clay(0xe9d8b0);
  g.add(brick(5.6, 3.4, 3, 1.2, white, 0, 4.2, 0));
  for (const [x, y, z, r] of [
    [-1.4, 4.9, 1.36, 1.1],
    [0.9, 4, 1.4, 0.8],
    [1.6, 5.3, 1.2, 0.8],
    [-0.3, 5.75, 0.3, 1],
  ]) {
    const s = ball(r, black, x, y, z, 20);
    s.scale.z = y > 5.5 ? 1 : 0.24;
    if (y > 5.5) s.scale.y = 0.24;
    g.add(s);
  }
  for (const x of [-1.9, 1.9])
    for (const z of [-0.9, 0.9])
      g.add(pill(0.42, 1.7, white, x, 1.6, z), tube(0.46, 0.5, 0.6, black, x, 0.35, z));
  const head = new THREE.Group();
  head.position.set(3.2, 6, 0.4);
  head.add(brick(2, 2.3, 2, 0.8, white), brick(1.9, 1.15, 1.5, 0.5, pink, 0, -0.95, 0.75));
  for (const s of [-1, 1]) {
    head.add(ball(0.14, clay(0x8a4b52), s * 0.4, -0.85, 1.52, 10));
    const ear = ball(0.55, black, s * 1.35, 0.55, 0, 16);
    ear.scale.set(1, 0.5, 0.4);
    ear.rotation.z = s * 0.3;
    const h = lathe(
      [
        [0, 0.9],
        [0.2, 0],
        [0, 0],
      ],
      horn,
      12,
    );
    h.position.set(s * 0.6, 1.1, 0);
    h.rotation.z = -s * 0.3;
    head.add(ear, h);
  }
  const e = eyes({ r: 0.42, gap: 0.5 });
  e.position.set(0, 0.45, 0.95);
  head.add(e);
  g.add(
    head,
    limb(
      [
        [-2.8, 5.2, 0],
        [-3.6, 4.4, 0],
        [-3.5, 2.7, 0.2],
      ],
      0.14,
      0.1,
      white,
      14,
    ),
    ball(0.32, black, -3.5, 2.5, 0.2, 12),
  );
  Object.assign(g.userData, { head, eyes: e.userData });
  return g;
}

export function house({ wall = 0xe9d9bd, roof = 0xb8452f, w = 16, h = 13, d = 14, lit = true } = {}) {
  const g = new THREE.Group();
  const win = lit ? glow(0xffcf6b, 1.1) : clay(0x31465e);
  g.add(box(w, h, d, clay(wall), 0, h / 2, 0));
  const s = new THREE.Shape(
    [
      [-w * 0.6, 0],
      [0, w * 0.52],
      [w * 0.6, 0],
    ].map((p) => new THREE.Vector2(...p)),
  );
  const r = mesh(
    new THREE.ExtrudeGeometry(s, { depth: d * 1.12, bevelEnabled: false }),
    clay(roof),
    0,
    h,
    -d * 0.56,
  );
  g.add(r, box(1.8, 4.4, 1.8, clay(0x8a5a43), w * 0.24, h + w * 0.42, 0));
  g.add(brick(3, 6, 0.4, 0.3, clay(0x5a3520), -w * 0.24, 3, d / 2));
  for (const [x, y] of [
    [w * 0.2, 4.6],
    [-w * 0.24, h * 0.72],
    [w * 0.2, h * 0.72],
  ])
    g.add(
      brick(3, 2.8, 0.2, 0.2, win, x, y, d / 2 + 0.05),
      box(0.18, 2.8, 0.3, clay(0xfff8ea), x, y, d / 2 + 0.15),
      box(3, 0.18, 0.3, clay(0xfff8ea), x, y, d / 2 + 0.15),
    );
  return g;
}

export function moon(r = 20, { face = false } = {}) {
  const q = dice(11);
  const tex = canvasTexture(2048, 1024, (g, w, h) => {
    g.fillStyle = '#e9e4d6';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x = q() * w,
        y = h * (0.12 + 0.76 * q()),
        s = 8 + 60 * q() ** 3;
      for (const [dx, col] of [
        [0, '#cfc8b6'],
        [-s * 0.12, '#dad4c3'],
      ]) {
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(x + dx, y + dx, s, s, 0, 0, 7);
        g.fill();
      }
    }
  });
  const m = ball(r, clay(0xffffff, { map: tex, roughness: 0.95 }), 0, 0, 0, 72);
  const g = group(m);
  if (face) {
    const e = eyes({ r: r * 0.13, gap: r * 0.3 });
    e.position.set(0, r * 0.2, r * 0.93);
    g.add(e);
    g.userData.eyes = e.userData;
  }
  return g;
}

export function earth(r = 120) {
  const q = dice(21);
  const tex = canvasTexture(2048, 1024, (g, w, h) => {
    g.fillStyle = '#2f86c9';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const x = q() * w,
        y = h * (0.15 + 0.7 * q());
      g.fillStyle = ['#4fa35a', '#6bb35c', '#d9c183'][i % 3];
      for (let j = 0; j < 16; j++) {
        g.beginPath();
        g.ellipse(x + (q() - 0.5) * 260, y + (q() - 0.5) * 130, 20 + 60 * q(), 14 + 40 * q(), q() * 3, 0, 7);
        g.fill();
      }
    }
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 90; i++) {
      const x = q() * w,
        y = q() * h;
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.ellipse(x + j * 24 * q(), y + 10 * (q() - 0.5), 26 * q() + 10, 9, 0, 0, 7);
        g.fill();
      }
    }
  });
  return ball(r, clay(0xffffff, { map: tex, roughness: 0.8 }), 0, 0, 0, 96);
}

export function astronaut() {
  const b = buddy({ body: 0xf4f6f8, shirt: 0xe7ebef, r: 2, tall: 3.4 });
  const u = b.userData;
  const helmet = ball(2.7, clay(0xffffff, { roughness: 0.2 }), 0, 7.2, -0.2, 40);
  const visor = ball(2.3, clay(0x1b2a44, { roughness: 0.08, metalness: 0.4 }), 0, 7.2, 0.75, 40);
  u.face.position.set(0, 7.5, 2.55);
  b.add(
    helmet,
    visor,
    brick(3.4, 4.4, 1.6, 0.5, clay(0xcfd6dd), 0, 4.8, -2.2),
    box(1.2, 0.8, 0.2, clay(C.red), 0.6, 4.6, 2.05),
    tube(0.09, 0.09, 1.6, clay(0x9aa3ad), 1.4, 10, 0),
    ball(0.26, glow(C.red, 1.3), 1.4, 10.9, 0, 12),
  );
  return b;
}

/** A round soft light that adds up: glows, flames, sparks. */
export function halo(color, size, power = 1) {
  const t = (halo.tex ??= canvasTexture(256, 256, (g, w) => {
    const k = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    k.addColorStop(0, 'rgba(255,255,255,1)');
    k.addColorStop(0.25, 'rgba(255,255,255,.55)');
    k.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = k;
    g.fillRect(0, 0, w, w);
  }));
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: t,
      color,
      transparent: true,
      opacity: power,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  s.scale.setScalar(size);
  return s;
}
/** A round fence of grass tufts, trees and so on: `n` copies of make() on the ground. */
export function scatter(n, make, spot, seed = 6) {
  const q = dice(seed);
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const m = make(q);
    m.position.set(...spot(q, i));
    m.rotation.y = q() * 6;
    m.scale.multiplyScalar(0.8 + 0.5 * q());
    g.add(m);
  }
  return g;
}
export const tree = (q = () => 0.5) =>
  group(
    tube(0.6, 0.8, 4, clay(0x7a4e30), 0, 2, 0, 12),
    ball(3, clay(q() > 0.5 ? 0x3f8a4a : 0x4d9a4f), 0, 6, 0, 20),
    ball(2.2, clay(0x57a656), 0.8, 8.2, 0.4, 20),
  );
