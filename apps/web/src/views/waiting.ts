/** The board that shows while a fit loads: three darts land on it, one after another, on a loop. */
import { h, s } from '../h';
import { t } from '../i18n';

export function waiting(): HTMLElement {
  const board = s('svg', { viewBox: '-60 -60 120 120', class: 'fw-board', 'aria-hidden': 'true' });
  [
    [48, 'bw-black'],
    [46, 'bw-red'],
    [43, 'bw-cream'],
    [30, 'bw-green'],
    [27.5, 'bw-cream'],
    [8, 'bw-green'],
    [3.6, 'bw-red'],
  ].forEach(([r, cls]) => board.append(s('circle', { r: r!, class: String(cls) })));
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    board.append(
      s('line', {
        x1: 8 * Math.cos(a),
        y1: 8 * Math.sin(a),
        x2: 46 * Math.cos(a),
        y2: 46 * Math.sin(a),
        class: 'bw-wire',
      }),
    );
  }
  // Where the three darts land: treble 20, then a bit off, then the bull.
  [
    [-4, -36],
    [9, -12],
    [0, 0],
  ].forEach(([x, y], i) => {
    const g = s('g', { class: `fw-dart fw-dart-${i}`, transform: `translate(${x} ${y})` });
    const inner = s('g', { class: 'fw-fly' });
    inner.append(
      s('path', { d: 'M0,0L8,-2.4L8,2.4Z', class: 'bw-tip' }),
      s('rect', { x: 8, y: -3.2, width: 17, height: 6.4, rx: 2.4, class: 'bw-barrel' }),
      s('rect', { x: 25, y: -1.3, width: 11, height: 2.6, class: 'bw-shaft' }),
      s('path', { d: 'M31,0L44,-10L49,-10L44,0L49,10L44,10Z', class: 'bw-flight' }),
    );
    g.append(inner);
    board.append(g);
  });
  return h('div', { class: 'fit-wait' }, board, h('p', { class: 'fw-text shimmer' }, t('fit.working')));
}

/**
 * Shows the board in `root` once loading takes a moment (so a quick answer never flashes it).
 * Call the result to take it away again.
 */
export function showWhileLoading(root: HTMLElement, afterMs = 250): () => void {
  const box = h('div', { class: 'fit-film', role: 'status' }, waiting());
  const timer = setTimeout(() => root.append(box), afterMs);
  return () => {
    clearTimeout(timer);
    box.remove();
  };
}
