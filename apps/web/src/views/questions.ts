import type { Answers, HandType } from '@dartfit/engine';
import { h } from '../h';
import { getLang, t, type Key } from '../i18n';
import { COUNTRIES, getCountry, setCountry } from '../region';
import { go } from '../router';
import { shake } from '../motion';
import { session, update } from '../store';
import { pictogram } from '../draw/art';
import { quizDart, type Focus } from './quiz-dart';

interface Opt {
  value: string;
  label: string;
  /** Large text instead of a pictogram, e.g. "3" or "€60". */
  big?: string;
}

/**
 * One question: a fieldset of picture tiles backed by real radio inputs. Show the apple or the
 * word apple, never both (owner, 16 Dec): where a tile has a picture, the picture is the answer and
 * its words are for screen readers only. Tiles without a picture (the countries) keep their words.
 */
function tiles(
  name: string,
  legend: string,
  opts: Opt[],
  value: string,
  cols = opts.length,
  pics = true,
): HTMLElement {
  return h(
    'fieldset',
    { class: 'field' },
    h('legend', null, legend),
    h(
      'div',
      { class: pics ? 'tiles' : 'tiles short', style: `--cols:${cols}` },
      ...opts.map((o) => {
        const pic = o.big
          ? h('span', { class: 'big', 'aria-hidden': 'true' }, o.big)
          : pics
            ? pictogram(name, o.value)
            : null;
        const words = o.label ?? o.big ?? o.value;
        return h(
          'label',
          { class: pic ? 'tile pic-only' : 'tile' },
          h('input', { type: 'radio', name, value: o.value, checked: o.value === value }),
          pic,
          h('span', { class: pic ? 'visually-hidden' : undefined }, words),
        );
      }),
    ),
  );
}

const opts = (prefix: string, values: string[]): Opt[] =>
  values.map((v) => ({ value: v, label: t(`${prefix}.${v}` as Key) }));

const DEFAULTS: Answers = {
  tip: 'steel',
  hold: 'middle',
  fingers: 3,
  throwStyle: 'unsure',
  moisture: 'normal',
  gripFeel: 3,
  thickness: 'auto',
};

const HAND_TYPES: HandType[] = ['slender', 'average', 'stubby'];

export function questionsView(root: HTMLElement) {
  const s = session();
  const a: Answers = { ...DEFAULTS, ...(s.answers ?? {}) };
  // Buying for someone else: the questions are about "the player", and "not sure" is fine.
  const gift = !!s.gift;
  const q = (key: Key) => {
    if (!gift) return t(key);
    const g = `${key}.gift` as Key;
    const out = t(g);
    return out === g ? t(key) : out;
  };
  // No scanned proportions (gift, height only, ruler): ask what kind of hand it is.
  const m = s.measurements;
  const askHand = !m || !!m.estimatedFrom || m.proportions === 'reference';

  // Grip: a slider, so the knurling on the live dart follows your thumb.
  const gripVal = h('output', { class: 'grip-val', for: 'gripFeel' }, String(a.gripFeel));
  const gripRange = h('input', {
    type: 'range',
    id: 'gripFeel',
    name: 'gripFeel',
    min: 1,
    max: 5,
    step: 1,
    value: a.gripFeel,
    'aria-valuetext': String(a.gripFeel),
  }) as HTMLInputElement;
  gripRange.addEventListener('input', () => {
    gripVal.textContent = gripRange.value;
    gripRange.setAttribute('aria-valuetext', gripRange.value);
  });
  const grip = h(
    'fieldset',
    { class: 'field' },
    h('legend', null, q('q.grip')),
    h('p', { class: 'hint' }, q('q.grip.hint')),
    h(
      'div',
      { class: 'grip-row' },
      h('label', { class: 'visually-hidden', for: 'gripFeel' }, t('q.grip')),
      gripRange,
      gripVal,
    ),
    h(
      'div',
      { class: 'scale-ends', 'aria-hidden': 'true' },
      // The ends are pictures only: a smooth barrel and a deeply cut one.
      h('span', null, pictogram('gripFeel', '1')),
      h('span', null, pictogram('gripFeel', '5')),
    ),
  );

  // ── Body: height. Feeds hand size without a scan and the throw geometry.
  const heightIn = h('input', {
    type: 'number',
    id: 'height',
    inputmode: 'numeric',
    min: 130,
    max: 220,
    step: 1,
    placeholder: '178',
    value: a.heightCm ?? '',
  }) as HTMLInputElement;
  const body = h(
    'fieldset',
    { class: 'field' },
    h('legend', null, q('q.body')),
    // No card, or no scan at all: the height sizes the hand, so that is the reason given (owner,
    // 16 Dec: no "you scanned without a card" telling-off right when we ask for one more thing).
    h('p', { class: 'hint' }, !gift && (!m || m.unscaled) ? t('q.body.unscaled') : q('q.body.why')),
    h('label', { class: 'visually-hidden', for: 'height' }, t('q.body.height')),
    h('div', { class: 'mm-input' }, heightIn, h('span', { 'aria-hidden': 'true' }, 'cm')),
  );

  // Hand type in words: long and slender, average, short and stubby (or not sure).
  const handStep = tiles(
    'handType',
    q('q.hand'),
    [...HAND_TYPES, 'unsure' as const].map((v): Opt => ({ value: v, label: t(`q.hand.${v}`) })),
    a.handType ?? (gift ? 'unsure' : 'average'),
    2,
  );
  // Hint under the question, above the tiles, like the other steps.
  handStep.querySelector('legend')?.after(h('p', { class: 'hint' }, q('q.hand.hint')));
  const unsure = (): Opt => ({ value: 'unsure', label: t('q.hand.unsure') });

  /** One question per screen. `auto` steps move on by themselves when tapped. */
  // ── Where you buy your darts: decides the shops (was a pop-up on the first visit).
  const names = (() => {
    try {
      const dn = new Intl.DisplayNames([getLang()], { type: 'region' });
      return (code: string) => dn.of(code) ?? code;
    } catch {
      return (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;
    }
  })();
  const here = getCountry();
  const POPULAR = ['NL', 'BE', 'DE', 'GB', 'IE', 'US'];
  const popular = POPULAR.includes(here) ? POPULAR : [here, ...POPULAR.slice(0, 5)];
  const otherSel = h(
    'select',
    { id: 'shop-other', name: 'shopOther', class: 'shop-other' },
    h('option', { value: '' }, t('q.shop.other')),
    ...COUNTRIES.filter((c) => !popular.includes(c.code))
      .map((c) => ({ code: c.code, label: names(c.code) }))
      .sort((x, y) => x.label.localeCompare(y.label))
      .map((c) => h('option', { value: c.code }, c.label)),
  ) as HTMLSelectElement;
  const shopStep = h(
    'div',
    null,
    tiles(
      'shop',
      q('q.shop'),
      popular.map((code) => ({ value: code, label: names(code) })),
      here,
      2,
      false,
    ),
    h('label', { class: 'visually-hidden', for: 'shop-other' }, t('q.shop.other')),
    otherSel,
    h('p', { class: 'hint' }, t('q.shop.hint')),
  );
  const pickCountry = (code: string) => {
    setCountry(code);
    // The globe in the header shows the country code.
    const btn = document.querySelector('.region-btn');
    if (btn?.lastChild) btn.lastChild.textContent = code;
  };
  shopStep.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement | HTMLSelectElement;
    if (el.name === 'shop') {
      otherSel.value = '';
      pickCountry(el.value);
    } else if (el === otherSel && otherSel.value) {
      shopStep.querySelectorAll<HTMLInputElement>('input[name=shop]').forEach((r) => (r.checked = false));
      pickCountry(otherSel.value);
    }
  });

  const steps: Array<{ el: HTMLElement; auto: boolean; focus?: Focus }> = [
    { el: shopStep, auto: true },
    { el: body, auto: false },
    ...(askHand ? [{ el: handStep, auto: true }] : []),
    {
      el: tiles(
        'hold',
        q('q.hold'),
        [...opts('q.hold', ['front', 'middle', 'rear']), ...(gift ? [unsure()] : [])],
        gift && !s.answers ? 'unsure' : a.hold,
        gift ? 2 : 3,
      ),
      auto: true,
      focus: 'hold',
    },
    {
      el: tiles(
        'fingers',
        q('q.fingers'),
        [
          ...['2', '3', '4'].map((v) => ({ value: v, label: t('q.fingers.unit', { n: v }) })),
          ...(gift ? [unsure()] : []),
        ],
        gift && !s.answers ? 'unsure' : String(a.fingers),
        gift ? 2 : 3,
      ),
      auto: true,
      focus: 'fingers',
    },
    {
      el: tiles('throwStyle', q('q.throw'), opts('q.throw', ['flat', 'arc', 'unsure']), a.throwStyle),
      auto: true,
      focus: 'throwStyle',
    },
    { el: grip, auto: false, focus: 'gripFeel' },
  ];

  const progress = h(
    'div',
    { class: 'progress', style: `--n:${steps.length}`, 'aria-hidden': 'true' },
    ...steps.map(() => h('i')),
  );
  const progressText = h('p', { class: 'visually-hidden', 'aria-live': 'polite' });
  const backBtn = h('button', { class: 'btn link', type: 'button' }, t('q.back'));
  const nextBtn = h('button', { class: 'btn', type: 'button' }, t('q.next'));
  const submitBtn = h('button', { class: 'btn', type: 'submit' }, t('q.submit'));
  const stage = h('div', { class: 'stage' }, ...steps.map((st) => h('div', { class: 'step' }, st.el)));
  const preview = quizDart();
  const stepEls = [...stage.children] as HTMLElement[];
  const err = h('p', { class: 'error', role: 'alert', hidden: true });
  let at = 0;
  let lastPointer = 0;

  // The live dart follows whatever is selected right now (or the defaults for questions not reached).
  const refresh = () => {
    const fd = new FormData(form as HTMLFormElement);
    const get = (key: string, d: string | number) => {
      const v = String(fd.get(key) ?? d);
      return v === 'unsure' && key !== 'throwStyle' ? String(d) : v;
    };
    const now: Answers = {
      tip: 'steel',
      hold: get('hold', a.hold) as Answers['hold'],
      fingers: Number(get('fingers', a.fingers)) as Answers['fingers'],
      throwStyle: get('throwStyle', a.throwStyle) as Answers['throwStyle'],
      moisture: 'normal',
      gripFeel: Number(get('gripFeel', a.gripFeel)) as Answers['gripFeel'],
      thickness: 'auto',
    };
    const f = steps[at]?.focus ?? null;
    preview.el.hidden = !f;
    preview.update(now, f);
  };

  const show = (i: number, focus = true) => {
    at = Math.max(0, Math.min(steps.length - 1, i));
    stepEls.forEach((el, j) => {
      el.hidden = j !== at;
      el.classList.toggle('enter', j === at);
    });
    [...progress.children].forEach((x, j) => x.classList.toggle('on', j <= at));
    progressText.textContent = t('q.progress', { i: at + 1, n: steps.length });
    backBtn.hidden = at === 0;
    const last = at === steps.length - 1;
    nextBtn.hidden = last;
    submitBtn.hidden = !last;
    err.hidden = true;
    refresh();
    if (focus) {
      const target = stepEls[at]?.querySelector<HTMLElement>('legend');
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      window.scrollTo({ top: 0 });
    }
  };

  // Tapping an answer moves on; arrow keys inside a radio group do not (that would skip questions).
  stage.addEventListener('pointerup', () => (lastPointer = Date.now()));
  // A click also fires when the tapped answer was already selected (the default), so that moves on too.
  stage.addEventListener('click', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.type !== 'radio' || !steps[at]?.auto || Date.now() - lastPointer > 800) return;
    // Tapped twice in a hurry: still one step, or the next question would go by unseen.
    const from = at;
    setTimeout(() => at === from && show(from + 1), 240);
  });
  /** The height typed in, if any; false (with the reason on screen) when it can't be right. */
  const heightOk = (): number | undefined | false => {
    const cm = heightIn.value ? Number(heightIn.value) : undefined;
    if (cm === undefined && !heightIn.validity.badInput) return undefined;
    if (cm !== undefined && cm >= 130 && cm <= 220) return cm;
    show(
      steps.findIndex((st) => st.el === body),
      false,
    );
    err.textContent = t('q.body.range');
    err.hidden = false;
    heightIn.setAttribute('aria-invalid', 'true');
    shake(heightIn);
    heightIn.focus();
    return false;
  };
  heightIn.addEventListener('input', () => {
    heightIn.removeAttribute('aria-invalid');
    err.hidden = true;
  });
  const next = () => {
    // A height that can't be right is put straight here, not after the last question.
    if (steps[at]?.el === body && heightOk() === false) return;
    show(at + 1);
  };
  backBtn.addEventListener('click', () => show(at - 1));
  nextBtn.addEventListener('click', next);

  const form = h(
    'form',
    { class: 'quiz', novalidate: true },
    progress,
    progressText,
    preview.el,
    stage,
    err,
    h('div', { class: 'quiz-nav' }, backBtn, nextBtn, submitBtn),
  );

  form.addEventListener('input', () => refresh());
  form.addEventListener('change', () => refresh());

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Enter (or "Go" on a phone's keyboard) in the height field submits the form: that means "next"
    // here, not "skip the other questions".
    if (at < steps.length - 1) return next();
    const fd = new FormData(form as HTMLFormElement);
    const val = (key: string) => String(fd.get(key) ?? '');
    // "Not sure" (gift) falls back to the most common answer.
    const or = (key: string, d: string | number) =>
      val(key) === 'unsure' || !val(key) ? String(d) : val(key);
    const answers: Answers = {
      // Steel tip only: the site fits sisal-board darts.
      tip: 'steel',
      hold: or('hold', DEFAULTS.hold) as Answers['hold'],
      fingers: Number(or('fingers', DEFAULTS.fingers)) as Answers['fingers'],
      throwStyle: val('throwStyle') as Answers['throwStyle'],
      moisture: 'normal',
      gripFeel: Number(val('gripFeel')) as Answers['gripFeel'],
      thickness: 'auto',
    };
    const hgt = heightOk();
    if (hgt === false) return;
    if (hgt) answers.heightCm = hgt;
    const ht = val('handType') as HandType;
    if (askHand && HAND_TYPES.includes(ht)) answers.handType = ht;
    // Going through the questions confirms the shop country, also when the guess was left as it was.
    setCountry(getCountry());
    // No current-dart or price-class questions: every price class is shown on the result.
    update({ answers, currentName: undefined, priceClass: 'any' });
    go('/fitting');
  });

  root.append(h('section', { class: 'q-page' }, h('h1', { class: 'visually-hidden' }, t('q.title')), form));
  show(0, false);
}
