# Lloyd Dsouza — portfolio

Personal portfolio of Lloyd Dsouza, AI/ML engineering student. It has eight
static pages:

- `/` — home, a small exhibition of prints: a cover with a samurai the page scrolls into, the six works with
  wall labels, the evidence, how he works, a chronology, an index of materials, and contact. Depth lives in
  the case studies. The design system is in `DESIGN.md`.
- `/work/tnd/` — case study of **TND (Trustworthy News Detector)**.
- `/work/scamuraii/` — case study of **Scamuraii**, practice scam calls for India's
  elderly (ForgeX 2026 hackathon, top 10, team of two).
- `/work/datasentry/` — case study of **DataSentry**, a dataset diagnostics
  tool.
- `/work/flowcast/` — case study of **FlowCast**, highway traffic forecasting.
- `/work/campussignal/` — case study of **CampusSignal**, a multi-college
  campus platform.
- `/resume/full/` — the detailed résumé, every project in full, as long as it needs
  (`public/lloyd-dsouza-resume-detailed.pdf`, made by the same command).
- `/resume/` — the résumé as one printable A4 sheet; `public/lloyd-dsouza-resume.pdf`
  is made from it with `npm run resume:pdf` (run after editing `src/content/resume.ts`).

Built with React 19, TypeScript and Vite. No backend, no analytics, no
cookies, no third-party requests at runtime (fonts are self-hosted).

## Running the browser tests with a preinstalled Chromium

If Playwright's own browser download does not match, point it at another Chromium:
`PW_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

## Requirements

- Node.js 20.19+ or 22.12+ (developed on Node 24, npm 11)
- For browser tests: Playwright browsers (`npx playwright install`)

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
```

## Build and preview

```bash
npm run build        # type-checks, then builds to dist/
npm run preview      # serves dist/ at http://127.0.0.1:4173
```

`dist/` is a plain static site. Deploy it to any static host (GitHub Pages,
Netlify, Cloudflare Pages, Vercel). Every page is a real HTML file, so
`/work/tnd/` and `/work/datasentry/` work without rewrite rules.

### Canonical URL and social image

Canonical links, `og:url` and `og:image` need absolute URLs. They are built
from the deployed address, https://lloyd-portfolio-sand.vercel.app. For a
custom domain, override it at build time (`SITE_URL=""` leaves the tags out):

```bash
SITE_URL=https://your-domain.example npm run build
```

(PowerShell: `$env:SITE_URL="https://your-domain.example"; npm run build`)

## Checks

| Command | What it does |
| --- | --- |
| `npm run typecheck` | `tsc -b` over app, config and tests |
| `npm run lint` | ESLint (TypeScript + React hooks rules) |
| `npm test` | Vitest: content integrity and component behaviour |
| `npm run test:e2e` | Playwright against the production build in Chromium, Firefox, WebKit and mobile Chromium: navigation, command palette, theme and its ink bleed, diagram keyboard use, axe accessibility (WCAG 2.2 AA) in both themes, overflow and target sizes at 7 widths, reduced motion and no-canvas fallbacks, page transitions, broken images, console errors |
| `npm run check:budget` | Performance budget on `dist/` (also runs at the end of `npm run build`): gzipped JS ≤ 110 KB (and ≤ 150 KB for everything the home page can load later), CSS ≤ 16 KB and HTML ≤ 4 KB per page; every screenshot has AVIF/WebP copies, none over 220 KB, phone sizes under 90 KB |
| `npm run fonts` | Cuts the fonts to the characters and axes the site uses. Run after adding a character it does not have yet |
| `npm run art:posters` | Records the artworks' still posters (`public/art/`) from the drawing code. Run after changing an artwork |
| `npm run images` | Rebuilds the AVIF and WebP copies of every screenshot (640–2880px) and `src/content/imageVariants.json`. Run after adding or replacing a PNG; it takes several minutes |
| `npm run check:links` | Requests every external link in `dist/` (run after a build) |
| `npm run check` | typecheck, lint, unit tests, build and e2e in sequence |

Screenshots are served as AVIF (WebP where AVIF is unsupported) at the width
each layout needs; the PNG in `public/` stays the source, the fallback and the
full-size link.

LinkedIn rejects automated requests (HTTP 999), so `check:links` reports that
link as "check by hand" instead of passing or failing it.

`node scripts/screenshots.mjs` captures every page at 1920, 1440, 1024, 768, 390 and
360 px wide in both themes (with `npm run preview` running) and reports
overflow and console errors.

## Editing content

All copy and facts live in `src/content/`:

- `src/content/site.ts` — name, contact links, availability, the catalogue (numbers, dates,
  mediums, statuses), section list and skills.
- `src/content/showcase.ts` — the six works as the home page presents them.
- `src/content/tnd.ts` — everything about TND: pipeline stages (which also
  drive the diagram), characteristics, decisions, principles, limitations,
  roadmap, screenshots.
- `src/content/datasentry.ts` — everything about DataSentry, checked against
  its repository (<https://github.com/lloydaq/DataSentry>) at commit
  `ae58615`.
- `src/content/flowcast.ts` — everything about FlowCast, checked against its
  repository (<https://github.com/lloydaq/flowcast>) at `adf1299` (v1.0.0);
  error figures come from its committed `models/metrics/` JSON.
- `src/content/campussignal.ts` — everything about CampusSignal, checked
  against <https://github.com/lloydaq/CampusSignal-pro> at `618458d`. Its
  README's feature table lags the code; the code and `Phases.md` win.

Every TND detail was checked against the TND repository at v1.0.0
(<https://github.com/lloydaq/TND-The-News-Detector>). When TND changes,
update `tnd.ts` from its code and README, not from memory. The unit tests fail
if a database claim appears anywhere in the source, or if any link points at
the older `lloydaq/CampusSignal` repository instead of `CampusSignal-pro`.

### Project screenshots

Every project screenshot exists twice, once in each of the project's own
themes, captured from the running application with the same data, viewport
(1440 x 900 at 2x) and scroll position:

```text
public/tnd/tnd-{results,evidence,home}-{light,dark}.png
public/datasentry/datasentry-{overview,findings,ml-checks}-{light,dark}.png
public/flowcast/flowcast-{network,forecast,models}-{light,dark}.png
public/campussignal/campussignal-{home,issue,notices}-{light,dark}.png
```

FlowCast's network and sensor views are FlowCast's own captures (1440 x 900 at
1x, from its `docs/assets/screens/`), because they show OpenStreetMap tiles;
its models view is captured here like the rest. DataSentry's three views are
copied from its repository's `docs/screenshots/` (1440 x 900 at 1x, commit
05e437d), so they show its current design.

Each PNG also has AVIF and WebP copies at several widths (`npm run images`,
or `npm run images -- datasentry` for one folder), which the browser picks by
screen size; the PNG stays the fallback and the full-size link.

The site shows the file that matches its own theme (`ThemedShot`, driven by
`useTheme()` in `src/components/theme.ts`, which follows the `data-theme`
attribute on `<html>`). A theme switch swaps the image without a reload; the
other theme's file is fetched in the background after the first one loads.
A unit test fails if a screenshot's two files are the same or missing, and a
browser test fails unless every dark file is dark and every light file is
light.

To recapture, start the applications and run `node scripts/project-shots.mjs`
(see the comment at the top of the script for ports). TND needs Ollama and
its backend; the script runs one real analysis, saves it to
`.impeccable/tnd-result.json`, and renders that same result in both themes.
Delete the file to analyse again. FlowCast is captured from its static demo
build (the `gh-pages` branch) and CampusSignal from a local run with its
`seed-demo` data; `CHROME_PATH` points the script at an installed browser.

`public/og.jpg` is the link preview: the samurai and his name, inside the middle square that WhatsApp crops to.
`public/og.png` is the same picture at the address older links use. `node scripts/make-og.mjs` renders both
(with `npm run preview` running).

`public/figures/` holds the home page's four pictures in a few widths, AVIF and WebP, made by
`node scripts/make-figures.mjs <folder>`. The originals are not in the repository.

## Project structure

```text
index.html, work/*/index.html,
resume/index.html                 page entries with metadata
src/
  main-*.tsx, mount.tsx           page bootstraps
  prerender.tsx                   each page's first screen, for its HTML (scripts/prerender.mjs)
  pages/                          Home, CasePage (the shared layout), five studies, ResumePage
  components/                     Header, Palette (command palette and phone menu), Artwork, Straddle
                                  (titles half in ink), PipelineDiagram, ThemedShot, NextWork, Footer,
                                  ResumeParts, Below (what the page's HTML leaves to the script),
                                  theme + themeSwitch + inkSplat, titleMorph, keyShortcuts, ...
  art/                            the drawing engine and six prints
  content/                        every fact on the site (+ content tests)
  fonts/                          fonts cut by `npm run fonts`
  styles/                         tokens (space and type), global (colour, base), art (palettes), home, case, pipeline,
                                  palette, resume
public/                           favicon, social image, posters, PDFs, project screenshots
                                  (PNG + AVIF/WebP copies)
tests/e2e/                        Playwright: pages, home, case, shell, résumé
scripts/                          prerender, performance budget, fonts, posters, image copies,
                                  PDFs, social image, link check, review and project screenshots
```

## Theme switch

The theme toggle bleeds ink across the page from where it was pressed
(`src/components/themeSwitch.ts`, `src/components/inkSplat.ts`).

It uses the browser's View Transitions API: the browser snapshots the whole
screen before and after the switch, so everything (sticky header, artworks,
screenshots) changes together and exactly as it will look. The new theme
is revealed through an ink splat, an SVG mask generated fresh for each press (an
irregular drop with tendrils and droplets), that grows from the press point.
Two splats grow at slightly different rates, so the outline keeps changing as it
spreads, and the final size is computed so the ink always covers every corner
of the viewport. Pressing again mid-spread pulls the ink back and keeps the
previous theme. The splats are drawn into bitmaps while the page is idle, so
during the 0.9s spread the browser only scales an image instead of redrawing
the SVG every frame.

Browsers without View Transitions get a colour cross-fade; with
`prefers-reduced-motion: reduce` the switch is instant.

## Interactions

- **Page transitions**: moving between pages is a cross-document view transition. The plate and
  title of the work you open become its case study's cover and title, and back
  (`titleMorph.ts`). Off with reduced motion.
- **Artwork** (`src/art/`): drawn on canvas while on screen, with a still poster before it and
  instead of it.
- **Plates** wipe to the real screenshot when a pointer comes to them or on keyboard focus; touch screens get a button.
- **Command palette** (`/`, `?` or Ctrl/Cmd+K): sections, works, résumé, theme, motion, contact,
  and a plain-text summary of each work to copy. On phones it is the menu.
- **Keyboard shortcuts** (`keyShortcuts.ts`): `t` for the theme, `m` for motion, `g` then a
  letter to jump to a section, `g n` for the next work, and one hidden one.

Design tokens are CSS custom properties
in `src/styles/tokens.css` (space and type) and at the top of `global.css` (colour); the night theme overrides
the colours under `:root[data-theme='dark']`.
