---
name: Lloyd Dsouza — portfolio
description: Ink. A printed engineering report at night and on paper; one ember, one ink that spreads.
colors:
  night-ground: "#0a0b0d"
  night-sheet: "#131418"
  night-sheet-raised: "#1b1d22"
  paper-ink: "#ede7dc"
  paper-ink-muted: "#a29d95"
  paper-ink-faint: "#8a857c"
  hairline: "#24262c"
  hairline-strong: "#3a3d45"
  ember: "#ff5a1f"
  paper-ground: "#f1ede4"
  paper-sheet: "#f8f6f0"
  ink-black: "#16140f"
  ink-black-muted: "#5a554c"
  ink-black-faint: "#6b665c"
  amber-red: "#c2410c"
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
    backgroundColor: "{colors.warm-ink}"
    textColor: "{colors.charcoal-ground}"
    rounded: "{rounded.hair}"
    padding: "0 1.25rem"
    height: "2.875rem"
  button-primary-hover:
    backgroundColor: "{colors.warm-ink-muted}"
    textColor: "{colors.charcoal-ground}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.hair}"
    padding: "0 1.25rem"
    height: "2.875rem"
  button-secondary-hover:
    backgroundColor: "{colors.charcoal-sheet}"
  stage-block:
    backgroundColor: "{colors.charcoal-sheet}"
    textColor: "{colors.warm-ink}"
    rounded: "{rounded.hair}"
  stage-block-selected:
    backgroundColor: "{colors.charcoal-sheet}"
    textColor: "{colors.warm-ink}"
---

# Design System: Lloyd Dsouza — portfolio

## Overview

**Creative North Star: "Ink"** (redesign, 2026-12-10)

The site's one idea is ink: the theme switch bleeds it across the screen, the hero is a live plume of it, and the page reads like a printed engineering report. Night is ink: a warm near-black ground with paper-white type. Day is paper: warm off-white stock with ink-black type. Neither is the inverse of the other; both are ink and paper, read at a different hour. One ember orange marks signal, focus, the figures that carry a project, and the primary action.

The home page is a sequence: a full-screen hero (the name set huge over a WebGL ink plume the pointer stirs), a typographic project index whose rows preview their screenshot under the pointer, one chapter per project (sticky text beside plates that open from a slit as they scroll in), three rules whose words fill with ink as they reach the reading line, the toolchain, about, a ruled record, and a contact block with the email set as display type. The case studies keep the datasheet structure (ruled tables, the block diagram, the background grid) in the same tokens.

Rejected by brief: neon, purple/blue AI gradients, glass content panels, decorative blobs, stock photos, fake terminals, rounded card grids, emoji, skill percentages, animation without a purpose.

**Key Characteristics:**
- Huge expanded type (Archivo at 125% width) against vast quiet ground.
- An italic serif (Instrument Serif) for the one phrase in a line that carries the voice ("shows its work") and for the proof figures.
- Mono (JetBrains Mono) for small uppercase meta: indices, kickers, captions' figure numbers, statuses.
- Hairline rules, not cards. Plates (screenshots) are the only framed objects.
- Ember is rare: proof figures, kickers, the primary pill, focus, hover lines.

## Colors

"Ink" (2026-12-10). Tokens in `src/styles/global.css`.

- **Night** — ground #0a0b0d; sheets #131418 / #1b1d22; ink #ede7dc; muted #a29d95; faint #8a857c (≥ 4.5:1 for small text); hairlines #24262c / #3a3d45; ember #ff5a1f (text tint #ff7a45); hero plume `--ink-field` #3a332b (warm smoke).
- **Paper** — ground #f1ede4; sheets #f8f6f0 / #e7e2d7; ink #16140f; muted #5a554c; faint #6b665c; hairlines #d8d2c5 / #ada596; amber-red #c2410c (text #a3360a); plume #574a3e (sepia ink, kept light so black type stays legible over it).
- `theme-color`: #0a0b0d / #f1ede4.

**The 5% Ember Rule.** Ember marks signal, focus, the proof figure and the one primary action in a group. It never fills a section.

## Typography

- **Display** Archivo Variable, 700–760, width 125%, letter-spacing −0.045 to −0.055em, line-height 0.8–0.95: the hero name (clamp 4.25rem → 17.5rem), chapter titles, rule statements, section titles.
- **Statement** Archivo 560, clamp 1.75–3.25rem, −0.03em: hero statement, contact invite, about line.
- **Voice** Instrument Serif italic (self-hosted, latin italic only), ember text tint: one phrase per line, and proof figures.
- **Body** Archivo 400, 1.0625rem / 1.6, max 66ch.
- **Meta** JetBrains Mono 0.6875–0.75rem, uppercase, +0.04–0.06em: indices, kickers, statuses, figure numbers, record kinds.

## Motion

One language: things rise out of masks, open from slits, and ink floods. Easing is expo-out (`--ease-expo`, cubic-bezier(0.16, 1, 0.3, 1)). Every motion is gated twice: by `prefers-reduced-motion: no-preference`, and by the site's own **Reduce motion** switch (header button on wide screens, a labelled switch in the phone menu, key `m`). The switch sets `data-motion="reduce"` on `<html>` before first paint (saved in localStorage); motion-only CSS is scoped to `:where(:root:not([data-motion='reduce']))` so specificity is unchanged, and scripts read `prefersReducedMotion()` / `useReducedMotion()` from `motionPref.ts` and re-run live when either preference changes. With reduced motion, motion is removed, not shortened.

- **Hero name**: each letter rises from below a clip mask with a slight rotation, 45ms apart (CSS only).
- **Ink plume** (`InkField.tsx`): one fragment shader (domain-warped fbm) on a single canvas at half resolution, ≤45 fps, paused off-screen and in hidden tabs, started on idle so it never delays the largest paint. Pointer pushes and swirls it; a click drops a ring of ink. Reduced motion draws one still frame; no WebGL leaves the plain ground. Repaints synchronously on a theme change so the ink switch's snapshot is correct.
- **Theme switch**: unchanged ink bleed (View Transitions + rasterised splat mask, reversible mid-spread). See `themeSwitch.ts`.
- **Buttons**: pills; ink rises from the bottom edge and floods them on hover (background-size), primary is the ember pill. Magnetic pull on a few primary actions (fine pointers only).
- **Project index**: hovering a row dims the others, slides it in, draws an ember line under it; its screenshot follows the pointer (eased, slight tilt) and the next one wipes up over it (clip-path). Desktop with a mouse only; previews are fetched only once the pointer reaches the list.
- **Plates**: scroll-linked (`animation-timeline: view()`) slit-open clip-path and a settle from 1.14× zoom; static where unsupported.
- **Curtain**: as the hero leaves, it sinks at half speed, shrinks to 92% and dims under a ground-coloured veil, while the work section (rounded shoulders, upward shadow) rides over it. Scroll-driven, CSS only.
- **Opening drop**: on load one drop of ink falls into the plume and blooms.
- **Weight wave**: letters of the hero name near the pointer thin from 760 to 260 along Archivo's weight axis, eased per frame (fine pointers only).
- **Marquee**: two rows of project names, filled and outlined, slide in opposite directions with scroll position (not on a timer).
- **Split titles**: home section titles rise word by word out of masks as they enter (scroll-driven, staggered by range).
- **Pinned story**: on wide screens "How I work" pins for three screens while its rules slide sideways, with an ember progress line. Below 64rem the rules are swipe cards (scroll-snap, keyboard-focusable row) with an ember line driven by the row's own scroll timeline; cards dim and lean back at the screen edge.
- **Plate parallax**: the second screenshot of each chapter drifts against the scroll.
- **Cursor label** (`InkCursor.tsx`): an ember "Open" disc follows the pointer over screenshots, which link to their case study (pointer shortcut only; keyboard uses the Case study button).
- **Footer**: the page is an opaque sheet with rounded lower corners; the footer's giant "Lloyd *Dsouza*" slides out from under it. The footer stays in normal flow so focused links are never hidden.
- **Reading progress**: an ember hairline at the top, on every page.
- **Rules / about line**: words fill from 55% (still 3:1 for large text) to full opacity as the line reaches the reading line (one passive scroll listener writing `--p`).
- **Scroll reveal** (`reveal.ts`): blocks rise and fade once, staggered.
- **Page transitions**: cross-document view transition with the project title morphing between its chapter and its case study, and between a case study's next-project name and the next case study's headline.
- **Case studies**: sections are numbered in the serif voice (CSS counters); headings wipe up out of their line and screenshots open from a smaller window as they scroll in; the headline block eases back as reading starts; the contents rail fills with ember with page progress.
- **Next project**: the next project's name set large on a sheet, with a project count; it slides in as the card arrives, ink floods the card from the corner on hover or focus (hover only on real hover devices), and an ember "Next" label follows the pointer.
- **Résumé (screen only; print and PDF unchanged)**: the sheet is laid down on a short paper stack when the page opens; section rules draw in ember; an ember tick marks the entry under the pointer; on wide screens the PDF / version / print actions stay under the header on frosted glass.

## Layout

90rem container, fluid gutter. Hero is 100svh under the sticky header. Chapters are a 5/7 grid (alternating sides), text sticky beside the plates, stacking below 64rem. Index rows collapse to number / name / tagline below 56rem. Rules stack below 40rem. Phones get their own sizes, not a shrunk desktop.

## Components

- **Header**: sticky, frosted ground, an ink-drop mark beside the name (turns on hover), links, a rounded-square theme toggle; on phones the menu is the button grown into a glass card (unchanged behaviour).
- **Buttons**: pill, 1px strong hairline, ink flood on hover; primary ember; text buttons underline.
- **Chapter**: number (light, huge) / of-total (mono), kicker (mono ember), title, pitch, proof (serif figure + label over a strong rule), tags (mono with slashes), actions (case study, code, demo, copy summary).
- **Plate**: screenshot frame (12px radius, hairline, deep soft shadow, ember ring on hover) with a mono "Fig. n.m" caption.
- **Record**: ruled rows of kind / what / detail, built from `resume.ts`.
- **Case-study components** (ruled tables, key/value rows, pipeline diagram, status list, background grid with ink trail) are as before, in the new tokens.

## Do's and Don'ts

- **Do** put every claim beside its evidence; proof figures come only from the content files.
- **Do** keep the serif to one phrase per line.
- **Do** keep faint text at or above 4.5:1 (`--ink-3`).
- **Don't** add cards, card grids, glass panels, neon, gradients for their own sake, or skill scores.
- **Don't** animate anything that the reduced-motion query does not remove.
