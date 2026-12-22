/**
 * QR codes that open the scan on a phone, for visitors at a computer: one per language, for
 * https://findyourdarts.com/#/scan?lang=…  Fixed drawings (29 × 29 modules, error level M), made
 * once with qrcode-generator and read back with jsQR, so the site needs no QR code library.
 */
import { s } from '../h';
import { t, type Lang } from '../i18n';

const N = 29;
/** Each row's 29 modules, left to right, as a base-36 number. */
const ROWS: Record<Lang, string> = {
  nl: '8tpc3j,4icpxd,6gn719,6gflul,6gsk7x,4j1q9t,8tz2pr,23gg,58j2xs,4d7hhl,17w9jy,1puc6e,4yks0b,47yhds,3b3e0f,37r3a2,8tapvm,1zopyh,5o4noz,10td9v,59nbas,15jiv,8teq8i,4j2zvi,6gbv1s,6h0dby,6gpswt,4iwk36,8tw77e',
  en: '8udrwf,4jetdt,6gywkd,6ggyn1,6h2vz1,4ioegx,8tz2pr,phc,5jlj87,4ri3sm,5szlys,7d3owp,evash,1toqdb,68kf7p,1b2kkl,8eitk8,4rzel2,8aw0ux,8ls9e4,7bojjy,n2mw,8tv0wo,4j16oh,6gz6ka,6harnl,6gs46v,4imjwt,8udjv4',
  de: '8tc9dr,4iuyip,6h6q8t,6hb8t9,6hd3z1,4j45s1,8tz2pr,wuf4,6luph8,6eu5wx,2gcouo,6ae4oq,5on6ks,40zwmp,8lop8,6ofzoi,6hoowc,5w33at,583s50,4r00zm,4tol4n,qujj,8t9nbw,4j9no2,6h2ad3,6h9iq7,6hcl1a,4ihdoq,8u43xw',
};

/** The dark modules as rows of 0/1, for the drawing and the test. */
export function qrRows(lang: Lang): string[] {
  return ROWS[lang].split(',').map((r) => parseInt(r, 36).toString(2).padStart(N, '0'));
}

export function qrCode(lang: Lang): SVGElement {
  let d = '';
  qrRows(lang).forEach((row, y) => {
    for (const run of row.matchAll(/1+/g)) d += `M${run.index},${y}h${run[0].length}v1h-${run[0].length}z`;
  });
  // Four empty modules all round: scanners need that quiet edge.
  return s(
    'svg',
    { class: 'qr', viewBox: `-4 -4 ${N + 8} ${N + 8}`, role: 'img', 'aria-label': t('scan.qr.alt') },
    s('rect', { x: -4, y: -4, width: N + 8, height: N + 8, fill: '#fff' }),
    s('path', { d, fill: '#0f1b2d', 'shape-rendering': 'crispEdges' }),
  );
}
