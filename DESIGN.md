---
name: Lloyd Dsouza — portfolio
description: Gallery of Working Things, second hang. Six projects shown as six relief prints, each one block of ink cut by code. Heavy wood type, paper by day, the negative by night.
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
  display: { fontFamily: "'Fraunces', 'Display Stand-in', serif", fontWeight: 900, lineHeight: 0.92, letterSpacing: "-0.03em", fontVariation: "'opsz' 144, 'SOFT' 0, 'WONK' 0" }
  title: { fontFamily: "'Fraunces', 'Display Stand-in', serif", fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.01em", fontVariation: "'opsz' 30" }
  text: { fontFamily: "'Inter Tight', system-ui, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
  label: { fontFamily: "'Inter Tight', system-ui, sans-serif", fontSize: "0.8rem", fontWeight: 400, lineHeight: 1.6 }
  code: { fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: "0.8em", fontWeight: 400 }
rounded: { none: "0" }
---

# Gallery of Working Things

The site is a small exhibition of prints. Each project is a relief print: a solid block of
ink, cut by a small program, with a museum wall label that says what the work is and what it
is not, and a case study laid out like a feature. `PRODUCT.md` is binding for every fact and
caveat; this file is binding for how they look.

## The idea: one block of ink

A relief printer inks a block and cuts away what should stay paper. That is the whole system:

1. **Block.** Large areas of solid ink, and wood type heavy enough to be a block itself.
2. **Cut.** One mark, `cut()`: a gouge stroke that enters as a point, bites widest just past
   its middle and lifts out. Every artwork is made of it.
3. **Counterchange.** Where type meets a block, figure and ground change places: paper letters
   on ink above the line, ink letters on paper below it. Night is not a second palette but the
   negative of the same print.

Counterchange is the signature. It is under every plate on the wall, on every case study's cover, in
the email address that closes the home page and in the name on the résumé. One device, only for
names.

### Why it replaced the first hang

The first version of this gallery (22 December 2026) drew every work in thin pen strokes with a
light Fraunces beside it. It was correct and quiet: six delicate pictures that needed a second
look. A recruiter on a phone does not give a second look. Prints are read at arm's length.

### What was sketched (the covers were replaced on 27 December 2026, first by the portrait, then by the samurai)

Covers and walls were built with the real type, art and copy, and compared as screenshots.

| Sketch | Verdict |
|---|---|
| **Cover A, Broadside:** both names justified to one measure in black wood type, the field of cuts running through them | **Chosen.** The name is the picture. Ink cuts on paper outside the letters turn into paper cuts in ink inside them, so the field and the name are one print. |
| Cover B, Sheet: the name in paper, carved out of a sheet of ink | Strong at the top, but the name is half the size and the lower third is an ordinary hero. On a phone it is a dark box over a form. |
| Cover C, Marks only: no solid letters, the name appears in the cuts alone | The purest version of the idea, and nobody could read it. |
| **Wall D, Interlocked:** plates bleed off alternate edges and overlap like a stack of proofs, each label beside its plate, one work edge to edge | **Chosen.** Two works are always in view, so the wall is about a screen shorter than A, and no two rows are alike. |
| Wall A, Rooms: one work per row, alternating sides | Each work gets its room, but left, right, left, right is a pattern every landing page has. |
| Wall B, Salon: all six in one tight cluster, labels in a key below | Beautiful in one screenshot. It separates every caveat from the work it belongs to, and becomes an ordinary list on a phone. |
| Wall C, Split: a fixed picture with labels scrolling past | Shows one work at a time and hides five. |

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

Two slabs of solid colour divide the home page, the way a two-colour broadside is printed in
black and one red. `.slab` re-maps the tokens above, so nothing inside needs its own rules.

| Slab | Day | Text on it | Night | Text on it |
|---|---|---|---|---|
| `.slab--ink` (evidence) | `#15130f` | paper 16.0, secondary 8.7 | `#1a1815` | cream 14.7, secondary 8.3 |
| `.slab--red` (contact) | `#b3321f` | paper 5.4 | `#8f2818` | cream 7.0 |

**Prints** live in `src/styles/art.css`: a ground, a block and two further inks per project and
theme. They appear only inside that project's print, in the block its title stands in, and as
the thin rule on its wall label. Never as text, buttons or section backgrounds. Letters cut
into a block are always at least 8.9 to 1 against it.

| Work | Day ground, block | Night ground, block |
|---|---|---|
| TND | mustard `#ecb23f`, `#17140e` | `#211a0a`, mustard |
| DataSentry | mint `#cfe0d4`, `#14221c` | `#13201b`, `#b9d3c2` |
| FlowCast | salmon `#f0a58c`, `#1a1512` | `#2a1712`, salmon |
| CampusSignal | lilac `#eadcf0`, `#1f1530` | `#1c1329`, `#cdb4e6` |
| Scamuraii | sky `#8fb4d9`, `#14182a` | `#10192c`, sky |
| Inkshift | paper `#fbf8f2`, `#15130f` | `#1a1815`, `#efe9dd` |

## Type

- **Display: Fraunces Black** (900, `opsz` 144, `WONK` 0). Wood type: the name, section heads,
  titles of works, large figures. Its `SOFT` axis is the hover: serifs swell like ink spreading
  into paper. The name leads the cover.
- **Titles: Fraunces SemiBold** (600, `opsz` 30) for subtitles, callouts and headings inside a
  section.
- **Text: Inter Tight**, 16px at 1.6, 60 to 75 characters to a line. Labels and dates are the
  same face one step smaller.
- **Code** is the system's own monospace: paths, commands, key caps. It is the one exception to
  two families, and costs no download.
- Three weights: 400, 600 and 900. `tokens.test.ts` fails on any other, and on any size or space
  that is not a token.
- Tabular lining figures in tables, real quotes, en dashes in ranges.
- `npm run fonts` cuts the files in `src/fonts/` from `@fontsource` to the characters and axes
  the site uses. A new character in the content needs adding to that script. Stand-ins sized
  like the real faces show first, so nothing jumps.

Sizes are 16px times 1.25 for each step (`src/styles/tokens.css`). A fluid role runs from one step
to another with `clamp()`.

| Role | Runs between |
|---|---|
| `--fs-xs` | 12.8px |
| `--fs-0` | 16px |
| `--fs-lead` | 16 to 20px |
| `--fs-title` | 20 to 25px |
| `--fs-statement` | 25 to 39px |
| `--fs-section` | 31 to 61px |
| `--fs-display` | 49 to 95px |

Headings are set at 1.1 (display) and 1.2 (titles). Names set to fill a measure, the lead evidence
figure and the pipeline diagram are sized from the width of their frame and are outside the scale.
So is the printed résumé, which is set in points.

## Space

An 8-point grid: 8, 16, 24, 32, 48, 64, 96 and 128px, and 4 for the smallest details. Four roles
change with the screen by stepping from one token to another: `--gutter` (page margin, 16 to 64),
`--column` (32 to 64), `--pad` (48 to 96) and `--room` (between sections, 64 to 128).

## Layout

Page margin `--gutter`; 24 columns on the wall, 12 in text; no maximum width
for prints and `--measure` for text. Six widths are composed: 360, 390, 768, 1024, 1440, 1920. Corners
are square: blocks are cut, not moulded. Rules are thick (6px, ink) or not there; hairlines only
inside tables.

**Home** (at most 24 desktop screens and 31 phone screens with motion on, 16 and 22 without; 1,200 words. The scenes take the difference)

| Section | Composition |
|---|---|
| Cover | Full-bleed red poster: samurai on the right, then name, role, one proof line and View Projects on the left. Phones: samurai above, text below on ink. Scrolling goes in through its eyes |
| The works | Interlocked pair, full-bleed FlowCast, interlocked pair mirrored, Inkshift wide |
| The evidence | Ink slab, opened by a figure as tall as the screen. FlowCast's error leads at full size; the other five figures stand beside it as rows |
| Practice | Three sentences at title size beside a tall picture that moves slower than the page |
| Chronology | A horizontal rule of ink notched once per milestone, scroll-snapped |
| Materials | Six groups in two columns, each entry with the numbers of the works that use it, beside a dragon as long as the list |
| Contact | Red slab. The email address stands on it, and straddles its edge in the still layout; then résumé, availability, colophon beside the machine. The footer is ink |

**The figures** are pictures the owner chose (27 December 2026) in place of the portrait. None carries
information. The samurai leads the cover with a fire in his eyes, the white hood opens the evidence, the
figure at dusk stands beside Practice, the dragon beside Materials, one touch splits the paper on the way down to
Contact, and the machine stands on the footer. Those painted on a flat ground are lifted off it, so they stand
on the page's own in both themes (`scripts/make-figures.mjs`). The cover is a poster in two inks: black on red, paper for
the letters, an ember red by night. The blade never touches the name on a wide screen. The samurai is the
page's largest paint, so `index.html` preloads it; the others load as they come near. The painter of the fire
is named in the colophon, and the painter's mark stays on the file.

**The way in.** The cover stays put for 2.15 screens of scrolling. In the first 1.15 the page goes into the
samurai: his eyes are holes, the fire shows through them, and one opens until the page is inside the
painting. In the last one the works come up over it like a sheet of paper. The size doubles in equal steps on
the curve of 2 to the x, so the pace never changes; the edge of the eye is a shape, not pixels, so it stays an
edge. It is CSS alone (`animation-timeline`), follows the scroll in both directions, and moves only transform
and opacity. The stage is `100lvh` high: a phone's address bar folds away on the first scroll, and at `100svh`
the works showed under it. The bar has no blur over the cover, and the light and the passing name leave the
drawing once they are covered: both cost frames. A browser without scroll timelines, a visitor with less
motion and a screen too low for the words get an ordinary first screen.

**The scenes** (27 December 2026). Every section of the home page has one gesture of its own, tied to the
scroll in both directions, and each comes from the ink and paper world. One file and one stylesheet each
(`src/pages/home/`, `src/styles/scenes/`):

| Section | Gesture |
|---|---|
| The works | Each print arrives as a solid block of its ink and opens in its own shape: an iris, columns, a road, floors, a sound wave, a blot. On phones and tablets it stays under the bar while its label comes over it, and the next sheet lands on top |
| The evidence | The five figures are printed one after another at full size on a held sheet; the next one cuts the last on a line |
| Practice | The picture opens to the whole screen, and the three sentences are inked letter by letter |
| Chronology | The page carries the row along; an eye like the samurai's opens at each milestone and shuts behind it |
| Materials | The dragon flies behind the index while the rules are brushed on |
| Contact | One touch cracks the sheet, the sheet tears in two, and the red is behind it |
| Case studies | The print is held while the text comes over it, an ink bar uncovers each screenshot, the pipeline is drawn |

They follow the same rules as the way in: CSS alone, transform, opacity and clipping, no layout; everything
readable at rest and wherever a link lands; the still layout where scroll timelines are missing or motion is
unwelcome. Script only tells the Chronology's and the Evidence's controls where the page is.

**Glass** is on two things only: the bar, which floats over everything, and the project labels, which
lie over the edge of their prints. A thin light edge, a soft shadow, and a tint as thin as AA allows
over pure black and pure white (`src/styles/glass.test.ts`). A pane never covers a title. It is solid
where the browser cannot blur, and for visitors who ask for less transparency or more contrast. On
phones and tablets nothing lies behind a label, so it is a solid card, and the bar blurs less. Over
the cover the bar is dark in both themes, darker and without blur.

**The light** is three soft warm glows behind the home page: at the samurai's helmet, under FlowCast
and above Inkshift, where the paper is empty. They are gradients, not filters; they drift by transform
and opacity over 36 to 52 seconds, and rest while off screen. By day the light is faint and amber, so
the paper turns neither pink nor dirty (`src/styles/glow.test.ts`). Phones and tablets have two, and
they do not move.

**Case study**: the print edge to edge with the title straddling its block; standfirst; a narrow
margin of wall-label facts and contents beside numbered sections. A section opens on a thick
ink bar with its number cut into a tab of the same ink, and the contents mark the section being
read with the same tab. Each screenshot stands right after the text it illustrates, framed in
ink and bleeding off the right edge. The next work closes the page as a large plate.

**Résumé**: the page is the sheet. The name straddles a block of ink that holds the downloads;
each section opens on the same ink bar and tab as a case study's, with its name in the tab, over
three columns: the section, what it was, what came of it. Print and PDF drop all of it for one
plain column, black on white.

## The art engine (`src/art/`)

Canvas 2D, no dependencies, no WebGL: every piece holds its frame rate without it.

- `cuts.ts` holds the shared marks: `cut`, `furrow` (a long cut along a curve), `disc`, seeded
  random numbers and gradient noise. `engine.ts` runs one piece on one canvas.
- A **piece is a function of time**, so any frame is a finished picture: a still, a poster and a
  paused animation all look complete. A fixed seed per work, so it is the same print every time.
- Loaded after first paint, on idle, one chunk per piece. At most 45 frames a second, 30 on
  small screens, fewer on a machine whose frames arrive late. Resolution is capped at 2× (1.5×
  for large canvases and phones), with finer, fewer marks on small screens.
- Runs only while on screen, the tab is visible and motion is welcome. With reduced motion or
  the site's switch it draws one still frame.
- `public/art/*.svg` are posters recorded from the same code (`npm run art:posters`). They show
  before the canvas, and instead of it where canvas is unavailable. The five works with a case
  study have two, one composed for a plate and one for a wide cover; the page picks by the shape
  of the frame, so the canvas takes over exactly in place.
- Colours are read from CSS and repainted synchronously when `data-theme` changes, before the
  ink bleed takes its snapshot.
- Everything is `aria-hidden`. The metaphors are never described as data.

| Work | Print | Why |
|---|---|---|
| TND | A fingerprint. Ridges lock on to one point of evidence; the cuts that found nothing lie loose around it. | A claim is matched, or said not to be |
| DataSentry | A grid of discs, each cut differently, on two sheets. Three pairs are identical, and ringed. | Rows copied from training into the holdout |
| FlowCast | An interchange from the air, traffic bunching and stretching. | Traffic, forecast |
| CampusSignal | A floor plan. Every room moves in its own way and nobody crosses a wall. | Colleges that cannot see each other |
| Scamuraii | A voice inside a shield breaks at one point and runs steady from there. | The call that stops at a serious slip |
| Inkshift | A bleed that turns the field it covers to its negative. | The theme switch itself |

## Motion

Ink settles, paper turns. Interface motion is 150–450ms on `cubic-bezier(.16, 1, .3, 1)`; only
the prints run longer.

- **The line moves.** Two registered properties place the edge of a block. As a plate arrives,
  `--rise` brings the ink up through its title (`animation-timeline: view()`, simply in place
  where that is missing); on hover or focus `--fill` floods the letters. Paint only, no layout.
- **Swell.** Links set in Fraunces Black go from `SOFT` 0 to 100.
- **Wipe.** A pointer that comes to a plate, or keyboard focus, wipes in the real screenshot;
  touch gets a button. A pointer that only rests while the page scrolls under it changes nothing.
- The page never scrolls anywhere the visitor did not send it. Scenes that stay put while it scrolls still answer every
  notch of it (see The scenes), and titles are wiped on inside their own box (not those of Evidence and Practice, which have a picture above).
  A title never moves over what follows it, and is whole wherever a link lands. With reduced motion, from the system or the site's switch
  (`m`), motion is removed, not shortened, and the switch keeps the reader in the scene they are in.

The **ink theme switch** (`themeSwitch.ts`, published as Inkshift) bleeds from the exact point
pressed, a second press pulls it back, and it is instant with reduced motion. The pressed control
is painted first and the page is captured after, so a slow phone still answers at once. Pages change with
cross-document view transitions: the print and the straddling title of the work you open become
the case study's cover.

## Components

- **Straddle**: a title half in a block, half on paper. `font-size` sets everything else. The
  text is one element with a two-stop gradient clipped to it; in forced colours it is plain text.
- **Plate**: a print, its block and its title, linked to the case study. Where one lies on
  another, a margin of its own paper keeps the two blocks of ink apart.
- **Wall label**: thin rule in the work's colour, number, subtitle, pitch, then terms (Made,
  Medium, Proof, Status) one step smaller. Status always carries the project's caveat.
- **Buttons**: square, 48px tall, solid ink or a 2px ink outline. Text links are underlined at
  1px and thicken on hover.
- **Command palette** (`/`, Ctrl/Cmd+K, or the Menu button): an ARIA combobox over the site's
  own content and the old terminal's commands. A block of ink rolled down from the top edge, the
  query in wood type. Before anything is typed it reads as a contents page; after, as one list.
  The active option is a bar of paper, and its description carries the work's caveat. On phones
  it is also the menu. Names and keywords are found before anything written about a work. It can
  turn the single-key shortcuts off.
- **Theme control**: a disc, half ink and half paper, that turns over, and the name of the theme
  it leads to.
- **Focus**: 3px accent outline, 3px offset. Prints, which are pictures, get a two-tone ring
  drawn on top instead.
- **Tables**: hairlines only; on narrow screens each row becomes a labelled block.

### With a mouse on a wide screen

- The wheel glides, and so does a click on a link to a section. Keys, focus, the palette and Back
  scroll as the browser does and end a glide under way (`src/components/glide.ts`).
- Main buttons lean up to 6px toward the pointer. Only the painted face moves; the button that takes
  the click does not.
- GSAP's core and Lenis are fetched at the first mouse movement. Phones, keyboard visitors and
  anyone with reduced motion never download them, and the motion switch ends both at once.
- There is no floating hover preview. A plate's hover already wipes the work's screenshot over its
  artwork without touching the title; a second picture would repeat it or cover text.

## Budgets

All the JavaScript the home page can ever load, GSAP and Lenis included: 150 KB. For a first visit,
per page, gzipped: JS 110 KB, CSS 16 KB, HTML 4 KB (`scripts/check-budget.mjs`). Lighthouse
mobile at least 95 in every category; LCP 2.0s, CLS 0.05, INP 200ms.

What keeps the first paint fast: each page's header and first screen are in its HTML
(`scripts/prerender.mjs`), and on a cold arrival the script starts only after they have
painted. The app then takes that markup over as it stands and adds the rest under it
(`Below.tsx`), so the name is painted once and not again by the script. Every link works before
it, and a button pressed early does its work once the script is there. On a move between pages
the script blocks rendering instead, so the view transition's picture is of the finished page.
