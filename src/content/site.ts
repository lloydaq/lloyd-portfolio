// Personal details confirmed by the owner. Nothing here is inferred.
export const profile = {
  name: "Lloyd Dsouza",
  role: 'AI/ML engineering student',
  email: 'lloyd25dsouza@gmail.com',
  github: 'https://github.com/lloydaq',
  linkedin: 'https://www.linkedin.com/in/lloyddso',
  /** What he is looking for (owner, 2026-11-19). No start date by choice. */
  lookingFor: 'Open to ML and software engineering internships',
  workWhere: 'Remote, or on-site in Bengaluru or Mangaluru',
} as const;

export const tndRepo = 'https://github.com/lloydaq/TND-The-News-Detector';
export const dataSentryRepo = 'https://github.com/lloydaq/DataSentry';
export const flowCastRepo = 'https://github.com/lloydaq/flowcast';
export const campusSignalRepo = 'https://github.com/lloydaq/CampusSignal-pro';
export const scamuraiiRepo = 'https://github.com/lloydaq/Scamuraii';

export const caseStudyPath = '/work/tnd/';
export const dataSentryPath = '/work/datasentry/';
export const flowCastPath = '/work/flowcast/';
export const campusSignalPath = '/work/campussignal/';
export const scamuraiiPath = '/work/scamuraii/';

export const RESUME_PAGE = '/resume/';
export const RESUME_FULL_PAGE = '/resume/full/';
export const RESUME_PDF = '/lloyd-dsouza-resume.pdf';
export const RESUME_FULL_PDF = '/lloyd-dsouza-resume-detailed.pdf';

export type ProjectId = 'tnd' | 'datasentry' | 'flowcast' | 'campussignal' | 'scamuraii';

/**
 * The five case studies in reading order. The site shows only the owner's approved projects:
 * these five and Inkshift, which has no case study (owner, 2026-12-11; Scamuraii added back
 * the same day). See PRODUCT.md. Kept here (not imported from each project's
 * content file) so a case study can link to the next one without bundling its content.
 * Taglines must match the content files; content.test.ts checks that. `title` is what a work's
 * own page is headed with, where that is not its full name.
 */
export const projectOrder: readonly { id: ProjectId; name: string; title?: string; tagline: string; path: string }[] = [
  { id: 'tnd', name: 'Trustworthy News Detector', title: 'TND', tagline: 'Checks the claims in a news article against evidence it retrieves', path: caseStudyPath },
  { id: 'datasentry', name: 'DataSentry', tagline: 'Dataset diagnostics for machine learning', path: dataSentryPath },
  { id: 'flowcast', name: 'FlowCast', tagline: 'Traffic speed forecasting for Los Angeles highways', path: flowCastPath },
  { id: 'campussignal', name: 'CampusSignal', tagline: 'One platform for many colleges', path: campusSignalPath },
  { id: 'scamuraii', name: 'Scamuraii', tagline: 'Fire drills for scam calls', path: scamuraiiPath },
];

/** The project after `id`, wrapping from the last back to the first. */
export function nextProject(id: ProjectId) {
  const i = projectOrder.findIndex((p) => p.id === id);
  return projectOrder[(i + 1) % projectOrder.length]!;
}

export type WorkId = ProjectId | 'inkshift';

/**
 * What a wall label states about each work, shared by the home page and the case studies.
 * `first` and `latest` are commit dates read from each repository on 2026-12-11. `caveat` is
 * the sentence that must appear wherever the work does (PRODUCT.md).
 */
export const catalogue: Record<WorkId, { no: string; first: string; latest: string; status: string; caveat: string; medium: string }> = {
  tnd: {
    no: '01', first: '2026-10-11', latest: '2026-10-23',
    status: 'Runs locally', caveat: 'Not deployed, so there is no live demo.', medium: 'Python, FastAPI, Ollama',
  },
  datasentry: {
    no: '02', first: '2026-10-20', latest: '2026-11-15',
    status: 'Runs locally', caveat: 'Not deployed, so there is no live demo.', medium: 'Python, pandas, scikit-learn',
  },
  flowcast: {
    no: '03', first: '2026-11-08', latest: '2026-11-19',
    status: 'Public demo', caveat: 'A replay of June 2012 on GitHub Pages, not live traffic.', medium: 'PyTorch, LightGBM, React',
  },
  campussignal: {
    no: '04', first: '2026-10-20', latest: '2026-11-14',
    status: 'Demo data only', caveat: 'Runs locally with fictional demo colleges. Not deployed, so there is no live demo.', medium: 'FastAPI, PostgreSQL, React',
  },
  scamuraii: {
    no: '05', first: '2026-11-25', latest: '2026-12-11',
    status: 'Live, with ready-made calls',
    caveat: 'The ForgeX AI key expired on 6 December 2026: the site plays ready-made English calls, and live voice calls are offline. Built with Om Patkar.',
    medium: 'Next.js, Supabase, Claude',
  },
  inkshift: {
    no: '06', first: '2026-11-11', latest: '2026-11-13',
    status: 'v0.1.0 on npm', caveat: 'MIT licence. It runs this site’s own theme switch.', medium: 'TypeScript, View Transitions API',
  },
};

/** "2026-10-11" → "11 Oct 2026". */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m! - 1];
  return `${d} ${month} ${y}`;
}

/**
 * A real screenshot of a project, captured in both of its own themes from the
 * same data and viewport (scripts/project-shots.mjs). The portfolio shows the
 * one that matches its current theme.
 */
export interface Screenshot {
  light: string;
  dark: string;
  width: number;
  height: number;
  /** Describes the interface; true of both themes. */
  alt: string;
  caption: string;
}

/**
 * Whether he is open to work. Set by hand, not live: `asOf` is the date the owner last
 * confirmed it, and the site shows that date next to the status.
 */
export const availability = {
  open: true,
  label: 'Open to internships',
  detail: profile.lookingFor,
  where: profile.workWhere,
  asOf: '2026-12-22',
} as const;

/** The hero's one line of proof (owner, 2026-12-27). The Scamuraii study states the same result. */
export const heroProof = 'Top 10 of 25 shortlisted teams, ForgeX 2026';

/** A picture in public/figures, made by scripts/make-figures.mjs. Pictures only: nothing on the site rests on them. */
export interface Figure {
  name: string;
  /** Empty where the picture says nothing that the words do not. */
  alt: string;
  widths: readonly number[];
  width: number;
  height: number;
  sizes: string;
}

/** The pictures the owner chose (2026-12-27): the samurai leads, with a fire in his eyes, and the rest have a section each. */
export const figures = {
  /**
   * One size for every screen: the page picks the preload before it knows its own width, and a size
   * that depends on it is fetched twice. The largest copy is 23 KB. index.html preloads the same.
   */
  samurai: {
    name: 'samurai',
    alt: 'A samurai in black armour, sword drawn, on red.',
    widths: [1440, 2000],
    width: 1200,
    height: 1200,
    sizes: '1120px',
  },
  hood: { name: 'hood', alt: '', widths: [640, 1050], width: 1050, height: 1500, sizes: '(min-width: 64rem) 54vw, 100vw' },
  dusk: { name: 'dusk', alt: '', widths: [480, 736], width: 736, height: 1308, sizes: '(min-width: 64rem) 42vw, 100vw' },
  fire: { name: 'fire', alt: '', widths: [1200], width: 1200, height: 611, sizes: '100vw' },
  dragon: { name: 'dragon', alt: '', widths: [420, 620], width: 620, height: 1870, sizes: '(min-width: 64rem) 28vw, 74vw' },
  crack: { name: 'crack', alt: '', widths: [640, 1200], width: 1200, height: 2400, sizes: '(min-width: 64rem) 48vw, 100vw' },
  robot: { name: 'robot', alt: '', widths: [640, 960, 1440], width: 1200, height: 1200, sizes: '(min-width: 64rem) 50vw, 100vw' },
} as const satisfies Record<string, Figure>;

/** Home sections in page order. The ids predate this design, so old links still land. */
export const homeSections: readonly { id: string; label: string; key: string }[] = [
  { id: 'projects', label: 'Works', key: 'p' },
  { id: 'evidence', label: 'Evidence', key: 'e' },
  { id: 'practice', label: 'Practice', key: 'w' },
  { id: 'about', label: 'Chronology', key: 'j' },
  { id: 'engineering', label: 'Materials', key: 's' },
  { id: 'contact', label: 'Contact', key: 'c' },
];

/**
 * The materials index. Every item has something to point at: a project's content file
 * (checked against its repository), this portfolio's own source, or the owner's résumé
 * (`source: 'resume'`, languages from his coursework). `match` finds the projects whose
 * content mentions the item; it defaults to the item's name.
 */
export interface Skill {
  name: string;
  match?: string;
  /** The works that use it, listed by hand: tools show in a work's test tables, not its summary. */
  works?: readonly WorkId[];
  /** This portfolio's own code uses it (package.json, src/). */
  portfolio?: boolean;
  source?: 'resume';
}

export const skills: { name: string; items: Skill[] }[] = [
  {
    name: 'Languages',
    items: [
      { name: 'Python' },
      { name: 'TypeScript', portfolio: true },
      { name: 'JavaScript' },
      { name: 'SQL', match: 'PostgreSQL' },
      { name: 'HTML and CSS', match: 'HTML', portfolio: true },
      { name: 'Java', source: 'resume' },
      { name: 'C and C++', source: 'resume' },
    ],
  },
  {
    name: 'AI and ML',
    items: [
      { name: 'Local LLMs (Ollama)', match: 'Ollama' },
      { name: 'LLM output validated before use', match: 'Pydantic.*Ollama|Ollama.*Pydantic' },
      { name: 'LightGBM' },
      { name: 'PyTorch' },
      { name: 'Graph neural networks (DCRNN)', match: 'DCRNN' },
      { name: 'Label review (Cleanlab)', match: 'Cleanlab' },
      { name: 'Voice agents (Hey Koala)', match: 'Hey Koala' },
      { name: 'Claude via OpenRouter', match: 'OpenRouter' },
    ],
  },
  {
    name: 'Data science',
    items: [
      { name: 'pandas' },
      { name: 'NumPy' },
      { name: 'scikit-learn' },
      { name: 'Leakage screening', match: 'leakage' },
      { name: 'Baselines on identical rows', match: 'baselines' },
      { name: 'Time-series forecasting', match: 'forecast' },
    ],
  },
  {
    name: 'Backend',
    items: [
      { name: 'FastAPI' },
      { name: 'Pydantic' },
      { name: 'PostgreSQL' },
      { name: 'SQLAlchemy' },
      { name: 'Alembic' },
      { name: 'HTTPX' },
      { name: 'Trafilatura' },
      { name: 'Multi-tenant isolation', match: 'tenant' },
      { name: 'Supabase' },
    ],
  },
  {
    name: 'Frontend',
    items: [
      { name: 'React', portfolio: true },
      { name: 'Vite', portfolio: true },
      { name: 'TanStack Query' },
      { name: 'Next.js', match: 'Next\\.js' },
      { name: 'Tailwind CSS' },
      { name: 'Leaflet' },
      { name: 'View Transitions API', match: 'View Transitions', portfolio: true },
    ],
  },
  {
    name: 'Tools',
    items: [
      { name: 'pytest', works: ['tnd', 'datasentry', 'flowcast', 'campussignal'] },
      { name: 'Playwright', works: ['tnd', 'flowcast', 'campussignal'], portfolio: true },
      { name: 'Vitest', works: ['flowcast', 'campussignal'], portfolio: true },
      { name: 'axe accessibility checks', works: ['campussignal'], portfolio: true },
      { name: 'GitHub Actions', works: ['tnd'] },
      { name: 'GitHub Pages' },
      { name: 'npm publishing', match: 'npm' },
    ],
  },
];
