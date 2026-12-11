---
name: Lloyd Dsouza — portfolio
description: Signal. A night-black instrument panel and a printed spec sheet by day; one electric-blue accent, one colour per project, ink that spreads, a glow that stays quiet.
colors:
  night-ground: "#0a0b0e"
  night-sheet: "#111318"
  night-sheet-raised: "#181b22"
  night-ink: "#eceef3"
  night-ink-muted: "#a5aab7"
  night-ink-faint: "#868c9a"
  night-hairline: "#1d2029"
  night-hairline-strong: "#343946"
  signal-blue: "#8b97ff"
  signal-blue-text: "#a5aeff"
  acid-lime: "#c6f36d"
  project-cyan: "#62dcec"
  project-lime: "#c6f36d"
  project-blue: "#7da0ff"
  project-violet: "#b79dff"
  project-amber: "#ffb454"
  project-rose: "#ff92bd"
  paper-ground: "#f1f1ec"
  paper-sheet: "#fafaf6"
  paper-ink: "#0e1016"
  paper-ink-muted: "#464b57"
  paper-ink-faint: "#5a5f6b"
  print-blue: "#3141d4"
  print-blue-text: "#2b39c0"
  print-moss: "#3f6b00"
typography:
  display:
    fontFamily: "'Archivo Variable', Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.2rem + 5.4vw, 5.75rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "'Archivo Variable', Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 1.4rem + 2vw, 2.75rem)"
    fontWeight: 620
    lineHeight: 1.1
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 118"
  title:
    fontFamily: "'Archivo Variable', Archivo, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 620
    lineHeight: 1.1
    fontVariation: "'wdth' 118"
  body:
    fontFamily: "'Archivo Variable', Archivo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Archivo Variable', Archivo, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.01em"
    fontVariation: "'wdth' 78"
  code:
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.86em"
    fontWeight: 400
rounded:
  hair: "2px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
  "7": "3rem"
  "8": "4.5rem"
  "9": "clamp(4.5rem, 3rem + 6vw, 8rem)"
components:
  button-primary:
    backgroundColor: "{colors.signal-blue}"
    textColor: "{colors.night-ground}"
    rounded: "{rounded.hair}"
    padding: "0 1.25rem"
    height: "2.875rem"
  button-primary-hover:
    backgroundColor: "{colors.signal-blue-text}"
    textColor: "{colors.night-ground}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.hair}"
    padding: "0 1.25rem"
    height: "2.875rem"
  button-secondary-hover:
    backgroundColor: "{colors.night-sheet}"
  stage-block:
    backgroundColor: "{colors.night-sheet}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.hair}"
  stage-block-selected:
    backgroundColor: "{colors.night-sheet}"
    textColor: "{colors.night-ink}"
---

# Design System: Lloyd Dsouza — portfolio

## Overview

**Creative North Star: "Signal"** (owner brief "Portfolio Overdrive", 2026-12-11; replaces "Ink" / "Linen & clay")

The site reads as an instrument: a near-black panel at night, a printed spec sheet by day. One electric-blue accent carries focus and the primary action; each project has its own signal colour (TND cyan, DataSentry lime, FlowCast blue, CampusSignal violet, Scamuraii amber, Inkshift rose) that tints its chapter, its sigil, its timeline node, its explorer card and, on its case study, the whole page's accent. The ink theme switch stays the site's signature.

The home page runs: hero (name, role, the statement "Building intelligence *that shows its work.*", actions, availability, a featured-projects channel strip and a six-burst signal trace) → projects (marquee, a tally of verified figures, an index, one full-bleed stage per project with problem / approach / decisions / stack) → explore (search and filters) → skills (constellation) → journey (timeline) → terminal → résumé → contact.

Neon is allowed by this brief and kept tasteful: glow (`--bloom`) is a soft halo at night only, never on body text, and switches off entirely on paper, where offset shadows take its place. Still rejected: stock photos, fake data, fake forms, skill percentages, animation without a purpose.

**Key Characteristics:**
- Huge expanded type (Archivo at 112–125% width) against vast dark ground.
- Instrument Serif italic for the one phrase in a line that carries the voice and for proof figures.
- JetBrains Mono for meta, the terminal, and statuses.
- Original SVG only: per-project sigils (`Sigil.tsx`; Scamuraii's is a voice line inside a shield), the hero signal trace, the constellation lines.

## Colors

"Signal" (2026-12-11). Tokens in `src/styles/global.css`; ratios below are against the ground and all text pairs meet WCAG AA (lowest pair in use: paper lime on the raised sheet, 4.5:1).

- **Night** — ground #0a0b0e; sheets #111318 / #181b22; ink #eceef3 (17.0:1); muted #a5aab7 (8.5:1); faint #868c9a (5.8:1); hairlines #1d2029 / #343946; accent #8b97ff (7.5:1, #07080c on it at 7.6:1), as text #a5aeff (9.5:1); status lime #c6f36d (15.4:1). Project signals: cyan #62dcec (12.2:1), lime #c6f36d (15.4:1), blue #7da0ff (7.8:1), violet #b79dff (8.7:1), amber #ffb454 (11.2:1), rose #ff92bd (9.5:1). Hero plume #20254a with #1f7f93 edges.
- **Paper** — ground #f1f1ec; sheets #fafaf6 / #e6e6df; ink #0e1016 (16.8:1); muted #464b57 (7.7:1); faint #5a5f6b (5.6:1); hairlines #d9d9d1 / #a3a59d; accent #3141d4 (6.5:1, #f7f7ff on it at 6.9:1), as text #2b39c0 (7.6:1); status moss #3f6b00 (5.6:1). Project signals: cyan #00707f (5.1:1), lime #477300 (5.0:1), blue #2f4fd6 (5.8:1), violet #6a43d6 (5.5:1), amber #8a5300 (5.6:1), rose #b42a63 (5.4:1). No glow (`--bloom: 0`).
- Each project colour has an `-rgb` triple; `[data-hue]` maps it to `--pc` / `--pc-rgb` for any element, and `:root[data-project]` makes it the case study's accent (ink trail included).
- The projects section's ambient wash (`--amb`, a registered `<color>`) eases to the colour of the stage in view.
- `theme-color`: #0a0b0e / #f1f1ec. Print and PDF use white paper with #3141d4 / #2b39c0.

## Typography

- **Display** Archivo Variable, 700–760, width 125%, letter-spacing −0.045 to −0.055em, line-height 0.8–0.95: the hero name (clamp 4.25rem → 17.5rem), chapter titles, rule statements, section titles.
- **Statement** Archivo 560, clamp 1.75–3.25rem, −0.03em: hero statement, contact invite, about line.
- **Voice** Instrument Serif italic (self-hosted, latin italic only), clay text tint: one phrase per line, and proof figures.
- **Body** Archivo 400, 1.0625rem / 1.6, max 66ch.
- **Meta** JetBrains Mono 0.6875–0.75rem, uppercase, +0.04–0.06em: indices, kickers, statuses, figure numbers, record kinds.

## Motion

**Per-section motion language (2026-12-11).** No scroll hijacking: everything is scroll-*linked* (`animation-timeline: view()`) or plays once, and all of it is removed with reduced motion or the site switch.

- **Hero** — letters rise into place; the signal trace draws its six bursts (one per project colour) and a pulse runs along it; on leaving, the name sinks back.
- **Projects** — the ambient wash changes colour stage by stage; each stage's name band wipes in and then runs continuously (alternating direction, speed matched across names), its number grows, its title unmasks, its proof figure is hand-written, the first plate tilts up from the page and the second rides against the scroll, the spec rows rise.
- **Explore** — filtering re-flows cards with an in-page View Transition.
- **Skills** — choosing a field draws lines out from the core and the skills fly out along them, then float.
- **Journey** — the spine fills in the six project colours as it is read; cards slide in from alternate sides; nodes grow.
- **Résumé / contact** — the card rises as a sheet; the email grows to full size.

The list below records the motion inherited from earlier rounds; anything not listed above that still applies keeps working the same way.

One language: things rise out of masks, open from slits, and ink floods. Easing is expo-out (`--ease-expo`, cubic-bezier(0.16, 1, 0.3, 1)). Every motion is gated twice: by `prefers-reduced-motion: no-preference`, and by the site's own **Reduce motion** switch (header button on wide screens, a labelled switch in the phone menu, key `m`). The switch sets `data-motion="reduce"` on `<html>` before first paint (saved in localStorage); motion-only CSS is scoped to `:where(:root:not([data-motion='reduce']))` so specificity is unchanged, and scripts read `prefersReducedMotion()` / `useReducedMotion()` from `motionPref.ts` and re-run live when either preference changes. With reduced motion, motion is removed, not shortened.

- **Hero name**: each letter rises from below a clip mask with a slight rotation, 45ms apart (CSS only).
- **Ink plume** (`InkField.tsx`): one fragment shader (domain-warped fbm) on a single canvas at half resolution, ≤45 fps, paused off-screen and in hidden tabs, started on idle so it never delays the largest paint. Pointer pushes and swirls it; a click drops a ring of ink. Reduced motion draws one still frame; no WebGL leaves the plain ground. Repaints synchronously on a theme change so the ink switch's snapshot is correct.
- **Theme switch**: unchanged ink bleed (View Transitions + rasterised splat mask, reversible mid-spread). See `themeSwitch.ts`.
- **Buttons**: pills; ink rises from the bottom edge and floods them on hover (background-size), primary is the clay pill. Magnetic pull on a few primary actions (fine pointers only).
- **Project index**: hovering a row dims the others, slides it in, draws an clay line under it; its screenshot follows the pointer (eased, slight tilt) and the next one wipes up over it (clip-path). Desktop with a mouse only; previews are fetched only once the pointer reaches the list.
- **Plates**: scroll-linked (`animation-timeline: view()`) slit-open clip-path and a settle from 1.14× zoom; static where unsupported.
- **Curtain**: as the hero leaves, it sinks at half speed, shrinks to 92% and dims under a ground-coloured veil, while the work section (rounded shoulders, upward shadow) rides over it. Scroll-driven, CSS only.
- **Opening drop**: on load one drop of ink falls into the plume and blooms.
- **Weight wave**: letters of the hero name near the pointer thin from 760 to 260 along Archivo's weight axis, eased per frame (fine pointers only).
- **Marquee**: two rows of project names, filled and outlined, run continuously in opposite directions (48s and 56s per loop, seamless across three identical runs) and are nudged further by scroll position; paused under the pointer, still with reduced motion or the site switch.
- **Split titles**: home section titles rise word by word out of masks as they enter (scroll-driven, staggered by range).
- **Pinned story**: on wide screens "How I work" pins for three screens while its rules slide sideways, with an clay progress line. Below 64rem the rules are swipe cards (scroll-snap, keyboard-focusable row) with an clay line driven by the row's own scroll timeline; cards dim and lean back at the screen edge.
- **Plate parallax**: the second screenshot of each chapter drifts against the scroll.
- **Cursor label** (`InkCursor.tsx`): an clay "Open" disc follows the pointer over screenshots, which link to their case study (pointer shortcut only; keyboard uses the Case study button).
- **Footer**: the page is an opaque sheet with rounded lower corners; the footer's giant "Lloyd *Dsouza*" slides out from under it. The footer stays in normal flow so focused links are never hidden.
- **Reading progress**: an clay hairline at the top, on every page.
- **Name sinks back**: as the hero leaves, the letters of the name slide back down into their masks one after another (the reverse of their arrival).
- **Chapter numbers** grow out of their baseline; **proof figures** are written in left to right (clip-path); **section heads** draw a clay-to-hairline rule beneath themselves.
- **Index and record rows** slide in from the margin; **toolchain** entries drop in one after another down each column; the **about** statement leans in from below; the **email address** grows to full size as it comes up.
- All of these use the individual `translate` / `scale` / `rotate` properties or clip-path, so they compose with the scroll reveal's `transform`.
- **Rules / about line**: words fill from 55% (still 3:1 for large text) to full opacity as the line reaches the reading line (one passive scroll listener writing `--p`).
- **Scroll reveal** (`reveal.ts`): blocks rise and fade once, staggered.
- **Page transitions**: cross-document view transition with the project title morphing between its chapter and its case study, and between a case study's next-project name and the next case study's headline.
- **Case studies**: sections are numbered in the serif voice (CSS counters); headings wipe up out of their line and screenshots open from a smaller window as they scroll in; the headline block eases back as reading starts; the contents rail fills with clay with page progress.
- **Next project**: the next project's name set large on a sheet, with a project count; it slides in as the card arrives, ink floods the card from the corner on hover or focus (hover only on real hover devices), and an clay "Next" label follows the pointer.
- **Résumé (screen only; print and PDF unchanged)**: the sheet is laid down on a short paper stack when the page opens; section rules draw in clay; an clay tick marks the entry under the pointer; on wide screens the PDF / version / print actions stay under the header on frosted glass.

## Layout

90rem container, fluid gutter. Hero is 100svh under the sticky header. Chapters are a 5/7 grid (alternating sides), text sticky beside the plates, stacking below 64rem. Index rows collapse to number / name / tagline below 56rem. Rules stack below 40rem. Phones get their own sizes, not a shrunk desktop.

## Components

- **Header**: sticky, frosted ground (it is named for view transitions only during a page change, so its blur and the phone menu's glass see the page), an ink-drop mark beside the name (turns on hover), links, a rounded-square theme toggle; on phones the menu is the button grown into a glass card (unchanged behaviour).
- **Buttons**: pill, 1px strong hairline, ink flood on hover; primary clay; text buttons underline.
- **Chapter**: number (light, huge) / of-total (mono), kicker (mono clay), title, pitch, proof (serif figure + label over a strong rule), tags (mono with slashes), actions (case study, code, demo, copy summary).
- **Plate**: screenshot frame (12px radius, hairline, deep soft shadow, clay ring on hover) with a mono "Fig. n.m" caption.
- **Record**: ruled rows of kind / what / detail, built from `resume.ts`.
- **Case-study components** (ruled tables, key/value rows, pipeline diagram, status list, background grid with ink trail) are as before, in the new tokens.

## Do's and Don'ts

- **Do** put every claim beside its evidence; proof figures come only from the content files.
- **Do** keep the serif to one phrase per line.
- **Do** keep faint text at or above 4.5:1 (`--ink-3`).
- **Don't** add cards, card grids, glass panels, neon, gradients for their own sake, or skill scores.
- **Don't** animate anything that the reduced-motion query does not remove.
