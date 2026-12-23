/**
 * Makes apps/web/public/hand/hand.bin, the hand that holds the dart on the result page, from the generic
 * hand of @webxr-input-profiles/assets (MIT). Run: node scripts/hand-model/build.mjs <right.glb>
 *
 * In: glTF, metres, fingers down, the palm towards −x. Out: millimetres, wrist at the origin, x towards the
 * little finger, y towards the fingertips, z out of the back of the hand; seams closed, one corner per point.
 *   header  Uint16 ×4: points, triangles, joints, 0
 *   joints  Int16 ×3 (1/100 mm) each · points  Int16 ×3 (1/100 mm) each
 *   bones   Uint8 ×4 each · weights Uint8 ×4 each · corners Uint16 ×3 per triangle
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = readFileSync(process.argv[2]);
const jsonLength = file.readUInt32LE(12);
const gltf = JSON.parse(file.subarray(20, 20 + jsonLength).toString());
const bin = file.subarray(20 + jsonLength + 8);
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const read = (i) => {
  const a = gltf.accessors[i];
  const v = gltf.bufferViews[a.bufferView];
  const at = bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const n = a.count * SIZE[a.type];
  const T = { 5126: Float32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType];
  return new T(bin.buffer.slice(at, at + n * T.BYTES_PER_ELEMENT));
};
const prim = gltf.meshes[0].primitives[0];
const pos = read(prim.attributes.POSITION);
const bone = read(prim.attributes.JOINTS_0);
const weight = read(prim.attributes.WEIGHTS_0);
const index = read(prim.indices);

const wrist = gltf.nodes[0].translation;
/** glTF metres → our millimetres. */
const turn = ([x, y, z]) => [(z - wrist[2]) * 1000, -(y - wrist[1]) * 1000, (x - wrist[0]) * 1000];
const joints = gltf.skins[0].joints.map((n) => turn(gltf.nodes[n].translation));

const seen = new Map();
const points = [];
const to = [];
for (let i = 0; i < pos.length / 3; i++) {
  const p = turn(pos.subarray(3 * i, 3 * i + 3));
  const key = p.map((v) => Math.round(v * 50)).join();
  if (!seen.has(key)) {
    seen.set(key, points.length);
    points.push({ p, b: [...bone.subarray(4 * i, 4 * i + 4)], w: [...weight.subarray(4 * i, 4 * i + 4)] });
  }
  to.push(seen.get(key));
}
const corners = [];
for (let i = 0; i < index.length; i += 3) {
  const t = [to[index[i]], to[index[i + 1]], to[index[i + 2]]];
  if (new Set(t).size === 3) corners.push(...t);
}
const out = Buffer.concat([
  Buffer.from(new Uint16Array([points.length, corners.length / 3, joints.length, 0]).buffer),
  Buffer.from(new Int16Array(joints.flat().map((v) => Math.round(v * 100))).buffer),
  Buffer.from(new Int16Array(points.flatMap((v) => v.p.map((x) => Math.round(x * 100)))).buffer),
  Buffer.from(points.flatMap((v) => v.b)),
  Buffer.from(points.flatMap((v) => v.w.map((x) => Math.round(x * 255)))),
  Buffer.from(new Uint16Array(corners).buffer),
]);
const target = fileURLToPath(new URL('../../apps/web/public/hand/hand.bin', import.meta.url));
writeFileSync(target, out);
const edges = new Map();
for (let i = 0; i < corners.length; i += 3)
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
    const k = [corners[i + a], corners[i + b]].sort((x, y) => x - y).join();
    edges.set(k, (edges.get(k) ?? 0) + 1);
  }
const open = [...edges].filter(([, n]) => n === 1);
console.log(`${points.length} points, ${corners.length / 3} triangles, ${out.length} bytes, ${open.length} open edges`);
console.log(joints.map((j, i) => `${i}: ${j.map((v) => v.toFixed(1)).join(' ')}`).join('\n'));
const ys = open.flatMap(([k]) => k.split(',').map((i) => points[i].p[1]));
console.log('open edge y', Math.min(...ys).toFixed(1), Math.max(...ys).toFixed(1), 'top', Math.max(...points.map((v) => v.p[1])).toFixed(1));
