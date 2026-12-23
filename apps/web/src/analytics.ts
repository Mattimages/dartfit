/**
 * Visitor counts (Vercel Web Analytics: cookieless, aggregated). Hash routes are sent as paths, and
 * ids are replaced by the route pattern, so no fit id ever leaves the page.
 *
 * A few moments inside a screen count as pages of their own ("/scan/camera", "/shop"), so the
 * numbers show where people stop. They carry nothing about the person or the fit.
 */
import { inject, pageview } from '@vercel/analytics';
import { DEMO } from './api';
import type { Status } from './scan/scanner';

/** Why the scan could not start: refused, no camera, in use elsewhere, or no hand model. */
export type Blocked = 'denied' | 'none' | 'busy' | 'model';

export type Step =
  | '/scan/camera'
  | `/scan/blocked/${Blocked}`
  /** 20 seconds in the viewfinder without a result, and the hint that was on screen by then. */
  | `/scan/stuck/${Status}`
  | '/scan/photo'
  | '/scan/skipped'
  | '/fitting/done'
  | '/save'
  | '/save/done'
  | '/save/later'
  | '/shop'
  /** Looked at the dart in their own hand. */
  | '/result/in-hand'
  | `/from/${string}`;

export const routeOf = (path: string) => path.replace(/^\/fit\/[^/]+/, '/fit/[id]');

/**
 * The address an event is counted under: our own path, without the hash (it can hold a fit id) and
 * without any query except campaign tags.
 */
export function cleanUrl(url: string): string {
  const u = new URL(url);
  u.hash = '';
  for (const key of [...u.searchParams.keys()]) if (!/^utm_/.test(key)) u.searchParams.delete(key);
  return u.toString();
}

/** Where a link of ours was posted (`?utm_source=tiktok`), or null. Only a short plain word. */
export function postedOn(search: string): string | null {
  const s = new URLSearchParams(search).get('utm_source')?.toLowerCase() ?? '';
  return /^[a-z]{2,16}(-[a-z]{2})?$/.test(s) ? s : null;
}

export function startAnalytics(): void {
  if (DEMO) return;
  inject({
    mode: import.meta.env.PROD ? 'production' : 'development',
    disableAutoTrack: true,
    beforeSend: (e) => ({ ...e, url: cleanUrl(e.url) }),
  });
  // The statistics can't be split by campaign tag on our plan, so an arrival counts as a page.
  const from = postedOn(location.search);
  if (from) trackStep(`/from/${from}`);
  // Every shop link on the site, wherever it is.
  document.addEventListener('click', (e) => {
    if ((e.target as Element | null)?.closest?.('a[rel~="sponsored"]')) trackStep('/shop');
  });
}

export function trackPage(path: string): void {
  if (DEMO) return;
  const p = routeOf(path);
  pageview({ route: p, path: p });
}

export const trackStep = (step: Step): void => trackPage(step);
