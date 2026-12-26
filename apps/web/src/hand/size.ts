/** From a scan and a fit to a hand of the real size,. */
import type { HandSize } from './pose';
import { fingersOf, handFromHeight, type Answers, type Measurements } from '@dartfit/engine';

/** The hand's real size: without a card a scan only has proportions, and the height says how large it is. */
export function realHand(m: Measurements, answers?: Answers): HandSize {
  const k = m.unscaled && answers?.heightCm ? handFromHeight(answers.heightCm).mu / m.handLengthMm : 1;
  return {
    handLengthMm: m.handLengthMm * k,
    palmWidthMm: m.palmWidthMm * k,
    indexLengthMm: m.indexLengthMm * k,
    middleLengthMm: m.middleLengthMm * k,
    indexWidthMm: fingersOf(m).index * k,
  };
}
