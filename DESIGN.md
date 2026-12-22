# DESIGN.md — DartFit (findyourdarts.com)

The design system of DartFit in the portable DESIGN.md format (Google Stitch / "Awesome DESIGN.md"),
so any AI design or coding tool builds screens, ads and pages that look like ours. The source of
truth is `apps/web/src/styles.css` (tokens on `:root`); this file describes it. When the two
disagree, the stylesheet wins and this file gets fixed.

## 1. Visual theme and atmosphere

The friendly local darts shop, not a tech startup (owner's "jovial, human" brief, 18 Nov 2026).
A warm cream page, charcoal text, dartboard-sisal green for anything you press, pub brass for
highlights, and board red kept for *your* measurements and the dartboard itself. One typeface,
hairline rules, generous whitespace, real product photos and real pro photos. Mobile first: most
visitors are on a phone, one-handed, often in a pub.

Mood words: warm, confident, precise, a little playful. Never neon, never glassy, never "AI tool".

## 2. Colour palette and roles

| Token | Hex | Role |
|---|---|---|
| `--ground` | `#faf8f5` | Page background (cream). |
| `--stage` | `#f1ece3` | Sunken surfaces: tab track, pills, photo studio floor. |
| `--stage-2` | `#e5ddcf` | Deeper stage, placeholders. |
| `--ink` | `#1f2937` | Body text and headings (charcoal). |
| `--ink-2` | `#5e636b` | Secondary text, captions, units. |
| `--ink-3` | `#9a968f` | Decorative only (dividers, disabled hints). **Never for text you need to read**: 2.8 : 1 on cream. |
| `--line` | `#e7e0d5` | 1px hairlines, input borders. |
| `--cta` / `--cta-ink` | `#1e4d3b` / `#163a2c` | Primary buttons (sisal green) and their hover. |
| `--brass` / `--brass-soft` | `#b45309` / `#fbefdf` | Highlights: the box we most want ticked, badges. |
| `--red` / `--red-ink` / `--red-soft` | `#e3122c` / `#c10f25` / `#fdecee` | Board red: the player's measurements, the board, errors. |
| `--green` / `--green-soft` | `#077a4b` / `#e3f4ec` | Match green: how well a dart fits (%, "96% match"), success. ≥ 4.5 : 1 on cream, white and stage. |
| `--navy` / `--navy-2` | `#0f1b2d` / `#1d2e48` | Night scenes: the fitting film, the alerts box, the loader. |
| `--focus` | `#1f5fd6` | Keyboard focus ring only. |

Price classes carry their own colour in the films and share picture: Pub hero / Kroegheld green,
League night / Clubavond blue (`#1f5fd6`), Pro edition / Profeditie red.

Rules: text must reach 4.5 : 1 (3 : 1 at 24px and up). There is one light look; no dark mode.

## 3. Typography

- **Face:** Geist Variable, self-hosted (`--font`), with system fallbacks. Ads add Bricolage
  Grotesque for captions and Caveat for hand-written notes; the site never uses those.
- **Root:** 17px (`html { font-size: 106.25% }`), so every rem reads a little bigger on a phone.
- **Body:** 1rem, line-height 1.5, tracking −0.006em, paragraphs max 32rem wide.
- **Headings:** weight 600, line-height ~1, negative tracking, `text-wrap: balance`.
  - Home title: `clamp(2.4rem, 11vw, 3.6rem)`, −0.05em.
  - h1: `clamp(2.1rem, 9vw, 3.2rem)`, −0.045em.
  - h2: `clamp(1.4rem, 5.6vw, 1.85rem)`, −0.035em.
  - h3: 1.05rem, −0.02em.
  - Dart name on the result: `clamp(1.85rem, 8.2vw, 2.6rem)`, −0.045em.
- **Weights:** 500–650 only. Numbers use `font-variant-numeric: tabular-nums` and tight tracking.
- **Small print:** 0.85–0.9rem in `--ink-2`; nothing a visitor must read below 11px.
- Sentence case everywhere. No all-caps labels and no tracked-out eyebrows.

## 4. Components

- **Primary button (`.btn`):** pill (999px), min-height 3.5rem, `--cta` fill, white 600 text,
  a soft inset highlight and a small shadow. Pressed: scale 0.98. Shop buttons end in a chevron
  that opens into an arrow on hover.
- **Ghost button (`.btn.ghost`):** cream fill with a 1.5px charcoal outline (it must still read as
  a button).
- **The way on:** a step's main button never waits below the fold. It sticks to the bottom of the
  screen on the page's own paper, fading out at the top, until its own place scrolls into view.
- **Link button (`.btn.link`):** no box, underlined 1.5px, offset 4px, min-height 48px.
- **Inputs:** min-height 3.25rem, radius 12px, 1px `--line` border, cream fill. Focus: charcoal
  border plus a 4px faint ring. Invalid: board-red border and a shake that gets smaller each time.
- **Checkboxes:** our own 20px box, radius 6px; ticked = `--cta` fill with a white tick that draws
  itself (short stroke, then long).
- **Tabs (price classes):** a stage-coloured track (radius 14px, 3px padding); the selected tab is a
  cream chip with a hairline shadow. Name on top, price under it.
- **Photo box (`.stage-box`):** radius 24px, a radial "studio" gradient from white to stage, the
  shop photo multiplied onto it so its white background disappears. A dart-shaped placeholder until
  the photo loads, then the photo comes into focus out of a blur.
- **Cards (`.card`):** no border and no shadow: a photo box, a name (0.98rem, 550) and a spec line.
  Match % sits on a `--green-soft` pill. Cards sit in a sideways-scrolling rail at 70% width.
- **Pills (`.pill`):** 999px radius, stage fill, 0.825rem, 550.
- **Pro portraits:** real, credited Wikimedia photos in circles; pros without a photo get a player
  card in their country's colours with initials (MvG).
- **Night panels** (fitting film, alerts box): navy gradient, white text, one red glow at most.

## 5. Layout

- One column, max width `--col` 36rem, side gutter 1rem; content is left-aligned except centred
  calls to action.
- Spacing scale: 0.25 / 0.5 / 0.75 / 1 / 1.5 / 2 / 3 / 4.5rem (`--s1`…`--s8`). Tight inside a
  group, generous between sections.
- Radii by size: controls 12px, tiles 16px, cards 20px, stages 24px, pills 999px.
- The fitting film and share picture use a 1 : 1.36 frame (min 30rem tall).
- Tap targets at least 44px; full-width primary buttons on phones.

## 6. Depth and elevation

Mostly flat: hairlines and tinted surfaces rather than shadows. Shadows are small and only on
things you press or that float (buttons, the selected tab, pop-ups with a navy-tinted 30px blur).
No glassmorphism and no glow borders.

Surfaces are not dead flat either (12 Dec):
- **Paper tooth** on the cream page: `--tex-paper`, a 100px tile of warm brown specks at a few
  percent opacity (`public/textures/paper.png`, 9 KB).
- **Film grain** on every night panel (the films, the loader, the pro card, the alerts box, the
  closing band, the guides' welcome banner): `--tex-grain`, light and dark specks that also hide
  gradient banding (`public/textures/grain.png`, 9 KB).
- **Drafting paper** behind the ideal barrel in "Model match": a navy grid every 8px with a
  stronger line every 40px, fading out at the edges. Only behind technical drawings.
- Product photo stages stay clean (no texture), so the darts read.

## 7. Motion

Purposeful and short, all under `prefers-reduced-motion: no-preference`:
the landing film; soft-blur text swaps; shimmering "working" words while something loads; digits
that rise in one after another (30ms apart); a lift on shelf cards (hover devices only); a
self-drawing check that gives one pulse on success; one selected chip that slides between the
price-class tabs. No looping decoration outside the films and loaders.

Rules (owner 12 Dec, "20 ways to make AI animations beautiful"):
- Entrances ease out (`--ease` `cubic-bezier(0.2, 0.8, 0.2, 1)`); moves from A to B ease in and
  out (`--move` `cubic-bezier(0.65, 0, 0.35, 1)`).
- No bounce or overshoot on everyday UI.
- Pop-ups open from scale 0.95 in about 220ms and leave about 20% quicker (180ms); the dimmed
  backdrop fades with them.
- Pressed buttons, picture buttons and tabs scale to 0.97.
- Old and new states overlap (blur out, blur in) rather than leaving a blank beat.
- When something changes place, move the same element (the tab chip) rather than swapping two.

## 8. Voice

Warm, full sentences, the way a good shop assistant talks. Dutch uses "je" (never "u") and says
"pasje", not "bankpas". English and German match the Dutch tone. Concrete numbers (grams, mm, %)
over adjectives. No hype words ("revolutionary", "cutting-edge", "seamless").

## 9. Do and don't

**The apple rule** (owner, 16 Dec): show an apple, or write the word "apple", never an apple with
"apple" under it. Our audience isn't stupid. Where a picture and its words say the same thing, the
picture stays and the words become screen-reader text only (`visually-hidden`): the questionnaire's
answer tiles (hold spot, fingers, throw, hand type, "?"), the grip scale's ends and the gift button
are pictures only. Words that add what the picture can't show stay: a pro's name under a face, a
dart's name, price and sizes, photo credits, the legend of a chart.

Do:
- Show the player's own numbers in red and how well a dart fits in green.
- Use real product photos and credited pro photos.
- Keep one primary action per screen ("Meet mijn hand", "Bekijk jouw darts").

Don't:
- Gradient text on headings or numbers (the shimmer on loading words is the only exception).
- Purple or blue-to-purple gradients, neon, glass cards, or cards nested in cards.
- Thick coloured side borders on cards, rounded-square icon tiles above headings, all-caps eyebrows.
- `--ink-3` or any grey under 4.5 : 1 for text; grey text on a coloured background.
- Inline styles or scripts (strict CSP): style through classes and CSS custom properties.

## 10. Prompt guide for AI tools

"Mobile-first page for DartFit, a friendly local darts shop online: cream background #faf8f5,
charcoal text #1f2937, Geist only (600 headings with tight negative tracking), sisal-green pill
buttons #1e4d3b, brass highlights #b45309, board red #e3122c only for the player's measurements,
match green #077a4b for fit percentages. Hairlines instead of shadows, radii 12/16/20/24px, real
product photos on a soft white-to-cream studio backdrop, warm full-sentence copy. No gradients on
text, no purple, no glass, no nested cards."
