/**
 * The page with every dart (/en/darts/, /nl/darts/, /de/darts/): a list to browse, by brand, with one line
 * per model: which weights there are, what it costs and which pro throws it. The other sizes are in the
 * structured data; nobody reads 145 rows of millimetres. How to write: see ./guides.ts.
 */
import type { Lang, Site } from './types';
import { LABELS, LANGS, UPDATED, chrome, cta, esc, fill, fold, head, org, pathOf, website, type Stats } from './render';
import { proPaths, type CatalogueRows, type VariantRowLite } from './pro-pages';
import type { EngineFacts } from './samples';

export const CATALOGUE_SLUG = 'darts';
export const cataloguePath = (lang: Lang) => pathOf(lang, CATALOGUE_SLUG);

interface CatalogueCopy {
  title: string;
  description: string;
  h1: string;
  intro: string;
  and: string;
  /** "21 and 23 grams, around €70". */
  line: string;
  linePlain: string;
  pro: string;
  doubt: string;
  prices: string;
}

export const CATALOGUE: Record<Lang, CatalogueCopy> = {
  en: {
    title: 'All {darts} steel-tip darts we choose from | DartFit',
    description:
      'These are all the darts we choose from, with the weights you can get and roughly what they cost. Scan your hand and we’ll pick out the ones for you.',
    h1: 'All the darts we know',
    intro:
      'These are the {darts} darts we choose from. You don’t have to read through them all, because if you let us look at your hand we’ll pick out yours. But if you just like looking at darts, be our guest.',
    and: 'and',
    line: '{w} grams, around {p}',
    linePlain: '{w} grams',
    pro: '{name}’s dart',
    doubt: 'We’re still checking this weight',
    prices: 'The shop decides the price, so it may be a little different there.',
  },
  nl: {
    title: 'Alle {darts} steeltip darts waar we uit kiezen | DartFit',
    description:
      'Dit zijn alle darts waar we uit kiezen, met de gewichten die er zijn en wat ze ongeveer kosten. Scan je hand en wij zoeken de jouwe eruit.',
    h1: 'Alle darts die we kennen',
    intro:
      'Dit zijn de {darts} darts waar we uit kiezen. Je hoeft ze niet allemaal door te lezen, want als je ons naar je hand laat kijken, zoeken wij de jouwe eruit. Maar vind je het gewoon leuk om darts te bekijken, ga dan vooral je gang.',
    and: 'en',
    line: '{w} gram, ongeveer {p}',
    linePlain: '{w} gram',
    pro: 'De dart van {name}',
    doubt: 'We kijken dit gewicht nog na',
    prices: 'De winkel bepaalt de prijs, dus daar kan die iets anders zijn.',
  },
  de: {
    title: 'Alle {darts} Steeldarts, aus denen wir wählen | DartFit',
    description:
      'Das sind alle Darts, aus denen wir wählen, mit den Gewichten und dem ungefähren Preis. Scanne deine Hand, und wir suchen dir deine heraus.',
    h1: 'Alle Darts, die wir kennen',
    intro:
      'Das sind die {darts} Darts, aus denen wir wählen. Du musst sie nicht alle durchlesen, denn wenn wir deine Hand anschauen dürfen, suchen wir dir deine heraus. Aber wenn du einfach gern Darts anschaust, nur zu.',
    and: 'und',
    line: '{w} Gramm, ungefähr {p}',
    linePlain: '{w} Gramm',
    pro: 'Der Dart von {name}',
    doubt: 'Dieses Gewicht prüfen wir noch',
    prices: 'Den Preis bestimmt der Shop, dort kann er also etwas anders sein.',
  },
};

const anchor = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function renderCatalogue(site: Site, st: Stats, base: string, cat: CatalogueRows, facts?: EngineFacts): string {
  const lang = site.lang;
  const C = CATALOGUE[lang];
  const f = (x: string) => fill(x, st, lang);
  const say = (x: string, v: Record<string, string>) => x.replace(/\{(\w+)\}/g, (m, k: string) => v[k] ?? m);
  const path = cataloguePath(lang);
  const url = base + path;
  const alternates = LANGS.map((l) => ({ lang: l, path: cataloguePath(l) }));
  const loc = site.locale.replace('_', '-');
  const n = (x: number) => x.toLocaleString(loc, { maximumFractionDigits: 1 });
  const flagged = new Set(facts?.flagged ?? []);
  const proOf = new Map(cat.pros.map((p) => [p.variantId, p]));
  const of = (brand: string) => cat.variants.filter((v) => v.brand === brand);
  const brands = [...new Set(cat.variants.map((v) => v.brand))].sort(
    (a, b) => of(b).length - of(a).length || a.localeCompare(b),
  );
  /** One line per model: "21, 23 and 25 grams, around €70". */
  const line = (list: VariantRowLite[]) => {
    const ws = [...new Set(list.map((v) => n(v.weight)))];
    const w = ws.length > 1 ? `${ws.slice(0, -1).join(', ')} ${C.and} ${ws[ws.length - 1]}` : ws[0]!;
    const eur = list.map((v) => facts?.prices[v.id]?.eur).filter((x): x is number => x !== undefined);
    const text = eur.length ? say(C.line, { w, p: `€${Math.min(...eur)}` }) : say(C.linePlain, { w });
    const pros = list.map((v) => proOf.get(v.id)).filter((p) => p !== undefined);
    return `<li><b>${esc(list[0]!.model)}</b><span>${esc(text)}</span>${pros
      .map((p) => `<a href="${proPaths.pro(lang, p)}">${esc(say(C.pro, { name: p.name }))}</a>`)
      .join('')}${list.some((v) => flagged.has(v.id)) ? `<small>${esc(C.doubt)}</small>` : ''}</li>`;
  };
  const sections = brands
    .map((brand) => {
      const models = new Map<string, VariantRowLite[]>();
      for (const v of of(brand).sort((a, b) => a.model.localeCompare(b.model) || a.weight - b.weight))
        models.set(v.modelId, [...(models.get(v.modelId) ?? []), v]);
      return fold(brand, `<ul class="plain">${[...models.values()].map(line).join('')}</ul>`, ` class="brand-darts" id="${anchor(brand)}"`);
    })
    .join('\n');
  const crumbs = `<nav class="crumbs" aria-label="${LABELS[lang].crumbs}"><a href="${pathOf(lang, '')}">DartFit</a> › <span aria-current="page">${esc(f(C.h1))}</span></nav>`;
  const inner = `<article>
<h1>${esc(f(C.h1))}</h1>
<p class="opening">${esc(f(C.intro))}</p>
${cta(site)}
${sections}
<p class="note">${esc(C.prices)}</p>
</article>`;
  const langLinks = alternates
    .map((a) =>
      a.lang === lang
        ? `<span aria-current="page">${a.lang.toUpperCase()}</span>`
        : `<a href="${a.path}" hreflang="${a.lang}" lang="${a.lang}">${a.lang.toUpperCase()}</a>`,
    )
    .join('');
  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@graph': [
        org(base),
        website(base),
        {
          '@type': 'CollectionPage',
          '@id': `${url}#page`,
          url,
          name: f(C.h1),
          description: f(C.description),
          inLanguage: lang,
          dateModified: UPDATED,
          isPartOf: { '@id': `${base}/#website` },
          mainEntity: { '@id': `${url}#list` },
        },
        {
          // Things, not Products: guide prices only, no offer on this page.
          '@type': 'ItemList',
          '@id': `${url}#list`,
          name: f(C.h1),
          numberOfItems: cat.variants.length,
          itemListElement: brands
            .flatMap((b) => cat.variants.filter((v) => v.brand === b).sort((x, y) => x.model.localeCompare(y.model) || x.weight - y.weight))
            .map((v, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: `${v.brand} ${v.model} ${v.weight} g`,
              description: `${v.weight} g, ${v.length} mm, ${v.diameter} mm, ${v.tungsten}% tungsten${v.shape ? `, ${v.shape}` : ''}`,
            })),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'DartFit', item: base + pathOf(lang, '') },
            { '@type': 'ListItem', position: 2, name: f(C.h1), item: url },
          ],
        },
      ],
    },
  ];
  return (
    head({ site, title: f(C.title), description: f(C.description), path, alternates, base, jsonld }) +
    chrome(site, inner, langLinks, crumbs)
  );
}
