# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: React + TypeScript + Vite, static build, no backend. The owner listed this as a preference and did not answer the stack question; chosen because the site needs two routes (home and a TND case study) driven by one typed content file.

## Users

Primary: recruiters and hiring engineers who arrive from a résumé, LinkedIn, or GitHub and spend under a minute deciding whether Lloyd Dsouza is worth a conversation. Secondary: engineers who open the TND case study to judge technical depth and judgement.

## Product Purpose

A personal portfolio for Lloyd Dsouza, an AI/ML engineering student who builds practical AI applications and backend systems. It must show, within seconds, who he is and what he builds, and let a technical reader verify that through one real, well-documented project: TND.

Success: a visitor understands the role immediately, opens the TND case study or repository, and finds every claim traceable to code, tests, or documentation.

## Positioning

Most student portfolios list many projects and claim skills. This one makes one shipped project carry the proof: TND's own engineering choices (bounded inference, honest degradation, "insufficient evidence is not false", SSRF-hardened fetching, a tested heuristic instead of a fake probability) are the evidence of judgement.

## Operating Context

- Visitors come from links on a résumé, LinkedIn, or GitHub; often on a phone.
- Deployed on Vercel at https://lloyd-portfolio-sand.vercel.app (the default canonical URL).
- Content is static; no analytics, no forms, no backend.

## Capabilities and Constraints

- Featured project: **TND — Trustworthy News Detector** (canonical name per the TND app and its PRODUCT.md; the repo slug says "The News Detector"). Source: `C:\projects\TND`, public at https://github.com/lloydaq/TND-The-News-Detector, tagged v1.0.0.
- Verified TND facts: FastAPI backend; local Ollama inference (`llama3.2:3b` default); Trafilatura article extraction; GNews + GDELT evidence retrieval; per-claim verification; deterministic 0–100 heuristic risk score; `COMPLETE`/`DEGRADED` status with listed reasons; vanilla HTML/CSS/JS frontend with light/dark/system themes; pytest backend suite (159 passed on 2026-10-19, re-run during this build) and Playwright UI suite.
- TND has **no database**; results are held in browser `sessionStorage`. Never claim SQLite or persistence.
- TND is not deployed; no live demo exists. Local development is its deployment assumption.
- Featured projects (owner, 2026-11-10): TND, DataSentry, **FlowCast** (https://github.com/lloydaq/flowcast, v1.0.0, public demo on GitHub Pages) and **CampusSignal** (https://github.com/lloydaq/CampusSignal-pro; not deployed, demo data only). Link CampusSignal only through `CampusSignal-pro`, never the older `lloydaq/CampusSignal` repository. The site still must not list repositories dynamically.
- Also featured (owner, 2026-11-19): **Inkshift** (https://github.com/lloydaq/inkshift, https://www.npmjs.com/package/inkshift), this site's ink theme switch published as an MIT library. Claim only the npm version actually published (0.1.0 on 2026-11-19; 0.2.0 is released in the repo but not yet on npm). It hangs with the other works and has an entry on the detailed résumé, no case study.
- Also featured (owner, 2026-12-07): **Scamuraii** (https://github.com/lloydaq/Scamuraii, deployed at https://scamuraii.vercel.app), built with Om Patkar for ForgeX 2026 (5–6 December 2026), where it placed in the top 10 (owner, 2026-12-07). Organised by Pace Wisdom, a service-based software company; 25 teams of two were shortlisted (owner, 2026-12-09). The event's AI key expired on 6 December, so the public site plays ready-made English calls; say so wherever the live site is linked. A one-minute promotional film exists; it is shown only once its file is in `public/scamuraii/` and `scamuraii.video` points at it. Screenshots were captured from the app running locally with no keys.
- Scamuraii was removed on 2026-12-11 under the "Portfolio Overdrive" approved list, then **added back by the owner the same day** ("Add Scamuraii"). It is the sixth project, with its case study, both résumé entries and the ForgeX 2026 top-10 placing. Its code is unchanged since the verified commit 4a96e0e (only README and media changed, checked 2026-12-11).
- Two résumés (owner, 2026-12-09): the one-page `/resume/` and a detailed `/resume/full/` with nothing compressed, each with its own PDF.
- **Approved projects only (owner brief, 2026-12-11):** TND, DataSentry, CampusSignal Pro (`CampusSignal-pro`), FlowCast, and Inkshift (included because it is published on npm); Scamuraii added back by the owner the same day. **Never show JalSetu-Lite or FocusCut anywhere** — the works, the chronology, the materials index, the command palette, the résumé PDFs, search results or suggestions; a unit test and a browser test enforce this. No other projects are featured; the detailed résumé's "This portfolio" entry was removed at the owner's word (2026-12-22).
- Naming (2026-12-11): the brief called TND "True News Detector", which nothing in the repo says; the site uses "TND", subtitled "Trustworthy News Detector", the app's own name, confirmed by the owner 2026-12-22 (until 2026-12-22 the home page used the repo name, "The News Detector"). The brief's "TeamMatch" does not exist in `CampusSignal-pro`, and CampusSignal has no events module, so neither is claimed.
- Availability (2026-12-11): `availability` in `src/content/site.ts` (`open`, `label`, `detail`, `where`, `asOf`). It is a statement the owner edits, dated, never a live presence indicator. Last confirmed by the owner 2026-12-22.
- Characteristics, decisions and disclaimers live in the case studies; the five-principle table is in the TND case study (`#principles`).
- Looking for (owner, 2026-11-19): software engineering internships; remote, or on-site in Bengaluru or Mangaluru; no start date shown. Shown on the cover and on the résumé.
- Project facts refreshed 2026-11-18 from the repositories: DataSentry at commit 05e437d (phases 0–11 of its PHASES.md complete, still application version 0.1.0; 422 pytest runs, 26 frontend unit tests and a 28-check browser smoke test all passed when run for the site; screenshots now its redesigned UI from `docs/screenshots/`). CampusSignal status from its README at 0fad707 (phases 0–6 and 8 done; 7 and 9 merged, awaiting sign-off; not deployed). TND unchanged since v1.0.0; FlowCast unchanged since its v1.0.0 demo.

## Brand Commitments

- Name: Lloyd Dsouza (owner, 2026-11-21: spelled "Dsouza", never "D'Souza" or "DSouza"). Role: AI/ML engineering student.
- Contact (confirmed for publication): GitHub https://github.com/lloydaq; email lloyd25dsouza@gmail.com; LinkedIn https://www.linkedin.com/in/lloyddso.
- Voice: plain, specific, grounded. No hype, no "passionate", no expert claims.
- **Visual direction (owner brief, 2026-12-22): "Gallery of Working Things".** A small exhibition: each project is a framed work with its own generative artwork, a wall label and a feature-length case study. Warm paper and ink by day (the default unless the system asks for dark), a dark gallery by night. Fraunces and Inter Tight; code in the system monospace. `DESIGN.md` holds the details.
- **Cover and figures (owner, 2026-12-27):** no photo of the owner anywhere. A samurai leads the cover with a fire in his eyes; five more pictures the owner sent stand in Evidence, Practice, Materials, on the way to Contact, and in Contact. They are pictures only and claim nothing. They are other people's work, and most show characters that belong to others (Marvel, Pokémon), so the rights need settling before they are used publicly. The colophon credits the painter of the fire. Proof line, word for word: "Top 10 of 25 shortlisted teams, ForgeX 2026". Main button: View Projects. The samurai is on link previews, helmet and name inside the middle square.
- **Glass (owner, 2026-12-27):** on the navigation bar and the project labels only, with a solid fallback and AA contrast in both themes.
- **Ambient light (owner, 2026-12-27):** three slow warm-red glows behind the content, never over body text; very subtle by day; fewer and still on phones.
- **Desktop motion (owner, 2026-12-27):** smooth scroll and subtly magnetic main buttons with GSAP and Lenis, both loaded late; home JavaScript under 150 KB; no loader, no curved transition.
- **Rebuilt from scratch (owner, 2026-12-24):** same concept, facts and base palette, new design. The works are relief prints, cut by code from one block of ink, and every title stands half in its block and half on paper. It replaces the first hang (merged 2026-12-22) and every look before that; none of their layouts, artworks or components remain.
- Pinned by the same brief: no generic dark developer look, neon glow, bento grids, purple-blue AI gradients, blobs or stock images; no emoji; no skill levels or percentages; artworks are visual metaphors and are never presented as data.
- Kept through every redesign: the ink theme switch (bleeds from the exact point pressed, a second press pulls it back), the Reduce motion switch (`m`), the Konami easter egg, and the terminal's commands, now a command palette (`/` or Ctrl/Cmd+K).
- Home page ceilings (2026-12-27): 31 desktop screens and 38 phone screens with motion on, 16 and 22 without, 1,200 words. A browser test holds them. The owner asked for scroll scenes in every section, and then for them to move more slowly.

## Evidence on Hand

- TND screenshots: `docs/assets/tnd-home.png`, `tnd-results.png`, `tnd-evidence.png` (real output, 1920×1200 / 1824×1244).
- TND README, release notes, architecture SVG, test suites.
- Résumé (owner, 2026-11-13, from his résumé and NPTEL certificate): BE in AI & ML at MITE, CGPA 8.43, expected 2028; PU (Science) Christ King PU College 86%; SSLC Christ King English Medium School 85%; conducted AIvibeX, a 5-hour hackathon at MITE; NPTEL Foundations of Virtual Reality (IIT Madras, Jul–Oct 2026, Elite; the 67% score is deliberately not shown, owner 2026-11-19); languages English, Hindi, Kannada; location Karkala, Karnataka. All in `src/content/resume.ts`. No phone number or address on the site.
- Absent and never to be fabricated: employment, internships, awards beyond the above, hackathon placings beyond the ForgeX top 10, user counts, accuracy figures, stars, contribution graphs, testimonials.

## Product Principles

1. **One project, fully evidenced** beats many projects lightly described.
2. **Every claim traceable** to code, tests, or the repo.
3. **Implemented vs planned is always explicit.**
4. **Recruiter-fast, engineer-deep:** scannable first, detail on demand.
5. **Honest absences:** missing information is left out, never filled.
