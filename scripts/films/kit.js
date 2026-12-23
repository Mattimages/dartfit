/** What the films are made of: a toy world of clay and paint. One unit is about ten centimetres. */
import * as THREE from 'three';
export { THREE };

export const W = 1080;
export const H = 1920;
export const C = {
  cream: 0xf6ead7,
  green: 0x1f6b4f,
  dark: 0x12382b,
  brass: 0xe0a93b,
  red: 0xe23b35,
  navy: 0x16243d,
  sky: 0x8fd0ee,
  wood: 0xb4774a,
  plank: 0x8a5532,
  black: 0x1b1c20,
  white: 0xffffff,
  pink: 0xff9db0,
  grey: 0x9aa3ad,
  steel: 0xc9d1d9,
};

// --- time ------------------------------------------------------------------------------------------------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
/** 0 → 1 while t goes from a to b. */
export const part = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (k) => k * k * (3 - 2 * k);
export const out = (k) => 1 - (1 - k) ** 3;
export const into = (k) => k ** 3;
export const back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
/** A value that goes through [time, value] points, smoothly; values are numbers or lists. */
export function track(t, points, how = ease) {
  let i = 0;
  while (i < points.length - 2 && t > points[i + 1][0]) i++;
  const [a, va] = points[i];
  const [b, vb] = points[i + 1];
  const k = how(part(t, a, b));
  return Array.isArray(va) ? va.map((x, j) => lerp(x, vb[j], k)) : lerp(va, vb, k);
}
/** The same small numbers every time. */
export function dice(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
/** A shiver that dies out after `at`. */
export const shiver = (t, at, size = 0.2, speed = 38, fade = 7) =>
  t < at ? 0 : Math.sin((t - at) * speed) * size * Math.exp(-(t - at) * fade);

// --- material ----------------------------------------------------------------------------------------------
const mats = new Map();
export function clay(color, o = {}) {
  const key = `${color}|${JSON.stringify(o)}`;
  if (!mats.has(key))
    mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, ...o }));
  return mats.get(key);
}
export const metal = (color = C.steel, rough = 0.32) => clay(color, { metalness: 0.85, roughness: rough });
export const glow = (color, power = 1) =>
  clay(color, { emissive: color, emissiveIntensity: power, roughness: 1 });

export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const ball = (r, mat, x, y, z, seg = 40) =>
  mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat, x, y, z);
export const box = (w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
export const tube = (r1, r2, h, mat, x, y, z, seg = 36) =>
  mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
export const pill = (r, len, mat, x, y, z) => mesh(new THREE.CapsuleGeometry(r, len, 10, 28), mat, x, y, z);
export const lathe = (pts, mat, seg = 48) =>
  mesh(
    new THREE.LatheGeometry(
      pts.map((p) => new THREE.Vector2(...p)),
      seg,
    ),
    mat,
  );
/** A box with round edges. */
export function brick(w, h, d, r, mat, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape();
  const a = w / 2 - r,
    b = h / 2 - r;
  s.absarc(a, b, r, 0, Math.PI / 2);
  s.absarc(-a, b, r, Math.PI / 2, Math.PI);
  s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
  s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  const e = Math.min(r, d / 3);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d - 2 * e,
    bevelEnabled: true,
    bevelSize: e * 0.6,
    bevelThickness: e,
    bevelSegments: 4,
    curveSegments: 10,
  });
  g.translate(0, 0, -(d - 2 * e) / 2);
  return mesh(g, mat, x, y, z);
}
export function group(...kids) {
  const g = new THREE.Group();
  const all = kids.filter(Boolean);
  if (all.length) g.add(...all);
  return g;
}
/** A limb through points, thick at the start and thin at the end. Made anew when it moves. */
export function limb(points, r1, r2, mat, seg = 40) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => (Array.isArray(p) ? new THREE.Vector3(...p) : p)),
  );
  const g = new THREE.TubeGeometry(curve, seg, 1, 14, false);
  const pos = g.attributes.position;
  const v = new THREE.Vector3(),
    c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    curve.getPointAt(u, c);
    const r = lerp(r1, r2, u);
    for (let j = 0; j <= 14; j++) {
      const n = i * 15 + j;
      v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(n, v.x, v.y, v.z);
    }
  }
  const m = mesh(g, mat);
  const tip = ball(r2 * 1.02, mat, 0, 0, 0, 18);
  curve.getPointAt(1, tip.position);
  m.add(tip);
  m.userData.curve = curve;
  return m;
}
export function redo(holder, make) {
  for (const k of [...holder.children]) {
    k.traverse((x) => x.geometry?.dispose());
    holder.remove(k);
  }
  holder.add(make());
}

export function canvasTexture(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// --- darts --------------------------------------------------------------------------------------------------
/** A dart that points along +z, with its tip at the origin. About 2.2 long. */
export function dart({ flight = C.red, barrel = C.steel, stem = C.black, fat = 1 } = {}) {
  const g = new THREE.Group();
  const spin = new THREE.Group();
  const along = (m, z) => ((m.rotation.x = Math.PI / 2), (m.position.z = z), m);
  spin.add(along(tube(0.028 * fat, 0.004, 0.42, metal(0xdfe5ea, 0.25)), -0.21));
  const b = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26;
    const groove = u > 0.22 && u < 0.86 && i % 2 ? 0.87 : 1;
    b.push([
      (0.05 + 0.055 * Math.sin(Math.PI * Math.min(1, 0.18 + u * 0.95)) ** 0.7) * groove * fat,
      u * 0.82,
    ]);
  }
  const barrelMesh = lathe([[0, 0], ...b, [0, 0.82]], metal(barrel, 0.3), 28);
  barrelMesh.rotation.x = -Math.PI / 2;
  barrelMesh.position.z = -0.4;
  spin.add(barrelMesh);
  spin.add(along(tube(0.036 * fat, 0.044 * fat, 0.55, clay(stem, { roughness: 0.4 })), -1.45));
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.05, 0.3, 0.2, 0.4, 0.4, 0.42);
  s.lineTo(0.74, 0.42);
  s.bezierCurveTo(0.8, 0.42, 0.8, 0.36, 0.78, 0.3);
  s.lineTo(0.68, 0);
  const wing = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 14 });
  for (let i = 0; i < 4; i++) {
    const w = mesh(wing, clay(flight, { roughness: 0.45, side: THREE.DoubleSide }));
    const h = group(w);
    w.rotation.y = Math.PI / 2;
    h.position.z = -1.55;
    h.rotation.z = (i * Math.PI) / 2 + Math.PI / 4;
    spin.add(h);
  }
  g.add(spin);
  g.userData.spin = spin;
  return g;
}
export const aim = (o, from, to) => {
  o.position.copy(from);
  o.lookAt(to);
};
/** Fly along a curve: tip on the curve, nose first. */
export function fly(d, curve, k, spin = 0) {
  const p = curve.getPointAt(clamp(k));
  const q = curve.getTangentAt(clamp(k));
  aim(d, p, p.clone().add(q));
  d.userData.spin.rotation.z = spin;
}
export const curve = (...pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));

const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
/** Where a segment is on a board of radius 2.25: at('T20'), at('bull'). */
export function at(name) {
  if (name === 'bull') return [0, 0];
  const n = Number(name.replace(/\D/g, ''));
  const r = { T: 1.03, D: 1.66, S: 1.35 }[name[0]] ?? 1.35;
  const a = Math.PI / 2 - (ORDER.indexOf(n) * Math.PI) / 10;
  return [Math.cos(a) * r, Math.sin(a) * r];
}
let boardTex;
/** A dartboard, its face to +z at z = 0. */
export function board({ r = 2.25 } = {}) {
  boardTex ??= canvasTexture(2048, 2048, (g, w) => {
    const c = w / 2,
      R = w / 2;
    g.fillStyle = '#15161a';
    g.fillRect(0, 0, w, w);
    const ring = (r1, r2, i, col) => {
      const a = ((i - 0.5) * Math.PI) / 10 - Math.PI / 2;
      g.beginPath();
      g.arc(c, c, r1 * R, a, a + Math.PI / 10);
      g.arc(c, c, r2 * R, a + Math.PI / 10, a, true);
      g.fillStyle = col;
      g.fill();
    };
    for (let i = 0; i < 20; i++) {
      const even = i % 2 === 0;
      ring(0.07, 0.755, i, even ? '#1d1e22' : '#f0dfbd');
      ring(0.435, 0.48, i, even ? '#d8322c' : '#1d8453');
      ring(0.715, 0.76, i, even ? '#d8322c' : '#1d8453');
    }
    g.strokeStyle = '#d9dee2';
    g.lineWidth = 5;
    for (const q of [0.033, 0.07, 0.435, 0.48, 0.715, 0.76]) {
      g.beginPath();
      g.arc(c, c, q * R, 0, 7);
      if (q === 0.07) {
        g.fillStyle = '#1d8453';
        g.fill();
      }
      g.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const a = ((i - 0.5) * Math.PI) / 10;
      g.beginPath();
      g.moveTo(c + Math.sin(a) * 0.07 * R, c - Math.cos(a) * 0.07 * R);
      g.lineTo(c + Math.sin(a) * 0.76 * R, c - Math.cos(a) * 0.76 * R);
      g.stroke();
    }
    g.beginPath();
    g.arc(c, c, 0.033 * R, 0, 7);
    g.fillStyle = '#d8322c';
    g.fill();
    g.stroke();
    g.fillStyle = '#f4f1ea';
    g.font = `700 ${w * 0.062}px Geist`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    ORDER.forEach((n, i) => {
      const a = (i * Math.PI) / 10;
      g.fillText(String(n), c + Math.sin(a) * 0.875 * R, c - Math.cos(a) * 0.875 * R);
    });
  });
  const face = mesh(
    new THREE.CircleGeometry(r, 72),
    clay(0xffffff, { map: boardTex, roughness: 0.85 }),
    0,
    0,
    0.03,
  );
  const rim = tube(r * 1.015, r * 1.015, 0.36, clay(C.black), 0, 0, -0.19, 72);
  rim.rotation.x = Math.PI / 2;
  return group(face, rim);
}

// --- places ---------------------------------------------------------------------------------------------------
export function planks(w, h, color, n = 9, seed = 3) {
  const r = dice(seed);
  const c = new THREE.Color(color);
  return canvasTexture(1024, 1024, (g, s) => {
    for (let i = 0; i < n; i++) {
      const k = 0.86 + 0.24 * r();
      g.fillStyle = `#${c.clone().multiplyScalar(k).getHexString(THREE.SRGBColorSpace)}`;
      g.fillRect(0, (i * s) / n, s, s / n + 1);
      g.globalAlpha = 0.1;
      g.strokeStyle = '#000';
      for (let j = 0; j < 9; j++) {
        const y = ((i + r()) * s) / n;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(s * 0.3, y + 8 * (r() - 0.5), s * 0.6, y + 8 * (r() - 0.5), s, y);
        g.stroke();
      }
      g.globalAlpha = 0.35;
      g.fillStyle = '#000';
      g.fillRect(0, (i * s) / n - 2, s, 3);
      g.fillRect(((r() * 0.8 + 0.1) * s) | 0, (i * s) / n, 3, s / n);
      g.globalAlpha = 1;
    }
  });
}
/** A pub: floor at y = 0, back wall at z = 0 with the board on it at height 17, looking at it from +z. */
export function pub({ wall = 0x2d6b56, panel = 0x7a4a2c, boardY = 17, deep = 60, wide = 60 } = {}) {
  const g = new THREE.Group();
  const f = planks(0, 0, 0xa9693f, 10, 5);
  f.wrapS = f.wrapT = THREE.RepeatWrapping;
  f.repeat.set(3, 3);
  const floor = mesh(
    new THREE.PlaneGeometry(wide, deep),
    clay(0xffffff, { map: f, roughness: 0.6 }),
    0,
    0,
    deep / 2,
  );
  floor.rotation.x = -Math.PI / 2;
  const back = box(wide, 44, 1, clay(wall), 0, 22, -0.86);
  g.add(floor, back);
  for (let i = -6; i <= 6; i++) g.add(brick(4.5, 9.4, 0.5, 0.3, clay(panel), i * 4.8, 5, -0.2));
  g.add(box(wide, 0.7, 0.9, clay(0x5d361e), 0, 10.2, -0.05));
  const b = board();
  b.position.set(0, boardY, 0.36);
  const surround = tube(3.5, 3.5, 0.32, clay(0x17181c, { roughness: 0.9 }), 0, boardY, -0.18, 72);
  surround.rotation.x = Math.PI / 2;
  g.add(surround, b);
  // Lamps shine through walls here, or the thrower would stand in the dark.
  g.traverse((m) => (m.castShadow = false));
  b.traverse((m) => (m.castShadow = true));
  surround.castShadow = true;
  g.userData.board = b;
  return g;
}
/** A framed picture, a bottle, a lamp: things on the wall and the bar. */
export const frame = (w, h, color, inner) =>
  group(
    brick(w, h, 0.3, 0.15, clay(0x3a2417)),
    mesh(new THREE.PlaneGeometry(w * 0.84, h * 0.84), clay(color), 0, 0, 0.17),
    inner,
  );
export const glass = (h = 2, fill = 0xf0a92e) =>
  group(
    tube(0.62, 0.5, h, clay(fill, { roughness: 0.25 }), 0, h / 2, 0),
    tube(0.66, 0.62, 0.34, clay(0xfff7e6), 0, h + 0.12, 0),
    ball(0.3, clay(0xfff7e6), 0.24, h + 0.3, 0.1, 18),
    ball(0.34, clay(0xfff7e6), -0.2, h + 0.3, 0.05, 18),
  );

// --- someone ---------------------------------------------------------------------------------------------------
export function eyes({ r = 0.5, gap = 0.62, look = [0, 0], lid = 0, white = 0xffffff, ink = 0x15161a } = {}) {
  const g = new THREE.Group();
  const pupils = [],
    lids = [];
  for (const s of [-1, 1]) {
    const e = ball(r, clay(white, { roughness: 0.25 }), s * gap, 0, 0);
    const p = ball(r * 0.52, clay(ink, { roughness: 0.2 }), 0, 0, r * 0.62);
    const shine = ball(r * 0.14, glow(0xffffff, 0.9), r * 0.14, r * 0.2, r * 1.06, 12);
    const pg = group(p, shine);
    e.add(pg);
    g.add(e);
    pupils.push(pg);
    lids.push(e);
  }
  g.userData.look = (x, y) => pupils.forEach((p) => p.rotation.set(-y * 0.6, x * 0.7, 0));
  /** 1 = open, 0 = shut. */
  g.userData.open = (k) => lids.forEach((e) => (e.scale.y = Math.max(0.06, k)));
  g.userData.look(...look);
  g.userData.open(1 - lid);
  return g;
}
export const blink = (t, every = 2.7, off = 0) => {
  const k = (t + off) % every;
  return k < 0.16 ? Math.abs(k / 0.08 - 1) : 1;
};
/** A smile (or not): an arc of tube; `mood` 1 is glad, -1 is not, `gape` opens it. */
export function mouth(w = 0.7, mood = 1, color = 0x3b1720) {
  const pts = [];
  for (let i = -6; i <= 6; i++) pts.push([(i / 6) * w, mood * w * 0.45 * ((i / 6) ** 2 - 0.6), 0]);
  return limb(pts, 0.07 * (w / 0.7), 0.07 * (w / 0.7), clay(color), 24);
}
/** Somebody made of a pill with arms: the regular at the bar. */
export function buddy({ body = C.brass, shirt = C.navy, r = 2, tall = 3.6 } = {}) {
  const g = new THREE.Group();
  const skin = clay(body);
  const b = pill(r, tall, skin, 0, r + tall / 2 + 1.2, 0);
  const top = r * 2 + tall + 1.2;
  // The shirt: a cup that ends in a straight collar, well under the chin.
  const collar = top - r * 1.95;
  const cup = [];
  for (let i = 0; i <= 12; i++) {
    const q = (i / 12) * (Math.PI / 2);
    cup.push([Math.sin(q) * r * 1.04, 1.2 + r - Math.cos(q) * r * 1.04]);
  }
  const sh = lathe([...cup, [r * 1.04, collar], [r * 0.98, collar + 0.05]], clay(shirt), 48);
  const cut = tube(r * 1.06, r * 1.06, 0.22, clay(C.white), 0, collar - 0.1, 0, 48);
  const e = eyes({ r: r * 0.3, gap: r * 0.36 });
  e.position.set(0, top - r * 0.75, r * 0.82);
  const m = new THREE.Group();
  m.position.set(0, top - r * 1.36, r * 0.98);
  m.add(mouth(r * 0.36, 1));
  for (const s of [-1, 1])
    g.add(
      pill(0.42, 0.9, clay(0x26313f), s * r * 0.45, 0.85, 0),
      ball(0.62, clay(0x1a1c22), s * r * 0.45, 0.35, 0.2),
    );
  const arms = [-1, 1].map((s) => {
    const h = new THREE.Group();
    g.add(h);
    return (x, y, z, bend = 0.8) => {
      const from = [s * r * 0.95, r + tall * 0.78 + 0.6, 0];
      const mid = [(from[0] + x) / 2 + s * bend, (from[1] + y) / 2 - bend * 0.6, (from[2] + z) / 2];
      redo(h, () =>
        group(limb([from, mid, [x, y, z]], r * 0.24, r * 0.2, skin, 22), ball(r * 0.31, skin, x, y, z, 24)),
      );
    };
  });
  g.add(b, sh, cut, e, m);
  arms[0](-r * 1.5, r + 0.6, 0.4);
  arms[1](r * 1.5, r + 0.6, 0.4);
  Object.assign(g.userData, {
    eyes: e.userData,
    face: e,
    arm: arms,
    top,
    say: (mood, w = r * 0.36) => redo(m, () => mouth(w, mood)),
    gape: (k) =>
      redo(m, () => {
        const o = ball(r * 0.24, clay(0x3b1720), 0, 0, 0, 24);
        o.scale.set(1, Math.max(0.1, k) * 1.2, 0.35);
        return o;
      }),
  });
  return g;
}

export function puff(r, mat, seed = 1, n = 7) {
  const q = dice(seed);
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const b = ball(
      r * (0.5 + q() * 0.5),
      mat,
      (q() - 0.5) * r * 2.6,
      (q() - 0.35) * r * 0.9,
      (q() - 0.5) * r * 1.1,
      20,
    );
    g.add(b);
  }
  return g;
}
export function stars(n = 900, r = 400, seed = 4, size = 2.4) {
  const q = dice(seed);
  const p = [];
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(q() - 0.5, q() - 0.5, q() - 0.5)
      .normalize()
      .multiplyScalar(r * (0.8 + 0.2 * q()));
    p.push(v.x, v.y, v.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.Points(
    g,
    new THREE.PointsMaterial({ color: 0xffffff, size, sizeAttenuation: false, fog: false }),
  );
}
/** Sky as a gradient from top to bottom of the picture. */
export function sky(scene, top, bottom) {
  scene.background = canvasTexture(4, 512, (g, w, h) => {
    const k = g.createLinearGradient(0, 0, 0, h);
    k.addColorStop(0, top);
    k.addColorStop(1, bottom);
    g.fillStyle = k;
    g.fillRect(0, 0, w, h);
  });
}

// --- light and camera -------------------------------------------------------------------------------------------
/** A key light with soft shadows around `at`, a fill from the sky and a rim from behind. */
export function light(
  scene,
  {
    from = [14, 30, 26],
    at = [0, 8, 0],
    size = 26,
    key = 3,
    fill = 1.25,
    rim = 1.1,
    sky: up = 0xdfeeff,
    ground = 0x8a6a50,
    color = 0xfff0d8,
    rimColor = 0x9fd0ff,
  } = {},
) {
  const k = new THREE.DirectionalLight(color, key);
  k.position.set(...from);
  k.target.position.set(...at);
  k.castShadow = true;
  k.shadow.mapSize.set(2048, 2048);
  Object.assign(k.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 160 });
  k.shadow.radius = 5;
  k.shadow.bias = -0.0006;
  k.shadow.normalBias = 0.04;
  const h = new THREE.HemisphereLight(up, ground, fill);
  const r = new THREE.DirectionalLight(rimColor, rim);
  r.position.set(-from[0], from[1] * 0.6, -from[2]);
  scene.add(k, k.target, h, r);
  return {
    key: k,
    fill: h,
    rim: r,
    follow(x, y, z) {
      k.position.set(x + from[0] - at[0], y + from[1] - at[1], z + from[2] - at[2]);
      k.target.position.set(x, y, z);
    },
  };
}
export function look(cam, from, to, fov, roll = 0) {
  if (fov && cam.fov !== fov) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  cam.position.set(...from);
  cam.up.set(Math.sin(roll), Math.cos(roll), 0);
  cam.lookAt(...to);
}
