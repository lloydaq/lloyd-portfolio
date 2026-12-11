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

export type ProjectId = 'tnd' | 'datasentry' | 'flowcast' | 'campussignal' | 'scamuraii';

/**
 * The five case studies in reading order. The site shows only the owner's approved projects:
 * these five and Inkshift, which has no case study (owner, 2026-12-11; Scamuraii added back
 * the same day). See PRODUCT.md. Kept here (not imported from each project's
 * content file) so a case study can link to the next one without bundling its content.
 * Taglines must match the content files; content.test.ts checks that.
 */
export const projectOrder: readonly { id: ProjectId; name: string; tagline: string; path: string }[] = [
  { id: 'tnd', name: 'Trustworthy News Detector', tagline: 'Checks the claims in a news article against evidence it retrieves', path: caseStudyPath },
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
  asOf: '2026-11-19',
} as const;

// Section anchors on the home page, in page order. `short` is the label in the header.
/** Home sections in page order. `secondary` links step out of the header on tablet widths,
 * where six do not fit beside the theme and motion buttons; the phone menu lists them all. */
export const homeSections: readonly { id: string; label: string; secondary?: true }[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'explore', label: 'Explore', secondary: true },
  { id: 'engineering', label: 'Skills' },
  { id: 'about', label: 'Journey' },
  { id: 'terminal', label: 'Terminal', secondary: true },
  { id: 'contact', label: 'Contact' },
];

/**
 * The skills constellation. Every item has something to point at: a project's content file
 * (checked against its repository), this portfolio's own source, or the owner's résumé
 * (`source: 'resume'`, languages from his coursework). `match` finds the projects whose
 * content mentions the item; it defaults to the item's name.
 */
export interface Skill {
  name: string;
  match?: string;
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
      { name: 'pytest' },
      { name: 'Playwright', portfolio: true },
      { name: 'Vitest', portfolio: true },
      { name: 'axe accessibility checks', match: 'axe', portfolio: true },
      { name: 'GitHub Actions', match: 'CI' },
      { name: 'GitHub Pages' },
      { name: 'npm publishing', match: 'npm' },
    ],
  },
];
