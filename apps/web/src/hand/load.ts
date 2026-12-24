/** The hand model and the grips, fetched and worked out when somebody is going to see them. */
import type { Holding, Holds } from './hold';
import type { HandModel } from './mesh';

export const canDrawHand = () => typeof WebGL2RenderingContext !== 'undefined';

let file: Promise<HandModel> | null = null;
export const handModel = () =>
  (file ??= (async () => {
    const [{ readHand }, res] = await Promise.all([import('./mesh'), fetch('/hand/hand.bin')]);
    if (!res.ok) throw new Error(`hand model: ${res.status}`);
    return readHand(await res.arrayBuffer());
  })().catch((e: unknown) => {
    // A next tap tries again.
    file = null;
    throw e;
  }));

/** Both grips, worked out beside the page. Rejects when this browser can't do that. */
export function holdsBeside(what: Holding): Promise<Holds> {
  return new Promise((done, fail) => {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Holds | { failed: string }>) => {
      worker.terminate();
      if ('failed' in data) fail(new Error(data.failed));
      else done(data);
    };
    worker.onerror = (e) => {
      worker.terminate();
      fail(new Error(e.message || 'worker'));
    };
    worker.postMessage(what);
  });
}
