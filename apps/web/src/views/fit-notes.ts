/**
 * "Why it suits you": a few sentences about how this dart sits in the player's hand compared with their
 * ideal one, with the match % beside the heading. The sizes are in the row above; here nobody has to read
 * millimetres (owner, 22 Dec).
 */
import type { IdealBarrel, ScoredVariant } from '@dartfit/engine';
import { h } from '../h';
import { t as tr, type Key } from '../i18n';
import { matchPct } from '../score';

export function fitNotes(sv: ScoredVariant, ideal: IdealBarrel, gift = false): HTMLElement {
  // Buying for someone else: the notes talk about "the player", like the questions did.
  const t = (key: string) => tr((gift ? `${key}.gift` : key) as Key);
  const v = sv.variant;
  const dL = v.lengthMm - ideal.lengthMm;
  const dW = v.weightG - ideal.massG;
  const notes = [
    t(Math.abs(dL) <= 2 ? 'r.note.len.same' : dL > 0 ? 'r.note.len.longer' : 'r.note.len.shorter'),
    t(Math.abs(dW) <= 0.6 ? 'r.note.w.same' : dW > 0 ? 'r.note.w.heavier' : 'r.note.w.lighter'),
    v.shape ? t(v.shape === ideal.shape ? 'r.note.shape.same' : 'r.note.shape.diff') : '',
  ];
  return h(
    'div',
    { class: 'fit-notes' },
    h(
      'p',
      { class: 'fit-notes-head' },
      h('b', null, t('r.notes.title')),
      h(
        'span',
        { class: `fit-notes-pct q-${sv.quality}` },
        tr('r.note.match', { n: Math.round(matchPct(sv.cost)) }),
      ),
    ),
    h('p', null, notes.filter(Boolean).join(' ')),
  );
}
