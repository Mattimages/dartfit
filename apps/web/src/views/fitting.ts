/**
 * The calculation, as a film in the landing page's style: your ideal dart from the engine, a
 * carousel of real darts scored against it (shape, style, total) rising to your best match, a
 * bullseye, and your price options stacking up. Every number comes from your fit. Reduced motion
 * skips straight to the result.
 *
 * The phone works the fit out itself (the engine is in the page), so the film starts at once; the
 * server saves the same fit meanwhile and gives it the id the result opens under.
 */
import { h, reducedMotion } from '../h';
import { t } from '../i18n';
import { go } from '../router';
import { session, update } from '../store';
import { saveFitPopup } from './save-fit';
import { bestDart, createFit, previewFit, variants } from '../api';
import { trackStep } from '../analytics';
import { templateHand } from '../draw/art';
import { castFor, fitFilm, type Tier } from './hero-scan';
import { SKIN_TONES } from '../draw/skin-tones';
import { realHand } from '../hand/size';
import { gripShot } from './grip-shot';
import { resultShare, shareResultButton } from './share';
import { showWhileLoading } from './waiting';

export function fittingView(root: HTMLElement) {
  const s0 = session();
  if (!s0.answers) return go('/questions');
  const m = s0.measurements;
  const a = s0.answers;

  const title = h('h1', { class: 'visually-hidden' }, t('fit.title'));
  const status = h('p', { class: 'visually-hidden', 'aria-live': 'polite' }, t('fit.title'));
  const holder = h('div', { class: 'fit-film' });
  const cta = h('button', { class: 'btn block fit-cta', type: 'button', hidden: true }, t('fit.see'));
  const skip = h('button', { class: 'btn link fit-skip', type: 'button', hidden: true }, t('fit.skip'));
  // After the film: "Bekijk jouw darts" and, beside it, "Deel mijn resultaat".
  const ends = h('div', { class: 'fit-ends', hidden: true }, cta);

  // Saved on the server while the film plays (falls back to this browser when it can't be reached).
  const saved = createFit(m, a);
  const shown = previewFit(m, a);
  const f = shown.fit;
  const best = bestDart(shown);
  status.textContent = best ? t('fit.found') : t('fit.none');

  /**
   * On to the result: "Bekijk jouw darts", "Sla over", or a tap on one of the darts in the film,
   * which opens that dart's price class. Asks to save the fit first (once per visit, not when
   * already signed in; a fit worked out on the phone has nothing to save to an account).
   */
  let leaving = false;
  const open = async (opts: { tier?: Tier; ask?: boolean } = {}) => {
    if (leaving) return;
    leaving = true;
    // Usually the server answered long ago, while the film played. When it hasn't (or there is no
    // film), the waiting board shows, not a tap that seems to do nothing or an empty page.
    const parts = [holder, ends, skip].filter((el) => !el.hidden);
    const hide = setTimeout(() => parts.forEach((el) => (el.hidden = true)), 250);
    const loaded = showWhileLoading(root);
    const r = await saved;
    clearTimeout(hide);
    loaded();
    if (!root.isConnected) return;
    parts.forEach((el) => (el.hidden = false));
    if (opts.tier) update({ priceClass: opts.tier });
    const target = `/fit/${r.id ?? 'local'}`;
    if (opts.ask === false || session().saveAsked || r.saved || r.id === 'local') return go(target);
    update({ saveAsked: true });
    trackStep('/save');
    saveFitPopup(r.id, () => go(target));
  };
  cta.addEventListener('click', () => void open());
  skip.addEventListener('click', () => void open({ ask: false }));

  if (!best) {
    void open({ ask: false });
    return;
  }
  // Reduced motion: no film, so the save question comes straight away.
  if (reducedMotion()) {
    root.append(h('section', { class: 'fit-screen' }, title, status));
    void open();
    return;
  }

  // Your hand: the scanned landmarks when there are any, otherwise a hand of your size.
  const est = f.reasons.find((x) => x.code === 'hand_from_height')?.params.handLengthMm;
  const len = m?.handLengthMm ?? (typeof est === 'number' ? est : 185);
  const k = len / 185;
  const hand = {
    lengthMm: len,
    length: len,
    knuckles: m?.palmWidthMm ?? 78 * k,
    index: m?.indexLengthMm ?? 78 * k,
    points: s0.landmarksMm ?? templateHand(len),
    tone: 1,
  };
  const who = { hold: a.hold, fingers: a.fingers, throwStyle: a.throwStyle, gripFeel: a.gripFeel };
  const pool = variants().filter((v) => v.tip === f.tip && !v.specCheck);
  // Three darts in the carousel: two near misses rising to your best match.
  const c = castFor(f, pool, hand, who, { best, tiers: shown.tiers ?? {} }, 2);
  if (!c) {
    void open({ ask: false });
    return;
  }

  root.append(h('section', { class: 'fit-screen' }, title, status, holder, ends, skip));
  // Their hand around their best dart: from the scan, or else a hand of their size.
  const lm = s0.landmarksMm;
  const size = m
    ? realHand(m, a)
    : {
        handLengthMm: len,
        palmWidthMm: 78 * k,
        indexLengthMm: 78 * k,
        middleLengthMm: 85 * k,
        indexWidthMm: f.fingers?.index ?? 18.4 * k,
      };
  const grip = gripShot(
    f,
    best.variant,
    size,
    a.fingers,
    s0.skin ?? SKIN_TONES[1][0],
    // The back of a right hand with its fingers up has the thumb on the left.
    lm?.length === 21 ? lm[5]!.x > lm[17]!.x : false,
  );
  const film = fitFilm(c, (tier) => void open({ tier }), grip);
  holder.append(film.el);
  skip.hidden = false;
  void film.done.then(() => {
    if (!root.isConnected) return;
    trackStep('/fitting/done');
    skip.hidden = true;
    const share = resultShare(shown);
    if (share) ends.append(shareResultButton(share));
    cta.hidden = false;
    ends.hidden = false;
    cta.focus({ preventScroll: true });
    // On a small phone the button lands just below the screen, and the last frame looks like the end.
    cta.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}
