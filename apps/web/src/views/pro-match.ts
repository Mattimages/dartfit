/**
 * "Je gooit als …": a page about the pro whose dart is closest to your fit: their dart, what you have in
 * common in a few sentences, the next pros on the list, and a share. Everything comes from the
 * same scoring as the result (engine `scoreVariant` on the catalogue's pro darts).
 */
import { scoreVariant, type Fit, type Pro, type Variant } from '@dartfit/engine';
import { h } from '../h';
import { getLang, t } from '../i18n';
import { go } from '../router';
import { pros, shopFor, variants } from '../api';
import { loadFit } from './load-fit';
import { matchPct } from '../score';
import { dartMedia } from '../media';
import { dartName } from './words';
import { shareBox } from './share';
import { proAvatar, proPortrait } from '../draw/pro-photo';

const slug = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** The static guide page about this pro, in the visitor's language. */
export function proGuideUrl(name: string): string {
  const lang = getLang();
  const dir = lang === 'en' ? 'pros' : lang === 'de' ? 'profis' : 'profs';
  return `/${lang}/${dir}/${slug(name)}/`;
}

export interface RankedPro {
  pro: Pro;
  v: Variant;
  pct: number;
}

/** Every pro whose dart is in the catalogue, best match first. */
export function rankPros(f: Fit): RankedPro[] {
  const byId = new Map(variants().map((v) => [v.id, v]));
  return pros()
    .map((pro) => {
      const v = byId.get(pro.variantId);
      return v && v.tip === f.tip ? { pro, v, pct: matchPct(scoreVariant(f, v).cost) } : null;
    })
    .filter((x): x is RankedPro => !!x)
    .sort((a, b) => b.pct - a.pct);
}

/** What your ideal dart and the pro's dart share, and where they differ, in a few plain sentences. */
function common(f: Fit, v: Variant, name: string): string {
  const ideal = f.barrel;
  const dw = v.weightG - ideal.massG;
  const dl = v.lengthMm - ideal.lengthMm;
  const dd = v.diameterMm - ideal.diameterMm;
  return [
    v.shape ? t(ideal.shape === v.shape ? 'pm.same.shape' : 'pm.other.shape') : '',
    t(Math.abs(dw) < 1 ? 'pm.same.weight' : dw > 0 ? 'pm.heavier' : 'pm.lighter', { name }),
    t(Math.abs(dl) < 2 ? 'pm.same.length' : dl > 0 ? 'pm.longer' : 'pm.shorter', { name }),
    Math.abs(dd) < 0.3 ? '' : t(dd > 0 ? 'pm.thicker' : 'pm.thinner'),
  ]
    .filter(Boolean)
    .join(' ');
}

export async function proMatchView(root: HTMLElement, params: Record<string, string>) {
  const r = await loadFit(root, params.id ?? '');
  if (!r) return;
  const f = r.fit;
  const ranked = rankPros(f);
  const top = ranked[0];
  if (!top) return go(`/fit/${params.id}`);
  const { pro, v, pct } = top;
  const shop = shopFor(v);
  root.append(
    h(
      'section',
      { class: 'stack pm' },
      h(
        'div',
        { class: 'twin pm-hero has-art' },
        proPortrait(pro, { credit: true, eager: true }),
        h('p', { class: 'kicker' }, t('r.twin')),
        h('h1', null, pro.name),
        h('p', null, dartName(v)),
        h('p', { class: 'pm-pct' }, t('fit.win.total', { n: pct })),
      ),
      h('p', { class: 'lead' }, t(pro.exactDart ? 'pm.lead.exact' : 'pm.lead.signature', { name: pro.name })),
      h(
        'article',
        { class: 'card pm-dart' },
        dartMedia(v),
        shop
          ? h(
              'a',
              { class: 'btn block', href: shop.url, target: '_blank', rel: 'noopener sponsored' },
              t('r.search', { shop: shop.name }),
            )
          : null,
      ),
      h('h2', null, t('pm.common')),
      h('p', null, common(f, v, pro.name)),
      ranked.length > 1
        ? h(
            'section',
            { class: 'stack' },
            h('h2', null, t('pm.more')),
            h(
              'ol',
              { class: 'pm-more' },
              ...ranked
                .slice(1, 4)
                .map((x) =>
                  h(
                    'li',
                    null,
                    h(
                      'a',
                      { href: proGuideUrl(x.pro.name) },
                      proAvatar(x.pro),
                      h('b', null, x.pro.name),
                      h('span', null, dartName(x.v)),
                    ),
                    h('span', { class: 'pm-more-pct' }, `${x.pct}%`),
                  ),
                ),
            ),
          )
        : null,
      shareBox({ v, pct, proId: pro.id, proName: pro.name, ideal: f.barrel }),
      h('a', { class: 'btn link', href: proGuideUrl(pro.name) }, t('pm.guide', { name: pro.name })),
      h('a', { class: 'btn ghost block', href: `#/fit/${params.id}` }, t('pm.back')),
    ),
  );
}
