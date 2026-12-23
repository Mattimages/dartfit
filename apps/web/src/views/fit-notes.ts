/**
 * "Why it suits you": a few sentences about how this dart sits in the player's hand compared with their
 * ideal one, with the match % beside the heading. The sizes are in the row above; here nobody has to read
 * millimetres (owner, 22 Dec).
 */
import { holdVariant, type Fit, type ScoredVariant } from '@dartfit/engine';
import { feelKey } from '../feel';
import { h } from '../h';
import { t as tr, type Key } from '../i18n';
import { matchPct } from '../score';

export function fitNotes(
  sv: ScoredVariant,
  f: Pick<Fit, 'barrel' | 'hold' | 'grip'>,
  gift = false,
): HTMLElement {
  // Buying for someone else: the notes talk about "the player", like the questions did.
  const t = (key: string) => tr((gift ? `${key}.gift` : key) as Key);
  const v = sv.variant;
  const ideal = f.barrel;
  // Where the whole dart balances in this grip; a fit from before engine 3.6 doesn't know.
  const held = f.hold && holdVariant(f.hold, v);
  const dL = v.lengthMm - ideal.lengthMm;
  const dW = v.weightG - ideal.massG;
  const feel = feelKey(sv, f);
  const notes = [
    t(Math.abs(dL) <= 2 ? 'r.note.len.same' : dL > 0 ? 'r.note.len.longer' : 'r.note.len.shorter'),
    t(Math.abs(dW) <= 0.6 ? 'r.note.w.same' : dW > 0 ? 'r.note.w.heavier' : 'r.note.w.lighter'),
    feel ? t(feel) : v.shape ? t(v.shape === ideal.shape ? 'r.note.shape.same' : 'r.note.shape.diff') : '',
    held?.between ? t('r.note.hold.between') : '',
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
