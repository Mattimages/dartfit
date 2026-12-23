/**
 * Pro pages: "Which darts does Luke Littler throw?" for every player in pros.json, in every
 * language, from the catalogue's own specs. A pro's catalogue dart is his signature model unless
 * pros.json marks it as the exact dart he throws; a reported playing weight is quoted with its source.
 */
import type { Lang, Site } from './types';
import { PRO_COPY } from './pros';
import { LISTS } from './lists';
import { carriesName } from './pro-names';
import { FIRST_PUBLISHED, LABELS, LANGS, UPDATED, app, chrome, cta, esc, fold, head, org, pathOf, siteOf, website } from './render';
import type { PageKey } from './types';
import type { EngineFacts } from './samples';
import { priceBand, shopBox, shopLink } from './shop';

export interface VariantRowLite {
  id: string;
  modelId: string;
  brand: string;
  model: string;
  weight: number;
  length: number;
  diameter: number;
  shape: string;
  balance: string;
  grip: number | null;
  tungsten: number;
}
export interface ProRowLite {
  id: string;
  name: string;
  country: string;
  variantId: string;
  exactDart: boolean;
  playingWeightG: number | null;
  sourceUrl: string;
  retired?: boolean;
  note?: Record<Lang, string>;
  /** The note is about the weight, so it goes with that. */
  noteAbout?: 'weight';
}
export interface ProPhotoLite {
  file: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
  cropped: boolean;
}
export interface CatalogueRows {
  variants: VariantRowLite[];
  pros: ProRowLite[];
  /** Pro photos (pro-photos.json), served from /pros/. */
  photos: Record<string, ProPhotoLite>;
  /** Models we have a product photo of (photos.csv), served from /img/. */
  dartPhotos: Set<string>;
}

/** Steel-tip rows from variants.csv (no quoted fields in it). */
export function catalogueRows(variantsCsv: string, prosJson: string, photosJson = '{}', dartPhotosCsv = ''): CatalogueRows {
  const [headLine, ...rows] = variantsCsv.trim().split(/\r?\n/);
  const cols = headLine!.split(',');
  const variants = rows
    .map((l) => {
      const r = l.split(',');
      const at = (k: string) => r[cols.indexOf(k)] ?? '';
      return {
        id: at('id'),
        modelId: at('model_id'),
        brand: at('brand'),
        model: at('model'),
        tip: at('tip'),
        weight: Number(at('weight_g')),
        length: Number(at('length_mm')),
        diameter: Number(at('diameter_mm')),
        shape: at('shape'),
        balance: at('balance'),
        grip: at('grip') ? Number(at('grip')) : null,
        tungsten: Number(at('tungsten_pct')),
      };
    })
    .filter((v) => v.tip === 'steel')
    .map(({ tip: _tip, ...v }) => v);
  const ids = new Set(variants.map((v) => v.id));
  const pros = (JSON.parse(prosJson) as ProRowLite[]).filter((p) => ids.has(p.variantId));
  const dartPhotos = new Set(dartPhotosCsv.split(/\r?\n/).slice(1).map((l) => l.split(',')[0]!));
  return { variants, pros, photos: JSON.parse(photosJson) as Record<string, ProPhotoLite>, dartPhotos };
}

const PHOTO_WORD = { nl: ['Foto', 'bijgesneden'], en: ['Photo', 'cropped'], de: ['Foto', 'zugeschnitten'] };

/** "Foto: <author>, <licence> (bijgesneden)" with links to the original and the licence. */
export function photoCreditHtml(p: ProPhotoLite, lang: Lang): string {
  const [w, cropped] = PHOTO_WORD[lang];
  return `${w}: <a href="${esc(p.source)}" rel="noopener">${esc(p.author)}</a>, <a href="${esc(p.licenseUrl)}" rel="license noopener">${esc(p.license)}</a>${p.cropped ? ` (${cropped})` : ''}`;
}

export const proSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const proPaths = {
  index: (lang: Lang) => `/${lang}/${PRO_COPY[lang].slug}/`,
  pro: (lang: Lang, p: Pick<ProRowLite, 'name'>) => `/${lang}/${PRO_COPY[lang].slug}/${proSlug(p.name)}/`,
};

const locOf = (lang: Lang) => (lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-DE' : 'nl-NL');
const num = (lang: Lang, x: number, d = 1) =>
  x.toLocaleString(locOf(lang), { maximumFractionDigits: d, minimumFractionDigits: 0 });

/** Where a source quote comes from, by name. */
function sourceName(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (host.endsWith('wikipedia.org')) return 'Wikipedia';
  if (host.includes('skysports')) return 'Sky Sports';
  return host;
}

/** The weight a pro really throws; without a source for it, that of their dart in the catalogue. */
export const proWeight = (pro: ProRowLite, v: VariantRowLite) => pro.playingWeightG ?? v.weight;

const AND: Record<Lang, string> = { nl: 'en', en: 'and', de: 'und' };
/** "22, 23 and 24". */
const weightsOf = (lang: Lang, vs: VariantRowLite[]) => {
  const ws = [...new Set(vs.map((v) => v.weight))].sort((a, b) => a - b).map((w) => num(lang, w));
  return ws.length > 1 ? `${ws.slice(0, -1).join(', ')} ${AND[lang]} ${ws[ws.length - 1]}` : ws[0]!;
};

function vars(lang: Lang, pro: ProRowLite, v: VariantRowLite, sizes: VariantRowLite[] = [v]): Record<string, string> {
  return {
    ws: weightsOf(lang, sizes),
    name: pro.name,
    model: `${v.brand} ${v.model}`,
    w: num(lang, v.weight),
    pw: pro.playingWeightG ? num(lang, pro.playingWeightG) : '',
    src: sourceName(pro.sourceUrl),
  };
}

function tpl(text: string, v: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => {
    if (!(k in v)) throw new Error(`unknown placeholder ${m}`);
    return v[k]!;
  });
}

/** Keep meta descriptions inside what search results show. */
const clip = (s: string, max = 152) => (s.length <= max ? s : `${s.slice(0, s.lastIndexOf(' ', max - 1))}…`);
/** The first candidate that fits, so a title or description is never cut mid-sentence. */
const firstFit = (cands: string[], max: number) => cands.find((c) => c.length <= max) ?? clip(cands[cands.length - 1]!, max);

/** The guide that explains each size, linked from the table for whoever opens it. */
const SPEC_GUIDE = { weight: 'weight', length: 'size', diameter: 'size', shape: 'shapes', tungsten: 'tungsten' } as const satisfies Record<string, PageKey>;
const guidePath = (lang: Lang, key: PageKey) => pathOf(lang, siteOf(lang).pages.find((p) => p.key === key)!.slug);

/** The three closest catalogue darts of another model (weight, length, thickness, shape). */
function similar(v: VariantRowLite, all: VariantRowLite[]): VariantRowLite[] {
  const seen = new Set([v.modelId]);
  return all
    .filter((x) => x.modelId !== v.modelId)
    .map((x) => ({
      x,
      d:
        Math.abs(x.weight - v.weight) +
        Math.abs(x.length - v.length) / 3 +
        Math.abs(x.diameter - v.diameter) / 0.3 +
        (x.shape === v.shape ? 0 : 1),
    }))
    .sort((a, b) => a.d - b.d)
    .map((a) => a.x)
    .filter((x) => (seen.has(x.modelId) ? false : (seen.add(x.modelId), true)))
    .slice(0, 3);
}

function langLinks(site: Site, alternates: Array<{ lang: Lang; path: string }>): string {
  return alternates
    .map((a) =>
      a.lang === site.lang
        ? `<span aria-current="page">${a.lang.toUpperCase()}</span>`
        : `<a href="${a.path}" hreflang="${a.lang}" lang="${a.lang}">${a.lang.toUpperCase()}</a>`,
    )
    .join('');
}

export function renderProPage(
  site: Site,
  pro: ProRowLite,
  cat: CatalogueRows,
  base: string,
  facts?: EngineFacts,
): string {
  const lang = site.lang;
  const c = PRO_COPY[lang];
  const v = cat.variants.find((x) => x.id === pro.variantId)!;
  const inShop = cat.variants.filter((x) => x.modelId === v.modelId);
  const V = vars(lang, pro, v, inShop);
  const f = (x: string) => tpl(x, V);
  const path = proPaths.pro(lang, pro);
  const url = base + path;
  const alternates = LANGS.map((l) => ({ lang: l, path: proPaths.pro(l, pro) }));
  const shape = v.shape as keyof typeof c.hold | '';
  const say = (...parts: string[]) => `<p>${esc(parts.filter(Boolean).map(f).join(' '))}</p>`;
  const opening = say(
    pro.exactDart ? c.exact : c.signature,
    shape ? c.aBarrel[shape] : '',
    v.grip === null ? '' : v.grip >= 4 ? c.grip.strong : v.grip <= 2 ? c.grip.smooth : c.grip.middle,
    pro.noteAbout ? '' : (pro.note?.[lang] ?? ''),
  ).replace('<p>', '<p class="opening">');
  const one = new Set(inShop.map((x) => x.weight)).size === 1;
  // Saying twice that it weighs 23 grams helps nobody.
  const same = one && v.weight === pro.playingWeightG;
  const weight = pro.playingWeightG
    ? say(pro.retired ? c.played : c.plays, pro.noteAbout ? (pro.note?.[lang] ?? '') : '', same ? '' : one ? c.soldOne : c.sold)
    : say(one ? c.noWeightOne : c.noWeight);
  const suits = say(
    shape ? c.hold[shape] : '',
    v.length <= 46 ? c.length.short : v.length <= 50 ? c.length.mid : c.length.long,
    v.diameter <= 6.5 ? c.thick.slim : v.diameter >= 7.2 ? c.thick.chunky : '',
    c.fitEnd,
  );
  const sizes: Array<[keyof typeof SPEC_GUIDE, string]> = [
    ['weight', `${V.w} g`],
    ['length', `${num(lang, v.length)} mm`],
    ['diameter', `${num(lang, v.diameter)} mm`],
    ...(shape ? [['shape', c.shapes[shape]] as ['shape', string]] : []),
    ['tungsten', `${v.tungsten}%`],
  ];
  // Every other set with this name on it, the cheapest first: that is what people come to buy.
  const rank = { budget: 0, standard: 1, premium: 2 };
  const classOf = (x: VariantRowLite) => rank[facts?.prices[x.id] ?? 'premium'];
  const own = [...new Map(cat.variants.filter((x) => x.modelId !== v.modelId && carriesName(x.modelId, pro)).map((x) => [x.modelId, x])).values()]
    .sort((a, b) => classOf(a) - classOf(b) || b.tungsten - a.tungsten);
  const ownLine = (x: VariantRowLite) => {
    const p = priceBand(lang, x.id, facts);
    const w = weightsOf(lang, cat.variants.filter((y) => y.modelId === x.modelId));
    const about = p ? tpl(c.about, { w, p }) : `${w} g`;
    const name = `${x.brand} ${x.model}`;
    return `<li><b>${esc(name)}</b><span>${esc(about)}</span>${shopLink(lang, x.id, name)}</li>`;
  };
  const sim = similar(v, cat.variants.filter((x) => !carriesName(x.modelId, pro)));
  const simLine = (x: VariantRowLite) => {
    const p = priceBand(lang, x.id, facts);
    const about = p ? tpl(c.about, { w: num(lang, x.weight), p }) : `${num(lang, x.weight)} g`;
    const name = `${x.brand} ${x.model}`;
    return `<li><b>${esc(name)}</b><span>${esc(about)}</span>${shopLink(lang, x.id, name)}</li>`;
  };
  // The next six on the list, so every pro's page is linked from others without naming all of them.
  const at = cat.pros.findIndex((p) => p.id === pro.id);
  const others = Array.from({ length: Math.min(6, cat.pros.length - 1) }, (_, i) => cat.pros[(at + i + 1) % cat.pros.length]!)
    .map((p) => proItem(lang, p, cat))
    .join('');
  const title = firstFit(c.titles.map(f), 58);
  const description = firstFit(
    (!pro.playingWeightG ? c.descriptionsPlain : pro.retired ? [c.descriptionRetired] : c.descriptions).map(f),
    152,
  );
  const crumbs = `<nav class="crumbs" aria-label="${LABELS[lang].crumbs}"><a href="${pathOf(lang, '')}">DartFit</a> › <a href="${proPaths.index(lang)}">${esc(c.all)}</a> › <span aria-current="page">${esc(pro.name)}</span></nav>`;
  const photo = cat.photos[pro.id];
  const figure = photo
    ? `<figure class="pro-photo"><img src="${photo.file}" alt="${esc(pro.name)}" width="480" height="600" fetchpriority="high"><figcaption>${photoCreditHtml(photo, lang)}</figcaption></figure>\n`
    : '';
  const inner = `<article>
<h1>${esc(f(c.h1))}</h1>
${figure}${opening}
${shopBox(lang, v, cat.dartPhotos.has(v.modelId))}
<h2 id="weight">${esc(f(pro.retired ? c.weightH2Retired : c.weightH2))}</h2>
${weight}
${own.length ? `<h2 id="more">${esc(f(c.ownH2))}</h2>\n<p>${esc(own.some((x) => classOf(x) < classOf(v)) ? c.ownCheaper : c.own)}</p>\n<ul class="plain">${own.map(ownLine).join('')}</ul>` : ''}
<h2 id="fit">${esc(c.fitH2)}</h2>
${suits}
${cta(site, f(c.cta))}
${sim.length ? `<h2 id="similar">${esc(c.similarH2)}</h2><ul class="plain">${sim.map(simLine).join('')}</ul>` : ''}
${fold(
  f(c.sizes),
  `<div class="table"><table><tbody>${sizes.map(([k, x]) => `<tr><th scope="row"><a href="${guidePath(lang, SPEC_GUIDE[k])}">${esc(c.specs[k])}</a></th><td>${esc(x)}</td></tr>`).join('')}</tbody></table></div>`,
  ' id="sizes"',
)}
</article>
<nav class="related" aria-label="${esc(c.othersH2)}"><h2>${esc(c.othersH2)}</h2><ul class="pros">${others}<li><a href="${proPaths.index(lang)}">${esc(c.all)}</a></li><li><a href="${pathOf(lang, LISTS[lang].cheapPros.slug)}">${esc(LISTS[lang].cheapPros.h1)}</a></li></ul></nav>`;
  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@graph': [
        org(base),
        website(base),
        app(base, site),
        {
          '@type': 'Article',
          '@id': `${url}#article`,
          headline: f(c.h1),
          description,
          inLanguage: lang,
          datePublished: FIRST_PUBLISHED,
          dateModified: UPDATED,
          mainEntityOfPage: url,
          author: { '@id': `${base}/#org` },
          publisher: { '@id': `${base}/#org` },
          about: [
            { '@type': 'Person', name: pro.name, jobTitle: 'Professional darts player' },
            // A Thing, not a Product: this page sells nothing and shows no live price, and Google
            // flags a Product without offers, review or rating as invalid.
            {
              '@type': 'Thing',
              name: V.model,
              description: `${v.brand} steel-tip dart: ${v.weight} g, ${v.length} mm barrel, ${v.diameter} mm, ${v.tungsten}% tungsten${v.shape ? `, ${v.shape} barrel` : ''}.`,
            },
          ],
        },
        ...(sim.length
          ? [
              {
                '@type': 'ItemList',
                '@id': `${url}#similar`,
                name: `${V.model}: ${c.similarH2}`,
                itemListOrder: 'https://schema.org/ItemListOrderAscending',
                numberOfItems: sim.length,
                itemListElement: sim.map((x, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: `${x.brand} ${x.model}`,
                  description: `${x.weight} g, ${x.length} mm, ${x.diameter} mm, ${x.tungsten}% tungsten`,
                })),
              },
            ]
          : []),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'DartFit', item: base + pathOf(lang, '') },
            {
              '@type': 'ListItem',
              position: 2,
              name: c.index.h1,
              item: base + proPaths.index(lang),
            },
            { '@type': 'ListItem', position: 3, name: pro.name, item: url },
          ],
        },
      ],
    },
  ];
  return (
    head({
      site,
      title,
      description,
      path,
      alternates,
      base,
      jsonld,
      image: photo ? { url: base + photo.file, width: 480, height: 600 } : undefined,
    }) + chrome(site, inner, langLinks(site, alternates), crumbs)
  );
}

function indexVars(cat: CatalogueRows, lang: Lang): Record<string, string> {
  const ws = cat.pros.map((p) => proWeight(p, cat.variants.find((v) => v.id === p.variantId)!));
  return { n: String(cat.pros.length), minW: num(lang, Math.min(...ws)), maxW: num(lang, Math.max(...ws)) };
}

export const ALL_DARTS: Record<Lang, string> = { en: 'All darts', nl: 'Alle darts', de: 'Alle Darts' };

/** A pro in a list: face and name. */
const proItem = (lang: Lang, p: ProRowLite, cat: CatalogueRows, under = '') => {
  const ph = cat.photos[p.id];
  return `<li><a href="${proPaths.pro(lang, p)}">${ph ? `<img src="${ph.file}" alt="" width="96" height="96" loading="lazy">` : ''}<span class="pro-name">${esc(p.name)}${under ? `<small>${esc(under)}</small>` : ''}</span></a></li>`;
};

export function renderProIndex(site: Site, cat: CatalogueRows, base: string): string {
  const lang = site.lang;
  const c = PRO_COPY[lang];
  const IV = indexVars(cat, lang);
  const f = (x: string) => tpl(x, IV);
  const path = proPaths.index(lang);
  const alternates = LANGS.map((l) => ({ lang: l, path: proPaths.index(l) }));
  const byName = [...cat.pros].sort((a, b) => a.name.localeCompare(b.name));
  const list = byName
    .map((p) => {
      const v = cat.variants.find((x) => x.id === p.variantId)!;
      const model = `${v.brand} ${v.model}`;
      return proItem(lang, p, cat, p.playingWeightG ? tpl(c.index.line, { w: num(lang, p.playingWeightG), model }) : model);
    })
    .join('');
  const crumbs = `<nav class="crumbs" aria-label="${LABELS[lang].crumbs}"><a href="${pathOf(lang, '')}">DartFit</a> › <span aria-current="page">${esc(c.index.h1)}</span></nav>`;
  const credits = byName
    .filter((p) => cat.photos[p.id])
    .map((p) => `<li>${esc(p.name)}: ${photoCreditHtml(cat.photos[p.id]!, lang)}</li>`)
    .join('');
  const inner = `<h1>${esc(c.index.h1)}</h1>
<p class="opening">${esc(f(c.index.intro))}</p>
<ul class="pros">${list}</ul>
${cta(site)}
<p><a href="${pathOf(lang, 'darts')}">${esc(ALL_DARTS[lang])}</a></p>
${fold(c.index.photos, `<p>${esc(c.index.photosP)}</p><ul>${credits}</ul>`, ' class="credits"')}`;
  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@graph': [
        org(base),
        website(base),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'DartFit', item: base + pathOf(lang, '') },
            { '@type': 'ListItem', position: 2, name: c.index.h1, item: base + path },
          ],
        },
        {
          '@type': 'CollectionPage',
          '@id': `${base}${path}#page`,
          name: f(c.index.title),
          description: f(c.index.description),
          inLanguage: lang,
          dateModified: UPDATED,
          hasPart: cat.pros.map((p) => ({
            '@type': 'Article',
            headline: tpl(c.h1, { name: p.name }),
            url: base + proPaths.pro(lang, p),
          })),
        },
      ],
    },
  ];
  return (
    head({
      site,
      title: f(c.index.title),
      description: clip(f(c.index.description)),
      path,
      alternates,
      base,
      jsonld,
    }) + chrome(site, inner, langLinks(site, alternates), crumbs)
  );
}

/** The landing page's link to the pros. */
export const proHubLink = (lang: Lang) =>
  `<li><a href="${proPaths.index(lang)}">${esc(PRO_COPY[lang].index.h1)}</a></li>`;
