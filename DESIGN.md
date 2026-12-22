---
name: Lloyd Dsouza — portfolio
description: Gallery of Working Things. Six projects hung as framed works, each with its own generative artwork, a wall label and a feature-length case study. Warm paper by day, a dark gallery by night, ink between the two.
colors:
  day-ground: "#f3eee4"
  day-raised: "#fbf8f2"
  day-ink: "#15130f"
  day-secondary: "#4a463f"
  day-faint: "#6b665d"
  day-hairline: "#ddd5c7"
  day-accent: "#d6402b"
  day-accent-text: "#b3321f"
  night-ground: "#0f0e0c"
  night-raised: "#1a1815"
  night-ink: "#efe9dd"
  night-secondary: "#b9b1a3"
  night-faint: "#8f887b"
  night-hairline: "#2a2723"
  night-accent: "#ff6a4d"
typography:
  display: { fontFamily: "'Fraunces', 'Display Stand-in', serif", fontWeight: 400, lineHeight: 0.86, letterSpacing: "-0.035em", fontVariation: "'opsz' 144, 'SOFT' 0, 'WONK' 0" }
  text: { fontFamily: "'Inter Tight', system-ui, sans-serif", fontSize: "1.0625rem–1.125rem", fontWeight: 400, lineHeight: 1.6 }
  meta: { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: "0.8125rem", fontWeight: 400, lineHeight: 1.5 }
rounded: { none: "0" }
---

# Gallery of Working Things

The site is a small exhibition. Each project is a framed work with its own artwork, a museum
wall label that says what it is and what it is not, and a case study laid out like a magazine
feature. The interface recedes: no cards, no glows, no glass panels. `PRODUCT.md` is binding
for every fact and caveat; this file is binding for how they look.

## How the direction was chosen

Three covers and two walls were sketched with the real artwork and compared as screenshots.

| Sketch | Verdict |
|---|---|
| **Cover A: full field, name in two lines** | **Chosen.** The name is unmistakably the largest thing on the site and the artwork owns the whole screen. In the sketch the strokes left a rectangular hole around the name; in the build they part around the letterforms themselves. |
| Cover B: framed field, name overlapping the frame | Literal ("a picture in a gallery"), and the clearing inside the frame looked like a mistake. The name had to shrink. |
| Cover C: field with the name on one line | Handsome on a wide screen, but the name is a third smaller and has no equivalent on a phone. |
| **Wall A: staggered twelve-column hang** | **Chosen.** Plates of different sizes and proportions, labels beside them where a gallery would put them, and one full-bleed work. |
| Wall B: ledger of huge titles with small plates | Fastest to scan, but it demotes the art to thumbnails and reads as a list of six equal things. |

Two ideas went further than the brief: **artworks have coloured grounds** (teal, straw,
ultramarine, blush, mustard, sage) instead of all sitting on paper, because six ink-on-cream
drawings made one grey wall; and **Inkshift's plate is the library itself**: press it and the
page changes theme from that exact point.

## Colour

Day is the default on a first visit unless the system asks for dark. Colour is never the only
carrier of meaning.

| Token | Day | on ground / raised | Night | on ground / raised |
|---|---|---|---|---|
| `--ground` | `#f3eee4` | | `#0f0e0c` | |
| `--raised` | `#fbf8f2` | | `#1a1815` | |
| `--ink` | `#15130f` | 16.0 / 17.5 | `#efe9dd` | 15.9 / 14.6 |
| `--secondary` | `#4a463f` | 8.1 / 8.8 | `#b9b1a3` | 9.1 / 8.3 |
| `--faint` | `#6b665d` | 4.9 / 5.4 | `#8f887b` | 5.5 / 5.0 |
| `--hairline` | `#ddd5c7` | decoration | `#2a2723` | decoration |
| `--accent` (marks, fills) | `#d6402b` | 3.9 / 4.2 | `#ff6a4d` | 6.9 / 6.4 |
| `--accent-text` | `#b3321f` | 5.3 / 5.8 | `#ff6a4d` | 6.9 / 6.4 |

**Artwork palettes** live in `src/styles/art.css`, one ground, one line and two tones per
project and theme. They appear only inside that project's artwork and as the 3px rule on its
wall label. Never as text, buttons or section backgrounds.

## Type

- **Display: Fraunces**, one weight, with its optical-size and soft axes. Large
  sizes use `opsz` 144 and `SOFT` 0, so hairlines go fine and the serifs stay sharp; mid-size
  headings use `opsz` 72 and a little `SOFT`. The name on the cover is the largest text on the
  site: about 21vw, held by the viewport height. Italic for
  subtitles and asides only.
- **Text: Inter Tight**, 17–18px at 1.6, never wider than 66 characters.
- **Meta: JetBrains Mono**: catalogue numbers, dates, code, paths, commands. Not for
  sentences.
- Tabular lining numerals in tables and figures, real quotes, en dashes in ranges, small caps
  for the terms on a wall label.
- The files in `src/fonts/` are cut from `@fontsource` by `npm run fonts` to the characters and
  axes the site uses (Fraunces: 118 KB to 40 KB). A new character in the content needs adding
  to that script. Stand-ins sized like the real faces show first, so nothing jumps and the
  first paint is the largest one.

## Layout

Twelve columns, 24px gutters, page margin `clamp(1.25rem, 3.4vw, 4rem)`, no maximum width for
art and a 66ch maximum for text. Six widths are composed separately: 360, 390, 768, 1024,
1440, 1920. Corners are square everywhere; prints and labels are cut, not moulded.

**Home** (at most 12 desktop screens, 16 phone screens, 1,200 words): cover, the works, the
evidence, practice, chronology, materials, colophon and contact.

**Case study**: full-bleed artwork, the title on a paper notch cut out of it, a standfirst, a
narrow marginal column of wall-label facts beside numbered sections, screenshots as large
captioned figures, and the next work as a large plate.

## The art engine (`src/art/`)

Canvas 2D, no dependencies, no WebGL: every piece holds its frame rate without it.

- `engine.ts` runs one piece on one canvas. A **piece is a function of time**, so any frame is
  a finished picture: a still, a poster and a paused animation all look complete.
- Deterministic: a fixed seed per work, `mulberry32` and gradient noise in `noise.ts`.
- Loaded after first paint, on idle, one chunk per piece. At most 45 frames a second,
  30 on
  small screens, and fewer still on a machine whose frames arrive late. Resolution is capped at
  2× (1.5× for large canvases and phones), with finer, fewer marks on small screens.
- Runs only while on screen, the tab is visible and motion is welcome. With reduced motion or
  the site's switch it draws one still frame.
- `public/art/*.svg` are posters recorded from the same code (`npm run art:posters`). They
  show before the canvas, and instead of it where canvas is unavailable.
- Colours are read from CSS and repainted synchronously when `data-theme` changes, before the
  ink bleed takes its snapshot.
- Everything is `aria-hidden`. The metaphors are never described as data.

| Work | Artwork |
|---|---|
| Cover | Ink strokes on a curl-noise field that part around the letters of the name. Once on load they gather into “LD”, hatched like an engraving, then let go. They bend round the pointer, turn as the page scrolls, and a press redraws the field in a ripple. |
| TND | Loose strokes find an anchor and line up around it; some stay visibly adrift. |
| DataSentry | A calm grid of unequal dots with a few blocks that repeat another exactly, quietly bracketed. |
| FlowCast | Dashes streaming along curved lanes; slow waves roll back through them. |
| CampusSignal | Rooms whose occupants circle in their own way and never cross a wall. |
| Scamuraii | A loud voice inside a shield that breaks at one point and runs steady from there. |
| Inkshift | One drop bleeding out along the paper's fibres, then pulling back. |

## Motion

Ink settles, paper turns. Interface motion is 150–450ms on `cubic-bezier(.16, 1, .3, 1)`;
only art runs longer. Plates rise and settle with `animation-timeline: view()` where it exists
and are simply there where it does not. No scroll hijacking and no pinning. With reduced
motion, from the system or the site's switch (`m`), motion is removed, not shortened.

The **ink theme switch** (`themeSwitch.ts`, published as Inkshift) is the signature: it bleeds
from the exact point pressed, a second press pulls it back, and it is instant with reduced
motion. Pages change with cross-document view transitions; the title and the plate of the work
you open become the case study's title and cover.

## Components

- **Wall label**: 3px rule in the work's ground colour, number, title, italic subtitle, then
  terms (Made, Medium, Proof, Status) in small caps with their values. Status always carries the
  project's caveat.
- **Plate**: the artwork, linked to its case study. Hover or keyboard focus wipes in the real
  screenshot; touch gets a “Show screenshot” button, because nothing may depend on hover.
- **Buttons**: square, 48px tall, 1.5px ink border; the primary one is solid ink. Text links
  are underlined at 1px and thicken on hover.
- **Command palette** (`/`, Ctrl/Cmd+K, or the Menu button): an ARIA combobox over the site's
  own content and the old terminal's commands. On phones it is also the menu. It can turn the
  single-key shortcuts off.
- **Theme control**: a drop of ink and the name of the theme it leads to.
- **Focus**: 2px accent outline, 3px offset. Plates and the next work, which are pictures, get a
  two-tone ring drawn on top instead.
- **Tables**: hairlines only; on narrow screens each row becomes a labelled block.

## Budgets

Per page, gzipped: JS 110 KB, CSS 16 KB, HTML 4 KB (`scripts/check-budget.mjs`). Lighthouse
mobile at least 95 in every category; LCP 2.0s, CLS 0.05, INP 200ms.

What keeps the first paint fast: each page's header and first screen are in its HTML
(`scripts/prerender.mjs`), and on a cold arrival the script starts only after they have
painted. Every link works before it, and a button pressed early does its work once the script
is there. On a move between pages the script blocks rendering instead, so the view transition's
picture is of the finished page.
