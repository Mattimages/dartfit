/** One moment of a film: `shot(t)` draws it and hands back a JPEG. */
import { H, THREE, W } from './kit.js';

const name = new URLSearchParams(location.search).get('film');
await document.fonts.load('700 40px Geist');
const film = (await import(`./films/${name}.js`)).default;
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.setSize(W, H);
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
gl.toneMapping = THREE.NeutralToneMapping;
document.body.append(gl.domElement);
/** A film is a list of scenes: { from, make(three) → draw(t, scene, camera) }, t from the scene's start. */
const made = new Map();
function scene(i) {
  if (!made.has(i)) {
    const s = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, W / H, 1, 1500);
    made.set(i, { s, cam, draw: film.scenes[i].make(s, cam, gl) });
  }
  return made.get(i);
}
window.shot = (t, q = 0.92) => {
  let i = 0;
  while (i < film.scenes.length - 1 && t >= film.scenes[i + 1].from) i++;
  const { s, cam, draw } = scene(i);
  gl.toneMappingExposure = film.scenes[i].exposure ?? 1;
  draw(t - film.scenes[i].from);
  // Room for the sentence above and the app's buttons below: `wide` steps back, `drop` moves the picture down.
  const { wide = 1, drop = 0 } = film.scenes[i];
  const fov = cam.fov;
  if (wide !== 1) cam.fov = (Math.atan(Math.tan((fov * Math.PI) / 360) * wide) * 360) / Math.PI;
  cam.setViewOffset(W, H, 0, -drop * H, W, H);
  gl.render(s, cam);
  cam.fov = fov;
  return gl.domElement.toDataURL('image/jpeg', q).slice(23);
};
window.film = { seconds: film.seconds, cues: film.cues, music: film.music, words: film.words };
window.ready = true;
