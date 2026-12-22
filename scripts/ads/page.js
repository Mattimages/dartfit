/** Puts one moment of an ad on the page: `seek(t)`. No clock of its own, so every frame is exact. */
import { defs, C } from './paper.js';
import { beatsOf, clamp } from './stories.js';

const q = new URLSearchParams(location.search);
const id = q.get('ad'),
  lang = q.get('lang');
const { ad, rows, seconds } = beatsOf(id, lang);
const cues = new Map();
const $ = (x) => document.getElementById(x);
const parser = new DOMParser();

function seek(t) {
  const r = rows.findLast((x) => t >= x.at - 1e-6) ?? rows[0];
  const s = t - r.at;
  const cue = (name, at) => cues.set(`${name}@${(r.at + at).toFixed(3)}`, { name, t: r.at + at });
  const f = ad.draw(r.i, { s, k: s / r.d }, t, lang, cue);
  const seed = 2 + (Math.floor(t * 5) % 3);
  const doc = parser.parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${defs(seed)}${f.svg}</svg>`,
    'image/svg+xml',
  );
  $('stage').replaceChildren(document.importNode(doc.documentElement, true));
  // The sentence, on its own strip of paper; what dad says stands in a speech bubble.
  const said = ad.bubbles?.includes(r.i);
  const say = $('say');
  say.className = said ? 'said' : '';
  if ($('words').textContent !== r.text) {
    // The strip is as wide as its longest line, not as the room it could take.
    const w = $('words');
    w.style.width = 'auto';
    w.textContent = r.text;
    const range = document.createRange();
    range.selectNodeContents(w);
    if (r.text)
      w.style.width = `${Math.ceil(Math.max(...[...range.getClientRects()].map((x) => x.width)) / (new DOMMatrix(getComputedStyle(say).transform).a || 1)) + 6}px`;
  }
  const pop = clamp(s / 0.13);
  const tilt = said ? -2 : r.i % 2 ? 1.1 : -1.2;
  say.style.transform = `rotate(${tilt}deg) scale(${0.86 + 0.14 * pop + 0.04 * Math.sin(pop * Math.PI)})`;
  say.style.visibility = r.text ? 'visible' : 'hidden';
  const url = $('url');
  url.style.visibility = f.url > 0 ? 'visible' : 'hidden';
  url.style.transform = `scale(${f.url || 0.01}) rotate(-1.5deg)`;
  $('small').textContent = f.small ?? '';
  return r.i;
}
Object.assign(window, {
  seek,
  adSeconds: seconds,
  adRows: rows,
  adMusic: { name: ad.music, hush: ad.hush ?? [] },
  adCues: () => [...cues.values()].sort((a, b) => a.t - b.t),
});
document.documentElement.style.background = C.paper;
