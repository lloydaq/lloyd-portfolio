// The detailed résumé: nothing compressed to fit a page. Every figure here is already
// verified in a project content file (scamuraii.ts, tnd.ts, datasentry.ts, flowcast.ts,
// campussignal.ts, inkshift.ts) or was supplied by the owner (see resume.ts). ForgeX
// details (25 teams shortlisted a day before, teams of two, top 10) were supplied by the
// owner on 2026-12-09. Keep it in step with those files and with the one-page résumé.
import type { Entry } from './resume';

export const RESUME_FULL_PDF = '/lloyd-dsouza-resume-detailed.pdf';
export const RESUME_FULL_PAGE = '/resume/full/';

export const fullSummary =
  'AI/ML engineering student at MITE (CGPA 8.43) who builds complete applications around AI and data: the model, the input handling and checks around it, the backend, and an interface that says plainly what was found and what could not be checked. Six projects built end to end, among them a voice-AI app that placed in the top 10 at the ForgeX 2026 hackathon, a fact-checking pipeline on a local LLM, a dataset diagnostics tool, a traffic forecaster comparing a graph neural network with gradient boosting, a multi-tenant campus platform, and an open-source library on npm.';

export interface FullProject {
  id: string;
  name: string;
  /** Code or demo addresses, shown as links. */
  links: string;
  /** Team, event or status. */
  context: string;
  stack: string;
  points: string[];
}

export const fullProjects: FullProject[] = [
  {
    id: 'scamuraii',
    name: 'Scamuraii: fire drills for scam calls',
    links: 'github.com/lloydaq/Scamuraii · scamuraii.vercel.app',
    context: 'ForgeX 2026 hackathon (Pace Wisdom), top 10 · team of two, with Om Patkar · December 2026',
    stack:
      'Next.js 16, TypeScript, Tailwind CSS, shadcn/ui; Supabase (Postgres, Auth, row-level security); Claude through OpenRouter; Hey Koala voice agent (Claude Haiku on AWS Bedrock, Sarvam speech); Vercel',
    points: [
      'Built consented, realistic practice scam calls for elderly people in India, in Kannada, Hindi and English, covering four scams (digital arrest, KYC update, parcel fee, relative in trouble) at three difficulty levels.',
      'Built the family flow: a family member logs in, adds a parent by alias and language with consent, links the parent’s phone once by QR code (no password), and sends a practice call that rings on that phone.',
      'Designed the call: the AI caller escalates from authority to fishing questions to pressure to the big ask; each risky reply is recorded as a slip tagged with its pressure tactic, and a major slip or a third minor one switches the caller to coaching, where the parent practises the safe reply.',
      'Built three ways to take a call: a live voice agent that fetches its prompt, models and tools (log a slip, end the drill) from an HMAC-signed webhook; a browser talk mode as fallback; and a tap-to-reply drill that needs no microphone.',
      'Built the family report: slips with their time into the call, pass or not, score, hang-up time, weak-spot tactic, belt levels (White, Orange, Green, Black), and AI-written tips for the family and the parent, with rule-based tips as fallback.',
      'Wrote the safety rules into code, not the prompt: a fixed practice-call notice opens every call, organisations are fictional, the caller never asks for an OTP, PIN or ID number, digits are redacted from stored slips, and no audio is stored.',
      'Cut the wait to answer a call from 5–10 s to 0.5 s by writing the script in the background when the call is sent; a failed live call falls back to talk mode in 0.1 s instead of a 25 s timeout.',
      'Tested the accounts flow end to end with real tokens (22 checks, such as a stranger being unable to send a call to someone else’s parent). After the event’s AI key expired, the site keeps working with ready-made calls and the browser’s own voice.',
    ],
  },
  {
    id: 'tnd',
    name: 'Trustworthy News Detector (TND)',
    links: 'github.com/lloydaq/TND-The-News-Detector',
    context: 'Solo project · v1.0.0, released 19 October 2026 · runs locally',
    stack: 'Python, FastAPI, Pydantic, Ollama (llama3.2:3b), Trafilatura, HTTPX; HTML, CSS, JavaScript; pytest, Playwright',
    points: [
      'Built a misinformation risk assessment tool: paste a news article or its URL, and a local LLM extracts up to five checkable claims and three content signals.',
      'Built evidence retrieval: GNews and GDELT are queried in parallel for each claim, up to three evidence articles are fetched, and each is classified as supporting, contradicting, related only or insufficient; syndicated copies are not counted as independent confirmation.',
      'Designed a deterministic 0–100 risk score instead of an uncalibrated probability: it starts at 50, any contradicted claim holds it at 70 or above, and unsupported claims keep it at 40 or above, so missing evidence never reads as safe.',
      'Made failure visible: every result is COMPLETE or DEGRADED with each provider, model, extraction or time-limit failure listed, under a 180-second deadline.',
      'Hardened URL fetching against SSRF: only public addresses, every redirect re-checked (up to five), pages capped at 2 MB and 30 s; requests over 512,000 bytes get HTTP 413 and a third concurrent analysis gets HTTP 503. The article is passed to the model as untrusted data.',
      'Tested with 159 pytest tests and a Playwright UI suite in CI.',
    ],
  },
  {
    id: 'datasentry',
    name: 'DataSentry',
    links: 'github.com/lloydaq/DataSentry',
    context: 'Solo project · version 0.1.0, all twelve planned phases complete · runs locally',
    stack: 'Python, FastAPI, Pydantic, pandas, NumPy, scikit-learn, optional Cleanlab; HTML, CSS, JavaScript',
    points: [
      'Built a local-first diagnostics tool for machine-learning datasets: CSVs of up to 10 MB, 200,000 rows and 500 columns are profiled and screened for exact and near-duplicate rows, column quality, consistency, target problems and leakage.',
      'Built a leakage screen with stated thresholds (Goodman–Kruskal λ ≥ 0.8, single-feature ROC AUC ≥ 0.99, |Pearson r| ≥ 0.99); on its churn sample it caught a near-perfect leaking column and 20 of 180 test rows copied from training.',
      'Added opt-in ML checks: label review with optional Cleanlab, train/test overlap, Split Doctor split advice, and reproducible model-impact experiments.',
      'Added workflow tools: version comparison, data contracts, a datasheet draft, a finding review log, and a command-line quality gate for CI.',
      'Reported findings with evidence, why they matter, a next step and their limitations, with no single quality score; strict JSON and script-free HTML reports.',
      'Kept data private and safe: uploads are parsed in memory and never written to disk, there are no external calls, and the interface runs under a strict Content-Security-Policy. 422 pytest runs, 26 frontend unit tests and a 28-check browser smoke test passed.',
    ],
  },
  {
    id: 'flowcast',
    name: 'FlowCast',
    links: 'github.com/lloydaq/flowcast · lloydaq.github.io/flowcast',
    context: 'Solo project · v1.0.0 · public demo on GitHub Pages',
    stack: 'Python, pandas, NumPy, LightGBM, PyTorch (DCRNN), FastAPI, Pydantic; React 19, TypeScript, Vite, TanStack Query, Leaflet',
    points: [
      'Forecast highway traffic speed 15, 30, 45 and 60 minutes ahead for the 207 Los Angeles sensors of the METR-LA dataset, with four baselines, LightGBM and a DCRNN graph neural network scored on identical rows.',
      'Built 39 point-in-time features per horizon, with a test that overwrites every later reading with random values and requires earlier features to stay bit-identical, so no feature can see the future.',
      'DCRNN reached 2.64 mph MAE at 15 minutes, 24% below the persistence baseline (3.48); a 95% day-block bootstrap shows it beats LightGBM at 15–45 minutes, with no clear difference at 60.',
      'Defined congestion per sensor (below 60% of its own free-flow speed), since free-flow speeds range from 36 to 70 mph.',
      'Built a FastAPI backend serving the forecasts that were actually evaluated, and a React dashboard with a Leaflet map that replays June 2012 against what really happened; 31 API security tests.',
      'Shipped a static demo with no server, rebuilt in the browser and checked against 80 real API answers value for value.',
    ],
  },
  {
    id: 'campussignal',
    name: 'CampusSignal',
    links: 'github.com/lloydaq/CampusSignal-pro',
    context: 'Solo project · most phases complete · runs on demo data, not deployed',
    stack: 'Python, FastAPI, SQLAlchemy 2, Alembic, Pydantic, PostgreSQL; React 19, TypeScript, Vite, Tailwind CSS, TanStack Query',
    points: [
      'Built a multi-college campus platform: official notices, department pages, a moderated student community, an Academic Hub (timetables, attendance, assessments, results) and campus issue reporting.',
      'Enforced college isolation on every request: the college comes from the signed-in member’s session, never the request; another college’s data answers 404; composite foreign keys stop cross-college rows in the database.',
      'Implemented server-side sessions in PostgreSQL behind HttpOnly cookies, CSRF and Origin checks, Argon2id password hashing, one policy module for every permission, and an append-only audit log enforced by a database trigger.',
      'Modelled the issue lifecycle as a pure transition table, so every transition is tested on its own.',
      'Tested with 1,410 pytest runs (including a tenant-isolation suite and a route-inventory check) and 355 Vitest tests; Playwright with axe accessibility checks in CI.',
    ],
  },
  {
    id: 'inkshift',
    name: 'Inkshift (open source)',
    links: 'github.com/lloydaq/inkshift · npmjs.com/package/inkshift',
    context: 'Solo project · v0.1.0 on npm, MIT licence',
    stack: 'TypeScript, View Transitions API, Web Animations; React entry point; Vite library build',
    points: [
      'Extracted this portfolio’s ink-bleed theme switch into a library: the splat grows from the point pressed and a second press reverses it.',
      'Follows the system theme, remembers the choice, avoids a flash on load and switches instantly with reduced motion; about 6 kB gzipped, with no runtime dependencies.',
    ],
  },
  {
    id: 'portfolio',
    name: 'This portfolio',
    links: 'lloyd-portfolio-sand.vercel.app · github.com/lloydaq/lloyd-portfolio',
    context: 'Solo project · deployed on Vercel',
    stack: 'React 19, TypeScript, Vite; Vitest, Playwright, axe',
    points: [
      'Built a static multi-page site with a case study per project, no backend, no analytics and no third-party requests at runtime.',
      'Tested in Chromium, Firefox, WebKit and mobile Chromium, including WCAG 2.2 AA accessibility checks in both themes, with a performance budget enforced at build time.',
    ],
  },
];

export const fullHackathons: Entry[] = [
  {
    title: 'ForgeX 2026 · Scamuraii',
    context: 'Pace Wisdom, a service-based software company · 5–6 December 2026 · Top 10',
    role: '25 teams of two shortlisted the day before the event; built with Om Patkar as team Monolith',
    points: [
      'Built and presented Scamuraii (see Projects): consented practice scam calls for elderly people, with live coaching and a family dashboard.',
      'Met the event’s required technologies: the Hey Koala voice API and AWS Bedrock.',
    ],
  },
  {
    title: 'JalSetu-Lite',
    context: 'Build for Billions Hackathon, NITK · Finalist, offline final round',
    points: [
      'Built backend APIs, with teammates, for order verification, delivery validation and disputes.',
      'Implemented OTP verification and server-side validation logic.',
    ],
  },
  {
    title: 'FocusCut',
    context: 'Tech Fusion 2.0 · Finalist, offline final round',
    points: ['Built the timelines and progress tracking for an app turning YouTube videos into summaries and flashcards.'],
  },
];

export const fullSkills: { name: string; items: string[] }[] = [
  { name: 'Languages', items: ['Python', 'Java', 'C', 'C++', 'TypeScript', 'JavaScript', 'SQL', 'HTML', 'CSS'] },
  {
    name: 'Applied AI',
    items: [
      'Local LLM inference with Ollama',
      'Claude through OpenRouter',
      'Voice agents with tool calls (Hey Koala, Sarvam speech)',
      'Structured JSON output from LLMs, validated before use',
      'Prompting with untrusted input kept as data',
    ],
  },
  {
    name: 'Machine learning and data',
    items: [
      'pandas',
      'NumPy',
      'scikit-learn',
      'LightGBM',
      'PyTorch',
      'Graph neural networks (DCRNN)',
      'Leakage-safe features and cross-validation',
      'Label-quality and leakage screening',
      'Bootstrap model comparison',
    ],
  },
  {
    name: 'Backend',
    items: [
      'FastAPI',
      'Pydantic',
      'REST APIs',
      'PostgreSQL',
      'SQLAlchemy',
      'Alembic',
      'Supabase',
      'Next.js route handlers',
      'Multi-tenant isolation',
      'Server-side sessions',
      'HMAC-signed webhooks',
    ],
  },
  {
    name: 'Frontend',
    items: ['React', 'Next.js', 'Vite', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'TanStack Query', 'Leaflet'],
  },
  {
    name: 'Security',
    items: ['SSRF protection', 'CSRF and Origin checks', 'Argon2id', 'Content-Security-Policy', 'Rate limiting', 'Row-level security'],
  },
  { name: 'Testing and tools', items: ['pytest', 'Vitest', 'Playwright', 'axe', 'Ruff', 'Git', 'GitHub Actions', 'Vercel'] },
];
