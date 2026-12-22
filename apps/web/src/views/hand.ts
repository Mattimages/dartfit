import { h } from '../h';
import { num, t, type Key } from '../i18n';
import { go } from '../router';
import { session } from '../store';
import { handArt } from '../draw/art';
import { config, trustedProportions, type Measurements } from '@dartfit/engine';

/** Out of a hundred people, how many have shorter fingers for their palm (a bell curve, `ratioCv` wide). */
function outOf100(off: number): number {
  const z = Math.log(1 + off) / config.handShape.ratioCv;
  // The logistic curve that lies within 1% of the bell curve.
  const share = 1 / (1 + Math.exp(-(0.07056 * z ** 3 + 1.5976 * z)));
  return Math.min(99, Math.max(1, Math.round(100 * share)));
}

/** The model finds 21 points on a hand; a photo is measured once, and counts as three (`STILL`). */
const POINTS = 21;
const LIVE_FROM = 6;

type Readout = (key: Key, value: string, unit?: string) => HTMLElement;

/**
 * Scanned without a card there are no sizes to show, but there is plenty measured: how the fingers compare
 * with other people's, in how many points, and how the hand is divided (owner, 22 Dec: "give me the stats
 * that make people believe it"). Everything here comes out of the scan, as the engine reads it.
 */
function unscaledNote(scan: Measurements, scans: number, readout: Readout) {
  const m = trustedProportions(scan);
  const ratio = m.middleLengthMm / m.palmWidthMm;
  const ref = config.handShape.ratioRef;
  const off = ratio / ref - 1;
  const pct = Math.round(off * 100);
  const share = (mm: number) => `${num((100 * mm) / m.handLengthMm, 0)}%`;
  const line =
    Math.abs(pct) < 3
      ? t('analyse.ratio.avg')
      : t(pct > 0 ? 'analyse.ratio.long' : 'analyse.ratio.short', { n: Math.abs(pct) });
  return h(
    'div',
    { class: 'unscaled-note' },
    h('p', { class: 'unscaled-ratio' }, line),
    scans > 1 ? h('p', { class: 'unscaled-scans' }, t('analyse.scans', { n: scans })) : null,
    h(
      'dl',
      { class: 'readouts' },
      readout(
        off < 0 ? 'analyse.shorter' : 'analyse.longer',
        String(off < 0 ? 101 - outOf100(off) : outOf100(off)),
        t('analyse.of100'),
      ),
      readout('analyse.middleLength', share(m.middleLengthMm), t('analyse.ofHand')),
      readout('analyse.palmWidth', share(m.palmWidthMm), t('analyse.ofHand')),
      m.samples >= LIVE_FROM ? readout('analyse.points', num(m.samples * POINTS, 0)) : null,
    ),
    h('p', { class: 'unscaled-hint', role: 'note' }, t('analyse.unscaled')),
  );
}

export function handView(root: HTMLElement) {
  const { measurements: m, scans, landmarksMm } = session();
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
          dots: true,
          className: 'scan',
        }),
      ),
      m.unscaled ? unscaledNote(m, scans?.length ?? 1, readout) : null,
      m.unscaled
        ? null
        : h(
            'dl',
            { class: 'readouts' },
            mm('analyse.handLength', m.handLengthMm),
            mm('analyse.palmWidth', m.palmWidthMm),
            mm('analyse.middleLength', m.middleLengthMm),
            mm('analyse.indexLength', m.indexLengthMm),
          ),
      m.unscaled
        ? null
        : h('p', { class: 'small' }, t('analyse.spread', { n: m.samples, s: num(m.spreadMm, 1) })),
      // The way on stays in sight: it used to sit below the screen on every phone, and people scanned
      // again and again because the note about a card was the last thing they saw.
      h('div', { class: 'next-bar' }, h('a', { class: 'btn block', href: '#/questions' }, t('analyse.next'))),
      h(
        'p',
        { class: 'hand-again' },
        m.unscaled
          ? h('a', { class: 'btn link', href: '#/scan?again=1' }, t('analyse.again'))
          : h('a', { class: 'btn link', href: '#/scan' }, t('r.again')),
      ),
    ),
  );
}
