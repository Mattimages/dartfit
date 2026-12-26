import { h } from '../h';
import { num, t, type Key } from '../i18n';
import { go } from '../router';
import { session } from '../store';
import { handArt } from '../draw/art';
import { config, fingersOf, trustedProportions, type Measurements } from '@dartfit/engine';

/**
 * Out of ten people, how many have less of something, when people differ by `cv` (a bell curve): shorter
 * fingers for their palm, or thinner ones for their hand. In tens and not in hundreds: a scan is good for a few percent, and near the average that already moves the hundreds by
 * fifteen (owner's four scans, 22 Dec: 88, 88, 74, 80).
 */
export function outOf10(off: number, cv: number = config.handShape.ratioCv): number {
  const z = Math.log(1 + off) / cv;
  // The logistic curve that lies within 1% of the bell curve.
  const share = 1 / (1 + Math.exp(-(0.07056 * z ** 3 + 1.5976 * z)));
  return Math.min(9, Math.max(1, Math.round(10 * share)));
}

/** Finger thickness for a hand of this length, 1 being usual. */
const relativeThickness = (m: Measurements) =>
  (fingersOf(m).thick * config.reference.handLength.mu) / m.handLengthMm;

/** The model finds 21 points on a hand; a photo is measured once, and counts as three (`STILL`). */
const POINTS = 21;
const LIVE_FROM = 6;

type Readout = (key: Key, value: string, unit?: string) => HTMLElement;

/**
 * Scanned without a card there are no sizes to show, but there is plenty measured: how the fingers compare
 * with other people's, in how many points, and how the hand is divided (owner, 22 Dec: "give me the stats
 * that make people believe it"). Everything here comes out of the scan, as the engine reads it.
 */
function unscaledNote(scan: Measurements, readout: Readout) {
  const m = trustedProportions(scan);
  const ratio = m.middleLengthMm / m.palmWidthMm;
  const ref = config.handShape.ratioRef;
  const off = ratio / ref - 1;
  const pct = Math.round(off * 100);
  // How thick they are for a hand of this length, when the camera could see it.
  const fingers = fingersOf(m);
  const thick = relativeThickness(m) - 1;
  const cv = config.fingers.lengthCv;
  const share = (mm: number) => `${num((100 * mm) / m.handLengthMm, 0)}%`;
  const line =
    Math.abs(pct) < 3
      ? t('analyse.ratio.avg')
      : t(pct > 0 ? 'analyse.ratio.long' : 'analyse.ratio.short', { n: Math.abs(pct) });
  return h(
    'div',
    { class: 'unscaled-note' },
    h('p', { class: 'unscaled-ratio' }, line),
    h(
      'dl',
      { class: 'readouts' },
      readout(
        off < 0 ? 'analyse.shorter' : 'analyse.longer',
        String(off < 0 ? 10 - outOf10(off) : outOf10(off)),
        t('analyse.of10'),
      ),
      readout('analyse.middleLength', share(m.middleLengthMm), t('analyse.ofHand')),
      fingers.seen
        ? readout(
            thick < 0 ? 'analyse.thinner' : 'analyse.thicker',
            String(thick < 0 ? 10 - outOf10(thick, cv) : outOf10(thick, cv)),
            t('analyse.of10'),
          )
        : readout('analyse.palmWidth', share(m.palmWidthMm), t('analyse.ofHand')),
      m.samples >= LIVE_FROM ? readout('analyse.points', num(m.samples * POINTS, 0)) : null,
    ),
    m.scans ? h('p', { class: 'small' }, t('analyse.scans', { n: m.scans })) : null,
    h('p', { class: 'unscaled-hint', role: 'note' }, t('analyse.unscaled')),
  );
}

export function handView(root: HTMLElement) {
  const { measurements: m, landmarksMm } = session();
  if (!m) return go('/scan');
  const readout: Readout = (key, value, unit) =>
    h(
      'div',
      { class: 'readout' },
      h('dt', null, t(key)),
      h('dd', { class: 'num' }, value, unit ? h('small', null, unit) : null),
    );
  const mm = (key: Key, v: number) => readout(key, num(v, 0), 'mm');
  root.append(
    h(
      'section',
      { class: 'stack' },
      h('h1', null, t('analyse.title')),
      h(
        'div',
        { class: 'measure-art' },
        handArt({
          points: landmarksMm?.length === 21 ? landmarksMm : undefined,
          lengthMm: m.handLengthMm,
          // Their own fingers, when the scan could see how thick they are.
          thick: fingersOf(m).seen ? relativeThickness(m) : 1,
          dots: true,
          className: 'scan',
        }),
      ),
      m.unscaled ? unscaledNote(m, readout) : null,
      m.unscaled
        ? null
        : h(
            'dl',
            { class: 'readouts' },
            mm('analyse.handLength', m.handLengthMm),
            mm('analyse.palmWidth', m.palmWidthMm),
            mm('analyse.middleLength', m.middleLengthMm),
            fingersOf(m).seen
              ? mm('analyse.fingerWidth', fingersOf(m).index)
              : mm('analyse.indexLength', m.indexLengthMm),
          ),
      m.unscaled
        ? null
        : h('p', { class: 'small' }, t('analyse.spread', { n: m.samples, s: num(m.spreadMm, 1) })),
      // The way on stays in sight: it used to sit below the screen on every phone, and people scanned
      // again and again because the note about a card was the last thing they saw.
      h('div', { class: 'next-bar' }, h('a', { class: 'btn block', href: '#/questions' }, t('analyse.next'))),
      h('p', { class: 'hand-again' }, h('a', { class: 'btn link', href: '#/scan' }, t('r.again'))),
    ),
  );
}
