// @vitest-environment happy-dom
/** The app's screens in a stand-in browser: the paths a player takes, and the ways they used to break. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Answers, Measurements } from '@dartfit/engine';

const answers: Answers = {
  tip: 'steel',
  hold: 'middle',
  fingers: 3,
  throwStyle: 'unsure',
  moisture: 'normal',
  gripFeel: 3,
  thickness: 'auto',
  heightCm: 181,
};
const scan: Measurements = {
  handLengthMm: 186,
  palmWidthMm: 79,
  indexLengthMm: 78,
  middleLengthMm: 86,
  thumbIndexSpanMm: 120,
  spreadMm: 0.6,
  samples: 18,
  calibrated: false,
};
const settle = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const main = () => document.getElementById('main')!;

/** Reduced motion: films end at their last frame and pop-ups close at once. */
const reduced = (on: boolean) =>
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: on && q.includes('reduce'), media: q }));

/** Each test has its own router; the previous one must stop listening. */
const listening: EventListener[] = [];
const addListener = window.addEventListener.bind(window);

beforeEach(() => {
  vi.resetModules();
  window.addEventListener = ((type: string, fn: EventListener) => {
    if (type === 'hashchange') listening.push(fn);
    addListener(type, fn);
  }) as typeof window.addEventListener;
  sessionStorage.clear();
  localStorage.clear();
  location.hash = '';
  document.body.replaceChildren(Object.assign(document.createElement('main'), { id: 'main' }));
  window.scrollTo = () => {};
  reduced(false);
});
afterEach(() => {
  listening.splice(0).forEach((fn) => window.removeEventListener('hashchange', fn));
  vi.unstubAllGlobals();
});

describe('router', () => {
  it('keeps a slow page from writing into the page opened after it', async () => {
    const { route, start, go } = await import('../src/router');
    let finish = () => {};
    const tidied = vi.fn();
    route('/slow', async (root) => {
      await new Promise<void>((r) => (finish = r));
      root.append('late');
      return tidied;
    });
    route('/next', (root) => void root.append('next'));
    location.hash = '/slow';
    await settle(); // that change's own event must not reach the router under test
    start(
      () => {},
      () => {},
    );
    await settle();
    go('/next');
    await settle();
    expect(main().textContent).toBe('next');
    finish();
    await settle();
    expect(main().textContent).toBe('next');
    expect(tidied).toHaveBeenCalledOnce();
  });

  it('counts a page when it opens, and not one that only sends you on', async () => {
    const { route, start, go } = await import('../src/router');
    route('/a', () => go('/b'));
    route('/b', (root) => void root.append('b'));
    const seen: string[] = [];
    location.hash = '/a';
    await settle(); // that change's own event must not reach the router under test
    start(
      (p) => seen.push(p),
      () => {},
    );
    await settle();
    expect(seen).toEqual(['/b']);
  });

  it('shows something useful when a page breaks, and survives a broken link', async () => {
    const { route, start, go } = await import('../src/router');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    route('/fit/:id', (root, p) => void root.append(`fit ${p.id}`));
    route('/bad', () => {
      throw new Error('boom');
    });
    location.hash = '/bad';
    await settle(); // that change's own event must not reach the router under test
    start(
      () => {},
      (root) => root.append('sorry'),
    );
    await settle();
    expect(main().textContent).toBe('sorry');
    go('/fit/%E0%A4%A');
    await settle();
    expect(main().textContent).toBe('fit %E0%A4%A');
  });
});

describe('fitting film', () => {
  const fitted = async () => {
    const { previewFit, variants } = await import('../src/api');
    const { castFor, fitFilm } = await import('../src/views/hero-scan');
    const { templateHand } = await import('../src/draw/art');
    const r = previewFit(scan, answers);
    const pool = variants().filter((v) => !v.specCheck);
    const hand = { lengthMm: 186, length: 186, knuckles: 79, index: 78, points: templateHand(186), tone: 1 };
    const c = castFor(r.fit, pool, hand, answers, { best: r.recommendation.picks[0]!, tiers: r.tiers! }, 2)!;
    return { c, fitFilm };
  };

  it('opens the dart you tap, instead of starting the scan again', async () => {
    reduced(true);
    const { c, fitFilm } = await fitted();
    const tapped: string[] = [];
    const film = fitFilm(c, (tier) => tapped.push(tier));
    document.body.append(film.el);
    await film.done;
    const cards = [...film.el.querySelectorAll<HTMLElement>('.hs-card')];
    expect(cards.length).toBeGreaterThan(1);
    expect(film.el.querySelector('a[href="#/scan"]')).toBeNull();
    cards.forEach((x) => x.click());
    expect(tapped).toEqual(c.options.map((o) => o.tier));
  });

  it('is one link on the home page, with no links inside it', async () => {
    reduced(true);
    const { heroScan } = await import('../src/views/hero-scan');
    const { variants } = await import('../src/api');
    const el = heroScan(variants().filter((v) => !v.specCheck))!;
    document.body.append(el);
    await settle();
    expect(el.querySelectorAll('.hs-card').length).toBeGreaterThan(1);
    expect(el.querySelector('a, button')).toBeNull();
  });
});

describe('questions', () => {
  const open = async (session: object) => {
    sessionStorage.setItem('df_session', JSON.stringify(session));
    const { questionsView } = await import('../src/views/questions');
    location.hash = '/questions';
    questionsView(main());
    const legend = () => main().querySelector('.step:not([hidden]) legend')!.textContent;
    const next = () => main().querySelector<HTMLElement>('.quiz-nav .btn:not(.link):not([hidden])')!.click();
    const form = main().querySelector('form')!;
    // What Enter in a text field does.
    const enter = () => form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    return { legend, next, enter, height: main().querySelector<HTMLInputElement>('#height')! };
  };

  it('goes one question on when you press Enter, never past the rest', async () => {
    const q = await open({ measurements: { ...scan, unscaled: true } });
    q.next();
    const before = q.legend();
    q.height.value = '181';
    q.enter();
    expect(location.hash).toBe('#/questions');
    expect(q.legend()).not.toBe(before);
  });

  it('puts an impossible height straight at once', async () => {
    const q = await open({ measurements: scan });
    q.next();
    const at = q.legend();
    q.height.value = '18';
    q.next();
    expect(q.legend()).toBe(at);
    expect(main().querySelector<HTMLElement>('.quiz .error')!.hidden).toBe(false);
  });

  it('asks what kind of hand it is only when there was no scan', async () => {
    const withScan = await open({ measurements: scan });
    expect(main().querySelector('input[name="handType"]')).toBeNull();
    void withScan;
    main().replaceChildren();
    await open({});
    expect(main().querySelector('input[name="handType"]')).not.toBeNull();
  });
});

describe('texts that change', () => {
  it('lets a counter tick on without blurring at every step', async () => {
    const { softSwap, setText } = await import('../src/motion');
    const el = document.createElement('p');
    el.textContent = 'looking';
    document.body.append(el);
    softSwap(el, 'measuring 1');
    setText(el, 'measuring 2');
    await settle(160);
    expect(el.textContent).toBe('measuring 2');
    setText(el, 'measuring 3');
    await settle(260);
    expect(el.textContent).toBe('measuring 3');
    expect(el.className).toBe('');
  });
});

describe('visitor counts', () => {
  it('never carry a fit id, only our own path and campaign tags', async () => {
    const { cleanUrl, postedOn, routeOf } = await import('../src/analytics');
    expect(routeOf('/fit/0b1c/pro')).toBe('/fit/[id]/pro');
    expect(postedOn('?utm_source=TikTok&van=Anna')).toBe('tiktok');
    expect(postedOn('?utm_source=insta-nl')).toBe('insta-nl');
    expect(postedOn('?utm_source=<b>')).toBeNull();
    expect(postedOn('')).toBeNull();
    expect(cleanUrl('https://findyourdarts.com/fit/[id]?van=Anna&utm_source=tiktok#/fit/0b1c')).toBe(
      'https://findyourdarts.com/fit/[id]?utm_source=tiktok',
    );
  });
});

describe('scan geometry', () => {
  it('leaves room under the card for a large hand on an upright phone', async () => {
    const { cardGuide } = await import('../src/scan/scanner');
    const [w, h] = [1080, 1920];
    const g = cardGuide(w, h);
    const pxPerMm = (g.w * w) / 85.6;
    const cardBottom = g.y * h + 53.98 * pxPerMm;
    // 215 mm is about the 95th percentile for men; the hand gate wants 2% clear at every edge.
    expect(cardBottom + 215 * pxPerMm).toBeLessThan(0.98 * h);
    // Thumb to little finger, spread for the scan: about 180 mm.
    expect(180 * pxPerMm).toBeLessThan(0.96 * w);
    // The viewfinder shows 2 : 3 of the picture, so the frame must lie inside that.
    const hidden = (1 - w / h / (2 / 3)) / 2;
    expect(g.y).toBeGreaterThan(hidden);
  });

  it('measures the proportions of a hand on a photo without a card', async () => {
    const { measureStillFree } = await import('../src/scan/scanner');
    const { templateHand } = await import('../src/draw/art');
    const pts = templateHand(185).map((p) => ({ x: (p.x + 200) / 400, y: (p.y + 250) / 400, z: 0 }));
    const r = measureStillFree(pts, 1000, 1000);
    expect(r.measurements.unscaled).toBe(true);
    expect(r.measurements.handLengthMm).toBeCloseTo(185, 0);
    expect(r.landmarksMm).toHaveLength(21);
  });
});

describe('QR codes to the scan', () => {
  it('are whole codes: 29 × 29 with the three corner marks', async () => {
    const { qrRows } = await import('../src/draw/qr');
    for (const lang of ['nl', 'en', 'de'] as const) {
      const rows = qrRows(lang);
      expect(rows).toHaveLength(29);
      expect(rows.every((r) => r.length === 29)).toBe(true);
      expect(rows[0]!.startsWith('11111110') && rows[0]!.endsWith('01111111')).toBe(true);
      expect(rows[28]!.startsWith('11111110')).toBe(true);
    }
  });
});
