// The approved projects as the home page and the command palette present them
// (owner, 2026-12-11: TND, DataSentry, FlowCast, CampusSignal and Inkshift; Scamuraii added
// back by the owner the same day; nothing else).
// Every figure and claim comes from a project content file, which was checked against its
// repository, or from the repositories' own history (first and latest commit dates, read
// on 2026-12-11). Problem and approach lines restate those files in fewer words.
import * as cs from './campussignal';
import * as ds from './datasentry';
import * as fc from './flowcast';
import * as ink from './inkshift';
import * as sc from './scamuraii';
import type { Summary } from './summary';
import * as tndContent from './tnd';
import {
  campusSignalPath,
  campusSignalRepo,
  caseStudyPath,
  dataSentryPath,
  dataSentryRepo,
  flowCastPath,
  flowCastRepo,
  scamuraiiPath,
  scamuraiiRepo,
  tndRepo,
  type Screenshot,
  type Skill,
  type WorkId,
} from './site';

export interface Project extends Summary {
  id: WorkId;
  /** The full name, where the title is an abbreviation. */
  subtitle?: string;
  /** Short name for tight spaces. */
  short: string;
  tagline: string;
  /** One sentence: what it does, in plain words. */
  pitch: string;
  problem: string;
  approach: string;
  /** Engineering decisions, titled as the case study titles them. */
  decisions: readonly string[];
  /** Technology; the materials index matches on these. */
  tech: readonly string[];
  /** One verified figure that carries the project, with what it measures. */
  proof: { figure: string; label: string };
  shots: readonly Screenshot[];
  demoLabel?: string;
  npm?: string;
}

const { tnd } = tndContent;

export const projects: Project[] = [
  {
    id: 'tnd',
    title: 'TND',
    subtitle: 'Trustworthy News Detector',
    short: 'TND',
    tagline: tnd.tagline,
    pitch: 'Checks each claim in a news article against evidence it retrieves, and says plainly when it cannot tell.',
    problem:
      'A misinformation warning is only useful if it shows its evidence, and it must never treat missing evidence as proof that a claim is false.',
    approach:
      'A local LLM (Ollama) extracts up to five checkable claims, TND searches GNews and GDELT for related coverage, checks each claim against what it actually retrieved, and returns a deterministic 0–100 risk score with everything that failed.',
    decisions: tndContent.decisions.slice(0, 3).map((d) => d.title),
    tech: ['Python', 'FastAPI', 'Pydantic', 'Ollama', 'Trafilatura', 'HTTPX', 'JavaScript'],
    proof: { figure: '159', label: 'pytest tests behind the backend, with a Playwright suite in CI' },
    shots: [tndContent.screenshots[0]!, tndContent.screenshots[1]!],
    summary: tnd.summary,
    features: tndContent.features,
    caseStudy: caseStudyPath,
    repo: tndRepo,
  },
  {
    id: 'datasentry',
    title: ds.dataSentry.name,
    short: 'DataSentry',
    tagline: ds.dataSentry.tagline,
    pitch: 'Finds leakage, label and quality problems in a training dataset, each with its evidence and its limits.',
    problem: 'Leakage, conflicting labels and train/test overlap make a model look better than it is, and they hide inside the training data.',
    approach:
      'Screens a CSV of up to 200,000 rows in one local process and reports every finding by category, with its evidence, why it matters, a next step and its limits: never a single quality score.',
    decisions: ds.decisions.slice(0, 3).map((d) => d.title),
    tech: ['Python', 'FastAPI', 'pandas', 'NumPy', 'scikit-learn', 'JavaScript'],
    proof: { figure: '20 / 180', label: 'holdout rows it caught copied from training, on its churn sample' },
    shots: [ds.screenshots[0]!, ds.screenshots[2] ?? ds.screenshots[1]!],
    summary: ds.dataSentry.summary,
    features: ds.features,
    caseStudy: dataSentryPath,
    repo: dataSentryRepo,
  },
  {
    id: 'flowcast',
    title: fc.flowCast.name,
    short: 'FlowCast',
    tagline: fc.flowCast.tagline,
    pitch: 'Forecasts Los Angeles highway traffic up to an hour ahead and checks every forecast against what happened.',
    problem: 'A traffic forecast means little until it beats simple baselines on exactly the same rows, at every horizon.',
    approach:
      'Four baselines, LightGBM and a DCRNN graph neural network forecast 15 to 60 minutes ahead for 207 METR-LA sensors on identical rows; a React dashboard replays June 2012 and draws each forecast against what happened next.',
    decisions: fc.decisions.slice(0, 3).map((d) => d.title),
    tech: ['Python', 'pandas', 'LightGBM', 'PyTorch', 'FastAPI', 'React', 'TypeScript', 'Leaflet'],
    proof: { figure: '2.64 mph', label: 'mean error 15 minutes ahead (DCRNN), 24% below persistence' },
    shots: [fc.screenshots[0]!, fc.screenshots[1]!],
    summary: fc.flowCast.summary,
    features: fc.features,
    caseStudy: flowCastPath,
    repo: flowCastRepo,
    demo: fc.flowCast.demo,
  },
  {
    id: 'campussignal',
    title: cs.campusSignal.name,
    short: 'CampusSignal',
    tagline: cs.campusSignal.tagline,
    pitch: 'Notices, campus issues, a moderated community and academic records for many colleges, none of which can see another’s data.',
    problem: 'Many colleges share one platform, and none of them may ever see another college’s notices, people or records.',
    approach:
      'One shared PostgreSQL schema keyed by college. The college comes from the signed-in member’s session, never from the request, and a tenant-isolation test suite checks every route.',
    decisions: cs.decisions.slice(0, 3).map((d) => d.title),
    tech: ['Python', 'FastAPI', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'React', 'TypeScript', 'Tailwind CSS'],
    proof: { figure: 'Isolated', label: 'every request scoped to one college by the server, with tests' },
    shots: [cs.screenshots[0]!, cs.screenshots[1]!],
    summary: cs.campusSignal.summary,
    features: cs.features,
    caseStudy: campusSignalPath,
    repo: campusSignalRepo,
  },
  {
    id: 'scamuraii',
    title: sc.scamuraii.name,
    short: 'Scamuraii',
    tagline: sc.scamuraii.tagline,
    pitch: 'Consented practice scam calls for elderly parents, in Kannada, Hindi and English, that stop at the first slip and coach.',
    problem:
      'Scam calls pressure elderly people in their own language, and the first real call is the worst moment to learn the warning signs.',
    approach:
      'A family member sends a practice call to a parent’s phone; an AI caller plays a scam script, records each risky reply as a slip, switches to coaching at the first major slip, and the family sees the slips, the hang-up time and tips.',
    decisions: sc.decisions.slice(0, 3).map((d) => d.title),
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Claude (OpenRouter)', 'Hey Koala'],
    proof: { figure: 'Top 10', label: 'at the ForgeX 2026 hackathon, of 25 shortlisted teams of two' },
    shots: [sc.screenshots[0]!, sc.screenshots[1]!],
    summary: sc.scamuraii.summary,
    features: sc.features,
    caseStudy: scamuraiiPath,
    repo: scamuraiiRepo,
    demo: sc.scamuraii.site,
    demoLabel: 'Live site',
  },
  {
    id: 'inkshift',
    title: ink.inkshift.name,
    short: 'Inkshift',
    tagline: ink.inkshift.tagline,
    pitch:
      'The ink that switches this page between night and day, published as a library: it bleeds from the exact point you press, and a second press pulls it back.',
    problem: 'Theme switches usually cut or cross-fade. This site wanted the other theme to bleed in from the point you press.',
    approach:
      'A framework-independent TypeScript core on the View Transitions API with a React entry point and no runtime dependencies. It follows the system theme, keeps the choice, avoids a flash on load and switches at once with reduced motion.',
    decisions: ['No runtime dependencies', 'Instant with reduced motion', 'No flash of the wrong theme'],
    tech: ['TypeScript', 'View Transitions API', 'React', 'Vite'],
    proof: { figure: '≈6 kB', label: 'gzipped for the whole core, with no runtime dependencies' },
    shots: [ink.screenshot],
    summary: ink.inkshift.summary,
    features: ink.features,
    caseStudy: '/#inkshift',
    repo: ink.inkshiftRepo,
    npm: ink.inkshiftNpm,
  },
];

export const projectById = (id: string) => projects.find((p) => p.id === id);

/** The works that use a skill: those whose own content mentions it (none, for résumé-only ones). */
export function usedIn(skill: Skill): Project[] {
  if (skill.source === 'resume') return [];
  const pattern = new RegExp(skill.match ?? skill.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return projects.filter((p) =>
    pattern.test([p.summary, p.approach, ...p.tech, ...p.features.map(([, v]) => v), ...p.decisions].join(' ')),
  );
}
