/**
 * Hand landmark detection, entirely on the device. Two backends, same output (21 landmarks):
 *  - MediaPipe Tasks Hand Landmarker, when its model file is deployed at /models/hand_landmarker.task
 *    (run `npm run fetch-model` before deploying);
 *  - the MediaPipe Hands solution bundled from npm, self-hosted, as the always-available fallback.
 * No image ever leaves the browser.
 */
import { handSide, type HandSide, type Landmark } from '@dartfit/engine';

/** A hand in the picture: its 21 landmarks, and which side of it we see (null when that isn't clear). */
export interface SeenHand {
  lm: Landmark[];
  side: HandSide | null;
}

export interface HandDetector {
  kind: 'tasks' | 'legacy';
  detect(source: HTMLVideoElement | HTMLCanvasElement, timestampMs: number): Promise<SeenHand | null>;
  close(): void;
}

const base = import.meta.env.BASE_URL;

async function exists(url: string): Promise<boolean> {
  try {
    const r = await fetch(url, { method: 'HEAD' });
    return r.ok && !(r.headers.get('content-type') ?? '').includes('text/html');
  } catch {
    return false;
  }
}

declare const __HAS_TASKS_MODEL__: boolean;

async function tasksBackend(): Promise<HandDetector | null> {
  // Only probe when the build found the model file (npm run fetch-model); avoids a 404 otherwise.
  if (!__HAS_TASKS_MODEL__) return null;
  const model = `${base}models/hand_landmarker.task`;
  if (!(await exists(model))) return null;
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
  const fileset = await FilesetResolver.forVisionTasks(`${base}mediapipe/wasm`);
  const make = (delegate: 'GPU' | 'CPU') =>
    HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: model, delegate },
      runningMode: 'VIDEO',
      numHands: 1,
      minHandDetectionConfidence: 0.6,
      minTrackingConfidence: 0.5,
    });
  const lm = await make('GPU').catch(() => make('CPU'));
  let last = 0;
  return {
    kind: 'tasks',
    async detect(source, ts) {
      last = Math.max(ts, last + 1); // timestamps must increase
      const r = lm.detectForVideo(source, last);
      const found = r.landmarks[0] as Landmark[] | undefined;
      // Which side it sees was only checked with the other backend (scripts/scan-bench), so it isn't said.
      return found ? { lm: found, side: null } : null;
    },
    close: () => lm.close(),
  };
}

interface LegacyResults {
  multiHandLandmarks?: Landmark[][];
  multiHandedness?: Array<{ label: string; score: number }>;
}
interface LegacyHands {
  setOptions(o: Record<string, unknown>): void;
  onResults(cb: (r: LegacyResults) => void): void;
  initialize(): Promise<void>;
  send(i: { image: HTMLVideoElement | HTMLCanvasElement }): Promise<void>;
  close(): Promise<void>;
}

const scripts = new Map<string, Promise<void>>();
/** Adds a script once. A failed one is forgotten, so "try again" really tries again. */
function loadScript(src: string): Promise<void> {
  let p = scripts.get(src);
  if (!p) {
    p = new Promise<void>((resolve, reject) => {
      const el = document.createElement('script');
      el.src = src;
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve();
      el.onerror = () => {
        el.remove();
        scripts.delete(src);
        reject(new Error(`could not load ${src}`));
      };
      document.head.append(el);
    });
    scripts.set(src, p);
  }
  return p;
}

const LEGACY_DIR = `${base}mediapipe/hands/`;

async function legacyBackend(): Promise<HandDetector> {
  const dir = LEGACY_DIR;
  await loadScript(`${dir}hands.js`);
  const Ctor = (
    globalThis as unknown as { Hands: new (o: { locateFile: (f: string) => string }) => LegacyHands }
  ).Hands;
  const hands = new Ctor({ locateFile: (f) => `${dir}${f}` });
  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.5,
  });
  let latest: SeenHand | null = null;
  let aspect = 1;
  hands.onResults((r) => {
    const lm = r.multiHandLandmarks?.[0];
    latest = lm ? { lm, side: handSide(lm, r.multiHandedness?.[0], aspect) } : null;
  });
  await hands.initialize();
  return {
    kind: 'legacy',
    async detect(source) {
      latest = null;
      const video = source instanceof HTMLVideoElement;
      aspect = (video ? source.videoWidth / source.videoHeight : source.width / source.height) || 1;
      await hands.send({ image: source });
      return latest;
    },
    close: () => void hands.close(),
  };
}

const createBackend = async () => (await tasksBackend().catch(() => null)) ?? legacyBackend();

/**
 * How the hand model gets to see a frame. It finds a hand on a 192 × 192 picture and shrinks a
 * full-HD frame to that crudely, so it can miss a hand that is plainly there (6 of 36 test scenes at
 * 1920 px, none at 640 px, with the same measuring accuracy and in less time). So frames are shrunk
 * smoothly first. While no hand is found, each next frame is shown another way: smaller, or with a
 * margin around it, which finds a hand that fills the picture. Once found, the view stays the same.
 */
interface Look {
  /** Longest side in pixels. */
  side: number;
  /** Empty edge around the frame, as a share of the whole. */
  margin: number;
}
const LOOKS: Look[] = [
  { side: 640, margin: 0 },
  { side: 320, margin: 0.25 },
  { side: 448, margin: 0 },
];
/** Resolution once a hand is found: enough for the 224 × 224 crop the landmarks are read from. */
const TRACK_SIDE = 640;

function viewer() {
  const c = document.createElement('canvas');
  const g = c.getContext('2d', { alpha: false });
  let turn = 0;
  let look = LOOKS[0]!;
  return {
    /** The frame the way the model should see it now. */
    frame(source: HTMLVideoElement | HTMLCanvasElement): HTMLVideoElement | HTMLCanvasElement {
      const video = source instanceof HTMLVideoElement;
      const w = video ? source.videoWidth : source.width;
      const hh = video ? source.videoHeight : source.height;
      if (!g || !w || !hh) return source;
      const k = Math.min(1, look.side / Math.max(w, hh));
      const cw = Math.round(w * k);
      const ch = Math.round(hh * k);
      if (c.width !== cw || c.height !== ch) {
        c.width = cw;
        c.height = ch;
      }
      const m = look.margin;
      if (m) {
        g.fillStyle = '#777';
        g.fillRect(0, 0, cw, ch);
      }
      g.imageSmoothingQuality = 'medium';
      g.drawImage(source, (cw * m) / 2, (ch * m) / 2, cw * (1 - m), ch * (1 - m));
      return c;
    },
    /** What the model found, as fractions of the whole frame again; picks the look of the next one. */
    result(lm: Landmark[] | null): Landmark[] | null {
      const m = look.margin;
      if (!lm) {
        look = LOOKS[++turn % LOOKS.length]!;
        return null;
      }
      look = { side: TRACK_SIDE, margin: m };
      if (!m) return lm;
      const back = (v: number) => (v - m / 2) / (1 - m);
      return lm.map((p) => ({ ...p, x: back(p.x), y: back(p.y), z: p.z / (1 - m) }));
    },
  };
}

/**
 * Wraps a backend so a stuck one heals itself: after repeated errors, or a long run without any
 * hand while frames keep coming, it is closed and created again (what a page reload used to fix).
 */
function selfHealing(first: HandDetector): HandDetector {
  let inner = first;
  let errors = 0;
  let lastHit = performance.now();
  let lastReset = performance.now();
  let rebuilding: Promise<void> | null = null;
  const view = viewer();
  const rebuild = () => {
    rebuilding ??= (async () => {
      try {
        inner.close();
      } catch {
        /* already closed */
      }
      inner = await createBackend();
      errors = 0;
      lastHit = lastReset = performance.now();
    })().finally(() => (rebuilding = null));
    return rebuilding;
  };
  return {
    get kind() {
      return inner.kind;
    },
    async detect(source, ts) {
      // A photo is looked at a handful of times and then judged, so it waits for a fresh model and
      // never asks for one; in the live picture the next frame comes anyway.
      const photo = source instanceof HTMLCanvasElement;
      if (rebuilding && !photo) return null;
      if (rebuilding) await rebuilding.catch(() => {});
      const now = performance.now();
      try {
        const seen = await inner.detect(view.frame(source), ts);
        const lm = view.result(seen?.lm ?? null);
        errors = 0;
        if (lm) lastHit = now;
        else if (!photo && now - lastHit > 10_000 && now - lastReset > 20_000) void rebuild();
        return lm && { lm, side: seen?.side ?? null };
      } catch {
        if (++errors >= 10) void rebuild();
        return null;
      }
    },
    close: () => inner.close(),
  };
}

/** WebAssembly SIMD, tested the way hands.js does: it loads the SIMD build when this validates. */
const SIMD = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 9, 1, 7, 0, 65, 0, 253, 15, 26, 11,
]);

/**
 * The hand model is about 12 MB, which used to start loading only after the camera was on: several
 * seconds of "loading" on a phone. This fetches the same files into the browser's cache while the
 * scan page is being read (at low priority; they are cached for a year). Skipped when the visitor
 * asked their phone to save data, and for the Tasks model, which has other files.
 */
export function prefetchDetector(): void {
  if (cached || __HAS_TASKS_MODEL__) return;
  const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (net?.saveData) return;
  const wasm = typeof WebAssembly === 'object' && WebAssembly.validate(SIMD) ? 'simd_wasm_bin' : 'wasm_bin';
  const files = [
    'hands.js',
    'hands_solution_packed_assets_loader.js',
    `hands_solution_${wasm}.js`,
    `hands_solution_${wasm}.wasm`,
    'hands.binarypb',
    'hands_solution_packed_assets.data',
    'hand_landmark_full.tflite',
  ];
  const run = async () => {
    // One after another: the page's own images and the tap on "Start" keep the line.
    for (const f of files) {
      // From "Start" on, the model loads its own files.
      if (cached) return;
      const r = await fetch(`${LEGACY_DIR}${f}`, { priority: 'low' } as RequestInit);
      await r.arrayBuffer();
    }
  };
  setTimeout(() => void run().catch(() => {}), 300);
}

let cached: Promise<HandDetector> | null = null;

/**
 * About 12 MB on a slow connection takes a minute. The bundled loader never says so when one of its
 * files fails to load, it just stays silent, so after this long the page offers another try.
 */
const GIVE_UP_MS = 90_000;

/** Load once per page; the second call returns the same detector. A failed load is forgotten. */
export function loadDetector(): Promise<HandDetector> {
  if (cached) return cached;
  const late = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('the hand model did not load in time')), GIVE_UP_MS),
  );
  const loading = Promise.race([createBackend().then(selfHealing), late]);
  loading.catch(() => {
    if (cached === loading) cached = null;
  });
  return (cached = loading);
}
