import { giftEntry } from '../draw/doors';
import { setText, softSwap } from '../motion';
import { handArt } from '../draw/art';
import { turnGuide } from '../draw/turn-guide';
import { LOOKS_TOTAL } from '../scan/turn';
import { checkHandFrame, mergeScans, type Landmark, type Pt, type Quad } from '@dartfit/engine';
import { h, s } from '../h';
import { getLang, t, type Key } from '../i18n';
import { go } from '../router';
import { session, update } from '../store';
import { trackStep, type Blocked } from '../analytics';
import { qrCode } from '../draw/qr';
import { loadDetector, prefetchDetector, type SeenHand } from '../scan/detector';
import {
  cardGuide,
  Scanner,
  measureStill,
  measureStillFree,
  type ScanResult,
  type Status,
} from '../scan/scanner';

const BONES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
  [0, 17],
];

/** object-fit: cover mapping between source pixels (video or photo) and displayed CSS pixels. */
function cover(src: { w: number; h: number }, box: DOMRect) {
  const vw = src.w || 1;
  const vh = src.h || 1;
  const k = Math.max(box.width / vw, box.height / vh);
  const ox = (box.width - vw * k) / 2;
  const oy = (box.height - vh * k) / 2;
  return {
    toDisplay: (p: Pt) => ({ x: p.x * k + ox, y: p.y * k + oy }),
    toVideo: (p: Pt) => ({ x: (p.x - ox) / k, y: (p.y - oy) / k }),
    k,
  };
}

/**
 * How to lay it out: the pasje at the top of the frame, the hand flat below it, both at their real
 * sizes relative to each other (a card is 85.6 mm wide, a hand about 185 mm long). The hand is the
 * same skin-toned drawing as the landing film.
 */
function setupDiagram(withCard = true): SVGElement {
  // Without a card (the default since 12 Dec) only the hand, centred.
  if (!withCard) {
    const hand = handArt({ lengthMm: 185 });
    hand.setAttribute('x', '95');
    hand.setAttribute('y', '16');
    hand.setAttribute('width', '150');
    hand.setAttribute('height', '176');
    hand.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    return s(
      'svg',
      { class: 'drawing', viewBox: '0 0 340 200', role: 'img', 'aria-label': t('scan.setup.free') },
      s('rect', {
        x: 20,
        y: 8,
        width: 300,
        height: 184,
        rx: 24,
        fill: 'none',
        stroke: 'var(--ink)',
        'stroke-width': 2,
      }),
      hand,
    );
  }
  // Side by side (owner, 18 Nov: shorter): the pasje on the left, the drawn hand on the right,
  // both at about real scale (a 185 mm hand is a little over twice the card's 85.6 mm).
  const cardW = 112;
  const cardH = cardW / (85.6 / 53.98);
  const cardX = 40;
  const cardY = 100 - cardH / 2;
  const hand = handArt({ lengthMm: 185 });
  hand.setAttribute('x', '160');
  hand.setAttribute('y', '16');
  hand.setAttribute('width', '150');
  hand.setAttribute('height', '176');
  hand.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  // The label on two lines, split at the last space, so longer languages still fit the card.
  const label = t('scan.card_any');
  const cut = label.lastIndexOf(' ');
  const lines = cut > 0 ? [label.slice(0, cut), label.slice(cut + 1)] : [label];
  const cx = cardX + cardW / 2;
  const top = cardY + cardH / 2 - ((lines.length - 1) * 16) / 2 + 4.5;
  return s(
    'svg',
    { class: 'drawing', viewBox: '0 0 340 200', role: 'img', 'aria-label': t('scan.setup') },
    s('rect', {
      x: 20,
      y: 8,
      width: 300,
      height: 184,
      rx: 24,
      fill: 'none',
      stroke: 'var(--ink)',
      'stroke-width': 2,
    }),
    s('rect', {
      x: cardX,
      y: cardY,
      width: cardW,
      height: cardH,
      rx: 6,
      fill: 'var(--green-soft)',
      stroke: 'var(--green)',
      'stroke-width': 2,
      'stroke-dasharray': '6 4',
    }),
    s(
      'text',
      { x: cx, y: top, 'text-anchor': 'middle', class: 'dimtext cardtext' },
      ...lines.map((l, i) => s('tspan', { x: cx, dy: i ? 16 : 0 }, l)),
    ),
    hand,
  );
}

/** Scans of one hand that are kept; more add next to nothing. */
const MOST_SCANS = 5;
const NO_CAMERA = import.meta.env.VITE_NO_CAMERA === '1';

const RESCUE: Record<Blocked, Key> = {
  denied: 'scan.blocked.sub',
  none: 'scan.blocked.none',
  busy: 'scan.blocked.busy',
  model: 'scan.nomodel.sub',
};

/** The back camera in a good size; when the phone can't give that, or was busy, whichever camera it has. */
async function openCamera(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false,
    });
  } catch (e) {
    if (whyBlocked(e) !== 'busy') throw e;
    await new Promise((r) => setTimeout(r, 500));
    // Still the back camera first: any camera at all is the one facing you on most phones.
    return navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .catch(() => navigator.mediaDevices.getUserMedia({ video: true, audio: false }));
  }
}
function whyBlocked(e: unknown): Blocked {
  const name = (e as { name?: string } | null)?.name ?? '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  // No camera, or a page that may not ask for one (no https): then there is no mediaDevices at all.
  if (name === 'NotFoundError' || name === 'TypeError') return 'none';
  return 'busy';
}

export function scanView(root: HTMLElement, _params?: Record<string, string>, query?: URLSearchParams) {
  let stream: MediaStream | null = null;
  let scanner: Scanner | null = null;
  let disposed = false;
  // Scanning your own hand: not a gift any more.
  if (session().gift) update({ gift: false });

  const status = h('p', { class: 'status', role: 'status', 'aria-live': 'polite' });
  const bar = h('span');
  const meter = h('div', { class: 'meter', 'aria-hidden': 'true' }, bar);
  const video = h('video', { playsinline: true, muted: true, autoplay: true }) as HTMLVideoElement;
  const overlay = h('canvas', { 'aria-hidden': 'true' }) as HTMLCanvasElement;
  const freeze = h('canvas', { hidden: true, 'aria-hidden': 'true' }) as HTMLCanvasElement;
  // The card guide also carries the privacy line, where the card goes (owner, 22 Nov).
  const guide = h(
    'div',
    { class: 'guide', 'aria-hidden': 'true' },
    h('span', null, t('scan.card_here')),
    h('small', null, t('scan.vf.cover')),
  );
  const tapLayer = h('div', {
    class: 'tap-layer',
    hidden: true,
    role: 'application',
    'aria-label': t('scan.tap_hint'),
  });
  // A standing hint in the viewfinder: how to hold the hand (on the table with a card; any flat
  // way without one).
  const vfHint = h('p', { class: 'vf-hint', 'aria-hidden': 'true' });
  const camera = h('div', { class: 'camera', hidden: true }, video, freeze, overlay, guide, vfHint, tapLayer);
  const tapBtn = h('button', { class: 'vf-tap', type: 'button', hidden: true }, t('scan.tap_fallback'));
  // Under a photo in tap mode: no card to point out after all.
  const noCardBtn = h('button', { class: 'btn ghost', type: 'button', hidden: true }, t('scan.photo.nocard'));

  // The flow (owner, 12 Dec: people weren't doing the scan): no card by default. One button opens
  // the camera straight into the no-card scan; a pasje is an optional extra for more precision,
  // here (with the photo route, which needs the card for scale) and in the viewfinder itself.
  const startBtn = h('button', { class: 'btn block', type: 'button' }, t('scan.start'));
  startBtn.addEventListener('click', () => void startCamera(false));
  /** A photo with the card beside the hand (exact size) or of the hand alone (its proportions). */
  const photoField = (id: string) =>
    h('input', { type: 'file', accept: 'image/*', id, hidden: true }) as HTMLInputElement;
  const photoInput = photoField('photo');
  const photoFree = photoField('photo-free');
  const photoButton = (free: boolean, cls = 'btn ghost') => {
    const b = h('button', { class: cls, type: 'button' }, t(free ? 'scan.photo.free' : 'scan.photo'));
    b.addEventListener('click', () => (free ? photoFree : photoInput).click());
    return b;
  };
  const cardBtn = h('button', { class: 'btn ghost', type: 'button' }, t('scan.extra.btn'));
  cardBtn.addEventListener('click', () => void startCamera(true));
  const startRow = h('div', { class: 'stack scan-start' }, startBtn);
  const extra = h(
    'div',
    { class: 'scan-extra' },
    // The precise route stands out (owner, 16 Dec): a badge in the page's own green, no new colour.
    h('span', { class: 'scan-extra-badge' }, t('scan.extra.badge')),
    h('p', null, t('scan.extra')),
    h('div', { class: 'scan-extra-actions' }, cardBtn, photoButton(false, 'btn link')),
  );
  const giftOnly = giftEntry(t('home.gift.title'), t('home.gift.sub'));
  /** Under a photo that did not work: pick another one. */
  const again = h('div', { class: 'actions scan-again' });
  /** On to the questions without a scan: the hand is then estimated from height and hand type. */
  const skipScan = (cls = 'btn link') => {
    const b = h('button', { class: cls, type: 'button' }, t('scan.skip'));
    b.addEventListener('click', () => {
      trackStep('/scan/skipped');
      update({
        measurements: undefined,
        scans: undefined,
        landmarksMm: undefined,
        skin: undefined,
        answers: undefined,
      });
      go('/questions');
    });
    return b;
  };
  /** The camera or the hand model isn't available: what to do, right where the player is looking. */
  const rescue = h('div', { class: 'scan-rescue', role: 'alert', hidden: true });

  // At a computer: carry on on the phone, which has the better camera (shown on big screens only).
  const onPhone = h(
    'div',
    { class: 'scan-qr' },
    qrCode(getLang()),
    h('div', null, h('b', null, t('scan.qr.title')), h('p', null, t('scan.qr.sub'))),
  );

  // In the viewfinder of the no-card scan: add a pasje after all, for a more precise measurement.
  const addCard = h('button', { class: 'vf-addcard', type: 'button', hidden: true }, t('scan.vf.addcard'));
  // Which way to turn the hand, in the scan without a card.
  const guideTurn = turnGuide();
  camera.append(addCard, tapBtn, guideTurn.el);
  // Stuck in the viewfinder for a while: tips, and a photo or no scan as the way out (no dead end).
  const stuckText = h('p', null, t('scan.stuck'));
  const stuckActions = h('div', { class: 'actions' });
  const stuck = h('div', { class: 'scan-stuck', hidden: true, role: 'note' }, stuckText, stuckActions);
  // Over the viewfinder, where the player is looking (in place of the standing hint).
  camera.append(stuck);
  // Builds without the hand model (only the embedded preview) measure with a ruler instead; the
  // real site has no ruler option.
  const intro = NO_CAMERA
    ? h(
        'div',
        { class: 'stack scan-intro' },
        h('p', { class: 'lead' }, t('scan.unavailable')),
        h('div', { class: 'actions' }, h('a', { class: 'btn', href: '#/manual' }, t('scan.manual'))),
        giftOnly,
      )
    : h(
        'div',
        { class: 'stack scan-intro' },
        h('figure', { class: 'sheet narrow' }, setupDiagram(false)),
        rescue,
        startRow,
        onPhone,
        extra,
        giftOnly,
      );

  const page = h(
    'section',
    { class: 'stack scan-page' },
    h('h1', null, t('scan.title')),
    intro,
    camera,
    meter,
    status,
    h('div', { class: 'actions scan-tap' }, noCardBtn),
    again,
    photoInput,
    photoFree,
  );
  root.append(page);
  meter.hidden = true;
  // The hand model is a few megabytes: fetch it while the player reads, so the scan starts at once.
  if (!NO_CAMERA) prefetchDetector();

  // A new hint blurs in over the old one; the measuring counter just ticks. While we look for the
  // hand or measure, the words shimmer so it reads as working, not stuck.
  let lastKey = '';
  const WORKING = new Set<string>([
    'scan.loading',
    'scan.status.no_hand',
    'scan.status.no_hand.free',
    'scan.status.measuring',
    'scan.status.measuring.free',
  ]);
  const say = (key: Key, vars: Record<string, string | number> = {}, ok = false) => {
    const text = t(key, vars);
    if (key === lastKey) setText(status, text);
    else softSwap(status, text);
    lastKey = key;
    status.dataset.ok = String(ok);
    status.classList.toggle('shimmer', WORKING.has(key));
  };

  let lastLm: Landmark[] | null = null;
  /** The card's outline in the picture, so the player sees that it is found. */
  let lastCard: Quad | null = null;
  /** Set when the player uses a photo instead of the live camera. */
  let still: { lm: Landmark[]; w: number; h: number } | null = null;
  const srcDims = () => (still ? { w: still.w, h: still.h } : { w: video.videoWidth, h: video.videoHeight });
  const drawOverlay = () => {
    const box = camera.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    overlay.width = Math.round(box.width * dpr);
    overlay.height = Math.round(box.height * dpr);
    const ctx = overlay.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, box.width, box.height);
    const dims = srcDims();
    const map = cover(dims, box);
    if (lastCard) {
      ctx.beginPath();
      for (const p of lastCard.map(map.toDisplay)) ctx.lineTo(p.x, p.y);
      ctx.closePath();
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#3db37a';
      ctx.stroke();
    }
    if (!lastLm) return;
    const P = (i: number) => {
      const p = lastLm![i]!;
      return map.toDisplay({ x: p.x * dims.w, y: p.y * dims.h });
    };
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    for (const [a, b] of BONES) {
      const p = P(a);
      const q = P(b);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    ctx.fillStyle = '#e5484d';
    for (let i = 0; i < 21; i++) {
      const p = P(i);
      ctx.beginPath();
      ctx.arc(p.x, p.y, i % 4 === 0 ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const placeGuide = () => {
    const box = camera.getBoundingClientRect();
    const map = cover(srcDims(), box);
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const g = cardGuide(vw, vh);
    const gw = g.w * vw;
    const a = map.toDisplay({ x: g.x * vw, y: g.y * vh });
    const b = map.toDisplay({ x: g.x * vw + gw, y: g.y * vh + gw / (85.6 / 53.98) });
    Object.assign(guide.style, {
      left: `${a.x}px`,
      top: `${a.y}px`,
      width: `${b.x - a.x}px`,
      height: `${b.y - a.y}px`,
    });
  };

  /** Who measures again gets the middle of all scans of this hand (a new start from home forgets them). */
  const keep = (r: ScanResult) => {
    const scans = [...(session().scans ?? []), r.measurements].slice(-MOST_SCANS);
    update({ scans, measurements: mergeScans(scans), landmarksMm: r.landmarksMm, skin: r.skin });
  };

  // ── Tap mode ────────────────────────────────────────────────────────
  let taps: Pt[] = [];
  const enterTapMode = () => {
    scanner?.stop();
    if (!still) {
      freeze.width = video.videoWidth;
      freeze.height = video.videoHeight;
      freeze.getContext('2d')?.drawImage(video, 0, 0);
      lastLm = null;
      lastCard = null;
    }
    freeze.hidden = false;
    video.hidden = true;
    guide.hidden = true;
    tapLayer.hidden = false;
    tapBtn.hidden = true;
    noCardBtn.hidden = !still;
    // The picture stands still now, so there must be a way back to the live one.
    if (!still) again.replaceChildren(backToCamera, skipScan());
    clearTimeout(stuckTimer);
    stuck.hidden = true;
    vfHint.hidden = true;
    guideTurn.hide();
    taps = [];
    drawOverlay();
    say('scan.tap_hint');
  };
  const drawTaps = () => {
    const ctx = overlay.getContext('2d');
    if (!ctx) return;
    drawOverlay();
    ctx.fillStyle = '#3db37a';
    ctx.strokeStyle = '#3db37a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    taps.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    if (taps.length === 4) ctx.closePath();
    ctx.stroke();
    for (const p of taps) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  tapLayer.addEventListener('pointerdown', (e) => {
    const box = camera.getBoundingClientRect();
    taps.push({ x: e.clientX - box.left, y: e.clientY - box.top });
    drawTaps();
    if (taps.length < 4) {
      say('scan.tap_count', { n: taps.length });
      return;
    }
    const map = cover(srcDims(), box);
    const corners = taps.map(map.toVideo) as Quad;
    if (still) {
      const r = measureStill(still.lm, freeze, corners);
      if (r) {
        keep(r);
        go('/hand');
        return;
      }
      say('scan.photo.badcorners');
      taps = [];
      setTimeout(drawTaps, 600);
      return;
    }
    if (!scanner?.measureWithCorners(freeze, corners)) {
      say('scan.photo.badcorners');
      taps = [];
      setTimeout(drawTaps, 600);
    }
  });
  tapBtn.addEventListener('click', enterTapMode);
  // The same button inside the tips, which lie over the first one.
  const tapHere = h('button', { class: 'btn', type: 'button', hidden: true }, t('scan.tap_fallback'));
  tapHere.addEventListener('click', enterTapMode);
  const backToCamera = h('button', { class: 'btn ghost', type: 'button' }, t('scan.tap_back'));
  backToCamera.addEventListener('click', () => {
    freeze.hidden = true;
    video.hidden = false;
    tapLayer.hidden = true;
    taps = [];
    again.replaceChildren();
    void video.play().catch(() => {});
    setMode();
    runScanner();
  });
  /** The photo's hand without a card: its proportions, sized by the player's height later on. */
  const finishFree = () => {
    const r = still && measureStillFree(still.lm, still.w, still.h, freeze);
    if (!r) return false;
    keep(r);
    go('/hand');
    return true;
  };
  noCardBtn.addEventListener('click', finishFree);

  // ── Start ───────────────────────────────────────────────────────────
  let noCard = true;
  let stuckTimer: ReturnType<typeof setTimeout> | undefined;
  let detector: Awaited<ReturnType<typeof loadDetector>> | null = null;
  let starting = false;
  // Old links (#/scan?nocard=1) land on the same page: no card is the default now.
  const startCamera = async (card: boolean) => {
    // One camera at a time: a second tap while the permission prompt is up does nothing.
    if (starting) return;
    starting = true;
    noCard = !card;
    rescue.hidden = true;
    // Load the model while the permission question is up.
    const model = loadDetector();
    model.catch(() => {});
    try {
      stream = await openCamera();
    } catch (e) {
      starting = false;
      if (!disposed) showRescue(whyBlocked(e));
      return;
    }
    if (disposed) return stopCamera();
    trackStep('/scan/camera');
    video.srcObject = stream;
    await video.play().catch(() => {});
    openViewfinder();
    meter.hidden = false;
    say('scan.loading');
    // Loading for long: say so, with a way on, instead of a camera picture where nothing happens.
    clearTimeout(stuckTimer);
    stuckTimer = setTimeout(() => {
      if (disposed || camera.hidden) return;
      stuckText.textContent = t('scan.slow');
      stuckActions.replaceChildren(skipScan());
      stuck.hidden = false;
      vfHint.hidden = true;
    }, 12_000);
    await new Promise((r) =>
      video.readyState >= 1
        ? r(null)
        : video.addEventListener('loadedmetadata', () => r(null), { once: true }),
    );
    // A computer's webcam gives a wide picture, a phone held upright a tall one.
    camera.classList.toggle('wide', video.videoWidth > video.videoHeight);
    setMode();
    try {
      detector = await model;
    } catch {
      starting = false;
      clearTimeout(stuckTimer);
      if (disposed) return;
      stopCamera();
      closeViewfinder();
      showRescue('model');
      return;
    }
    if (disposed) return;
    // Which backend runs is for debugging only, so it lives on the element, not on screen.
    camera.dataset.detector = detector.kind;
    // Takes the "loading takes long" note away again.
    setMode();
    runScanner();
  };

  const stopCamera = () => stream?.getTracks().forEach((tr) => tr.stop());
  /** The viewfinder takes the page's place: title away, so the hints under it stay on screen. */
  const openViewfinder = () => {
    page.classList.add('scanning');
    intro.hidden = true;
    camera.hidden = false;
    window.scrollTo({ top: 0 });
  };
  const closeViewfinder = () => {
    page.classList.remove('scanning');
    camera.hidden = true;
    meter.hidden = true;
    softSwap(status, '');
    intro.hidden = false;
  };

  /** No camera, or no hand model: say so where the player is looking, with every way on. */
  const showRescue = (why: Blocked) => {
    trackStep(`/scan/blocked/${why}`);
    const retry = h('button', { class: 'btn ghost', type: 'button' }, t('scan.rescue.retry'));
    retry.addEventListener('click', () => void startCamera(!noCard));
    rescue.replaceChildren(
      h('b', null, t(why === 'model' ? 'scan.nomodel' : 'scan.blocked')),
      h('p', null, t(RESCUE[why])),
      h(
        'div',
        { class: 'actions' },
        // A photo needs the same model, so it is only offered when that loads.
        why === 'model' ? null : photoButton(true, 'btn'),
        retry,
        skipScan(),
      ),
    );
    startRow.hidden = true;
    rescue.hidden = false;
    rescue.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  /** Viewfinder dressing for the current mode: the card guide, or the free-hand hint. */
  const setMode = () => {
    // Without a card the drawing says it all, from the start: palm to the camera, and turn it around.
    if (noCard) guideTurn.show({ ask: 'round', fingers: 0, thumbLeft: false, progress: 0 });
    else guideTurn.hide();
    vfHint.textContent = noCard ? '' : t('scan.vf.table');
    vfHint.hidden = noCard;
    stuck.hidden = true;
    addCard.hidden = !noCard;
    camera.classList.toggle('nocard-live', noCard);
    guide.hidden = noCard;
    if (!noCard) placeGuide();
  };

  // The optional extra, mid-scan: switch to the card scan without leaving the viewfinder.
  addCard.addEventListener('click', () => {
    if (!noCard) return;
    noCard = false;
    if (!detector) {
      // The hand model is still loading: the scan starts with the card once it is there.
      const slow = stuck.hidden;
      setMode();
      stuck.hidden = slow;
      vfHint.hidden = !slow;
      return;
    }
    scanner?.stop();
    clearTimeout(stuckTimer);
    lastLm = null;
    drawOverlay();
    setMode();
    runScanner();
  });

  const runScanner = () => {
    if (!detector) return;
    /** The last hint on screen: what someone who gets stuck was stuck on. */
    let hinted: Status = 'no_hand';
    bar.style.width = '0%';
    scanner = new Scanner(
      video,
      detector,
      {
        status: (s: Status, progress: number) => {
          hinted = s;
          bar.style.width = `${Math.round(progress * 100)}%`;
          if (s === 'measuring')
            say(
              noCard ? 'scan.status.measuring.free' : 'scan.status.measuring',
              noCard
                ? { n: Math.round(progress * LOOKS_TOTAL), total: LOOKS_TOTAL }
                : { n: Math.round(progress * 18), total: 18 },
              true,
            );
          else if (s === 'done') say('scan.status.done', {}, true);
          // Without a card the hand needn't lie on a table, so those hints don't say "lay".
          else if (noCard && (s === 'no_hand' || s === 'palm' || s === 'fingers_bent' || s === 'hand_tilted'))
            say(`scan.status.${s}.free` as Key);
          else say(`scan.status.${s}` as Key);
          // The card isn't found by itself: the button to point it out takes the hint's place.
          tapHere.hidden = s !== 'tap_needed';
          tapBtn.hidden = tapHere.hidden || !stuck.hidden;
          vfHint.hidden = !tapHere.hidden || !stuck.hidden || !guideTurn.el.hidden;
        },
        turn: (now) => guideTurn.show(now),
        landmarks: (lm) => {
          lastLm = lm;
          drawOverlay();
        },
        card: (quad) => {
          lastCard = quad;
          guide.classList.toggle('ok', !!quad);
        },
        done: (r) => {
          clearTimeout(stuckTimer);
          keep(r);
          go('/hand');
        },
      },
      noCard,
    );
    scanner.start();
    clearTimeout(stuckTimer);
    stuckTimer = setTimeout(() => {
      if (disposed || camera.hidden) return;
      trackStep(`/scan/stuck/${hinted}`);
      stuckText.textContent = t(noCard ? 'scan.stuck.free' : 'scan.stuck');
      stuckActions.replaceChildren(tapHere, photoButton(noCard), skipScan());
      stuck.hidden = false;
      tapBtn.hidden = true;
      vfHint.hidden = true;
    }, 20000);
  };

  // ── Photo instead of the live camera ───────────────────────────────
  let palmPhoto = false;
  const usePhoto = async (input: HTMLInputElement, free: boolean) => {
    const file = input.files?.[0];
    if (!file) return;
    // Picking the same photo again must count as a new choice.
    input.value = '';
    trackStep('/scan/photo');
    lastCard = null;
    stuck.hidden = true;
    addCard.hidden = true;
    vfHint.hidden = true;
    guideTurn.hide();
    clearTimeout(stuckTimer);
    scanner?.stop();
    stopCamera();
    again.replaceChildren();
    const retry = (key: Key) => {
      say(key);
      again.replaceChildren(photoButton(free), skipScan());
    };
    const img = new Image();
    const url = URL.createObjectURL(file);
    try {
      img.src = url;
      await img.decode();
    } catch {
      retry('scan.photo.unreadable');
      return;
    } finally {
      URL.revokeObjectURL(url);
    }
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    freeze.width = Math.round(img.naturalWidth * scale);
    freeze.height = Math.round(img.naturalHeight * scale);
    freeze.getContext('2d')?.drawImage(img, 0, 0, freeze.width, freeze.height);
    openViewfinder();
    meter.hidden = true;
    camera.classList.add('still');
    camera.style.aspectRatio = `${freeze.width} / ${freeze.height}`;
    freeze.hidden = false;
    video.hidden = true;
    guide.hidden = true;
    say('scan.loading');
    let detector;
    try {
      detector = await loadDetector();
    } catch {
      retry('scan.nomodel');
      return;
    }
    // The detector looks at the photo another way each time it finds nothing, and tracks across
    // calls: keep looking a few times, then once more to refine what was found.
    const look = () => detector.detect(freeze, performance.now()).catch(() => null);
    let seen: SeenHand | null = null;
    for (let i = 0; i < 6 && !seen && !disposed; i++) seen = await look();
    if (seen) seen = (await look()) ?? seen;
    const lm = seen?.lm ?? null;
    if (disposed) return;
    // A photo gets one chance, so it gets the most room.
    let gate: Status | null = checkHandFrame(lm ?? undefined, {
      aspect: freeze.width / freeze.height,
      ease: 1,
      free,
    });
    // The back of the hand, like the live scan; a second photo of a palm is measured as it is.
    if (seen?.side === 'palm' && gate !== 'out_of_frame' && !palmPhoto) {
      palmPhoto = true;
      gate = 'palm';
    }
    still = lm ? { lm, w: freeze.width, h: freeze.height } : null;
    lastLm = lm;
    drawOverlay();
    if (gate || !still || (free && !finishFree())) {
      const g = gate ?? 'no_hand';
      const soft = free && (g === 'no_hand' || g === 'palm' || g === 'fingers_bent' || g === 'hand_tilted');
      retry(`scan.status.${g}${soft ? '.free' : ''}` as Key);
      return;
    }
    if (!free) enterTapMode();
  };
  photoInput.addEventListener('change', () => void usePhoto(photoInput, false));
  photoFree.addEventListener('change', () => void usePhoto(photoFree, true));

  // "Scan again with a card" (from the result) opens the camera straight into the card scan.
  if (query?.get('card') === '1' && !NO_CAMERA) void startCamera(true);

  const onResize = () => {
    if (!camera.hidden) {
      placeGuide();
      drawOverlay();
    }
  };
  window.addEventListener('resize', onResize);

  return () => {
    disposed = true;
    clearTimeout(stuckTimer);
    scanner?.stop();
    stopCamera();
    window.removeEventListener('resize', onResize);
  };
}
