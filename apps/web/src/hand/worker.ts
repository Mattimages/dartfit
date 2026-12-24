/** Works out how the hand holds the dart beside the page, so a film that is playing doesn't stutter. */
import { holdOf, type Holding, type Holds } from './hold';
import { readHand } from './mesh';

const page = self as unknown as {
  onmessage: (e: MessageEvent<Holding>) => void;
  postMessage(answer: Holds | { failed: string }): void;
};
page.onmessage = async ({ data }) => {
  try {
    const res = await fetch('/hand/hand.bin');
    if (!res.ok) throw new Error(`hand model: ${res.status}`);
    const hand = readHand(await res.arrayBuffer());
    page.postMessage({ folded: holdOf(hand, data, 1), open: holdOf(hand, data, 0), joints: hand.joints });
  } catch (e) {
    page.postMessage({ failed: String(e) });
  }
};
