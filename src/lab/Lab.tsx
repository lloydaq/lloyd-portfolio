// The home page's interactive sections, loaded on demand (components/labReady.ts):
// the project explorer, the skills constellation, the journey timeline and the terminal.
// Everything they show comes from the content files; nothing here adds a claim.
import { Fragment, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ArrowRight, ArrowUpRight, Close } from '../components/Icons';
import { INK_SPLASH_EVENT } from '../components/inkTrail';
import { TERMINAL_OPEN_EVENT, takeTerminalFocus } from '../components/labReady';
import { prefersReducedMotion, setSiteMotionReduced, siteMotionReduced } from '../components/motionPref';
import { Sigil } from '../components/Sigil';
import { switchTheme } from '../components/themeSwitch';
import { useCopy } from '../components/useCopy';
import { certifications, education, leadership, RESUME_PAGE, RESUME_PDF } from '../content/resume';
import { projectById, projects, shortDate, type Project } from '../content/showcase';
import { availability, profile, skills, type Skill } from '../content/site';
import './lab.css';

const PORTFOLIO_REPO = 'https://github.com/lloydaq/lloyd-portfolio';

/** Runs a DOM update as a view transition where the browser has them and motion is welcome. */
function transition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (!doc.startViewTransition || prefersReducedMotion() || document.documentElement.classList.contains('ink-transition')) {
    update();
    return;
  }
  const root = document.documentElement;
  root.classList.add('lab-transition');
  doc
    .startViewTransition(() => flushSync(update))
    .finished.finally(() => root.classList.remove('lab-transition'));
}

/* ====================================================================== */
/* Explorer                                                               */
/* ====================================================================== */

const CATEGORIES = [...new Set(projects.map((p) => p.category))];
const KINDS = [...new Set(projects.map((p) => p.kind))];
/** Technologies used by more than one project come first; the rest follow alphabetically. */
const TECH = (() => {
  const count = new Map<string, number>();
  projects.forEach((p) => p.tech.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
})();

function haystack(p: Project) {
  return [p.title, p.subtitle, p.short, p.tagline, p.pitch, p.problem, p.approach, p.category, p.kind, ...p.tech, ...p.decisions]
    .join(' ')
    .toLowerCase();
}

function Chip({ on, onClick, children, hue }: { on: boolean; onClick: () => void; children: ReactNode; hue?: string }) {
  return (
    <button type="button" className="xp-chip" aria-pressed={on} onClick={onClick} data-hue={hue}>
      {children}
    </button>
  );
}

export function Explorer() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const [tech, setTech] = useState<string | null>(null);
  const [featured, setFeatured] = useState(false);
  const [allTech, setAllTech] = useState(false);
  const searchId = useId();

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return projects.filter(
      (p) =>
        (!category || p.category === category) &&
        (!kind || p.kind === kind) &&
        (!tech || p.tech.includes(tech)) &&
        (!featured || p.featured) &&
        words.every((w) => haystack(p).includes(w)),
    );
  }, [query, category, kind, tech, featured]);

  const toggle = <T,>(set: (v: T | null) => void, current: T | null, value: T) => () =>
    transition(() => set(current === value ? null : value));
  const active = Boolean(query || category || kind || tech || featured);
  const reset = () =>
    transition(() => {
      setQuery('');
      setCategory(null);
      setKind(null);
      setTech(null);
      setFeatured(false);
    });
  const techShown = allTech ? TECH : TECH.slice(0, 8);

  return (
    <div className="xp">
      <div className="xp__controls">
        <div className="xp__search">
          <label htmlFor={searchId} className="xp__label">
            Search
          </label>
          <input
            id={searchId}
            className="xp__input"
            type="search"
            placeholder="Try “forecast”, “FastAPI” or “leakage”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <fieldset className="xp__group">
          <legend className="xp__label">Category</legend>
          {CATEGORIES.map((c) => (
            <Chip key={c} on={category === c} onClick={toggle(setCategory, category, c)}>
              {c}
            </Chip>
          ))}
        </fieldset>
        <fieldset className="xp__group">
          <legend className="xp__label">Kind</legend>
          {KINDS.map((k) => (
            <Chip key={k} on={kind === k} onClick={toggle(setKind, kind, k)}>
              {k}
            </Chip>
          ))}
          <Chip on={featured} onClick={() => transition(() => setFeatured(!featured))}>
            Featured only
          </Chip>
        </fieldset>
        <fieldset className="xp__group">
          <legend className="xp__label">Technology</legend>
          {techShown.map((t) => (
            <Chip key={t} on={tech === t} onClick={toggle(setTech, tech, t)}>
              {t}
            </Chip>
          ))}
          <button type="button" className="xp__more" onClick={() => setAllTech(!allTech)} aria-expanded={allTech}>
            {allTech ? 'Fewer' : `All ${TECH.length}`}
          </button>
        </fieldset>
      </div>

      <div className="xp__bar">
        <p className="xp__count" role="status">
          {results.length === projects.length && !active
            ? `All ${projects.length} projects`
            : `${results.length} of ${projects.length} project${projects.length === 1 ? '' : 's'}`}
        </p>
        {active && (
          <button type="button" className="xp__reset" onClick={reset}>
            <Close /> Clear filters
          </button>
        )}
      </div>

      {results.length ? (
        <ul className="xp__results">
          {results.map((p) => (
            <li key={p.id} className="xp-card" data-hue={p.hue} style={{ viewTransitionName: `xp-${p.id}` } as CSSProperties}>
              <div className="xp-card__top">
                <Sigil id={p.id} className="xp-card__sigil" />
                <span className="xp-card__meta">
                  {p.category} · {p.kind}
                  {p.featured && <span className="xp-card__star"> · Featured</span>}
                </span>
              </div>
              <h3 className="xp-card__title">
                <a href={`#${p.id}`}>{p.title}</a>
              </h3>
              <p className="xp-card__tagline">{p.tagline}</p>
              <ul className="chips chips--small" aria-label="Technology">
                {p.tech.map((t) => (
                  <li key={t} data-match={t === tech || undefined}>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="xp-card__links">
                {p.caseStudy.startsWith('/work/') && (
                  <a href={p.caseStudy}>
                    Case study <ArrowRight />
                  </a>
                )}
                <a href={p.repo} rel="noopener">
                  Code <ArrowUpRight />
                </a>
                {p.demo && (
                  <a href={p.demo} rel="noopener">
                    Demo <ArrowUpRight />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="xp__empty">
          <p>No project matches all of that.</p>
          <button type="button" className="button" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

/* ====================================================================== */
/* Skills constellation                                                   */
/* ====================================================================== */

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Which projects' content mentions a skill. */
function usedIn(skill: Skill): Project[] {
  const re = new RegExp(skill.match ?? escape(skill.name), 'i');
  return projects.filter((p) =>
    re.test([p.summary, p.approach, p.tech.join(' '), ...p.features.map(([, v]) => v), ...p.decisions].join(' ')),
  );
}

/** Points on an ellipse in a 1000 × 620 box, starting at the top, for n nodes. */
function orbit(n: number, rx = 340, ry = 220) {
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: 500 + rx * Math.cos(a), y: 310 + ry * Math.sin(a) };
  });
}

export function Constellation() {
  const [field, setField] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const group = skills[field]!;
  const points = orbit(group.items.length);
  const skill = group.items.find((s) => s.name === picked) ?? null;
  const users = skill ? usedIn(skill) : [];
  // Every other field's skills, as faint stars on an outer ring.
  const stars = useMemo(() => orbit(skills.reduce((n, g) => n + g.items.length, 0), 470, 292), []);

  return (
    <div className="cn">
      <div className="cn__fields" role="group" aria-label="Fields">
        {skills.map((g, i) => (
          <button
            key={g.name}
            type="button"
            className="cn__field"
            aria-pressed={i === field}
            onClick={() => {
              setField(i);
              setPicked(null);
            }}
          >
            <span className="cn__field-n" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            {g.name}
            <span className="cn__field-count">{g.items.length}</span>
          </button>
        ))}
      </div>

      <div className="cn__body">
        <div className="cn__sky" key={field}>
          <svg className="cn__lines" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            {stars.map((s, i) => (
              <circle key={i} className="cn__star" cx={s.x} cy={s.y} r={1.6} style={{ '--i': i } as CSSProperties} />
            ))}
            <ellipse className="cn__ring" cx="500" cy="310" rx="340" ry="220" />
            {points.map((p, i) => (
              <line
                key={i}
                className="cn__line"
                data-on={group.items[i]!.name === picked || undefined}
                x1="500"
                y1="310"
                x2={p.x}
                y2={p.y}
                style={{ '--i': i } as CSSProperties}
              />
            ))}
          </svg>
          <p className="cn__core" aria-hidden="true">
            {group.name}
          </p>
          <ul className="cn__nodes" aria-label={`${group.name} skills`}>
            {group.items.map((s, i) => {
              const p = points[i]!;
              const hues = usedIn(s).map((u) => u.hue);
              return (
                <li
                  key={s.name}
                  className="cn__node"
                  style={{ '--x': `${p.x / 10}%`, '--y': `${(p.y / 620) * 100}%`, '--i': i } as CSSProperties}
                >
                  <button type="button" aria-pressed={picked === s.name} onClick={() => setPicked(picked === s.name ? null : s.name)}>
                    <span className="cn__dots" aria-hidden="true">
                      {hues.map((h) => (
                        <i key={h} data-hue={h} />
                      ))}
                      {s.portfolio && <i data-hue="accent" />}
                    </span>
                    {s.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="cn__detail" aria-live="polite">
          {skill ? (
            <>
              <p className="cn__detail-field">{group.name}</p>
              <h4 className="cn__detail-name">{skill.name}</h4>
              {users.length > 0 && (
                <>
                  <p className="cn__detail-label">Used in</p>
                  <ul className="cn__users">
                    {users.map((u) => (
                      <li key={u.id} data-hue={u.hue}>
                        <a href={`#${u.id}`}>
                          <Sigil id={u.id} className="cn__user-sigil" />
                          {u.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {skill.portfolio && (
                <p className="cn__detail-note">
                  Also in <a href={PORTFOLIO_REPO}>this portfolio’s own code</a>.
                </p>
              )}
              {skill.source === 'resume' && (
                <p className="cn__detail-note">
                  Listed on <a href={RESUME_PAGE}>the résumé</a>; no project on this site uses it.
                </p>
              )}
            </>
          ) : (
            <p className="cn__detail-hint">
              {group.items.length} skills in {group.name.toLowerCase()}. Pick one to see where it is used. Coloured dots are the
              projects that use it.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ====================================================================== */
/* Journey timeline                                                       */
/* ====================================================================== */

interface Milestone {
  when: string;
  kind: string;
  title: string;
  detail: string;
  hue?: string;
  href?: string;
  id?: Project['id'];
}

function milestones(): Milestone[] {
  const [be, pu, sslc] = education;
  const nptel = certifications[0]!;
  const aivibex = leadership[0]!;
  const p = (id: Project['id']) => projectById(id)!;
  const built = (id: Project['id'], extra: string): Milestone => {
    const proj = p(id);
    return {
      when: `${shortDate(proj.built.first)} → ${shortDate(proj.built.latest)}`,
      kind: proj.category,
      title: proj.subtitle ? `${proj.title} · ${proj.subtitle}` : proj.title,
      detail: extra,
      hue: proj.hue,
      href: `#${id}`,
      id,
    };
  };
  return [
    { when: 'School', kind: 'Education', title: sslc!.title, detail: `${sslc!.school} · ${sslc!.detail}` },
    { when: 'Pre-university', kind: 'Education', title: pu!.title, detail: `${pu!.school} · ${pu!.detail}` },
    { when: 'Now → 2028', kind: 'Education', title: 'BE in AI & ML', detail: `${be!.school} · ${be!.detail}` },
    {
      when: 'At MITE',
      kind: 'Organiser',
      title: aivibex.title,
      detail: `${aivibex.role}. ${aivibex.points[0]}`,
    },
    {
      when: nptel.when.split(',')[0]!,
      kind: 'Certificate',
      title: nptel.name,
      detail: `${nptel.issuer} · ${nptel.detail}`,
    },
    built('tnd', 'First commit to latest. v1.0.0 released on 19 October 2026, with 159 backend tests.'),
    built('datasentry', 'First commit to latest. Version 0.1.0, all twelve planned phases complete.'),
    built('campussignal', 'First commit to latest. Runs on demo data; not deployed.'),
    built('flowcast', 'First commit to latest. v1.0.0, with a public demo on GitHub Pages.'),
    built('inkshift', 'First commit to latest. v0.1.0 published on npm under MIT.'),
    built(
      'scamuraii',
      'First commit to latest. Top 10 at the ForgeX 2026 hackathon (5–6 December), in a team of two; live with ready-made calls since the event’s AI key expired.',
    ),
  ];
}

export function Timeline() {
  const items = useMemo(milestones, []);
  return (
    <ol className="tl" aria-label="Journey, oldest first">
      {items.map((m, i) => (
        <li key={m.title} className="tl__item" data-hue={m.hue} style={{ '--i': i } as CSSProperties}>
          <span className="tl__dot" aria-hidden="true">
            {m.id && <Sigil id={m.id} className="tl__sigil" />}
          </span>
          <div className="tl__card">
            <p className="tl__when">{m.when}</p>
            <p className="tl__kind">{m.kind}</p>
            <h3 className="tl__title">{m.href ? <a href={m.href}>{m.title}</a> : m.title}</h3>
            <p className="tl__detail">{m.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ====================================================================== */
/* Terminal                                                               */
/* ====================================================================== */

type Line = { id: number; kind: 'in' | 'out' | 'err' | 'sys'; body: ReactNode };

const PROMPT = 'guest@lloyd ~ %';

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} rel={href.startsWith('http') ? 'noopener' : undefined}>
    {children}
  </a>
);

const HELP: [string, string][] = [
  ['help', 'List the commands'],
  ['about', 'Who Lloyd is, in short'],
  ['projects', 'The six projects'],
  ['open <name>', 'One project in detail, e.g. open flowcast'],
  ['skills', 'Skills, by field'],
  ['contact', 'Email, GitHub and LinkedIn'],
  ['email', 'Copy the email address'],
  ['github', 'Open GitHub in a new tab'],
  ['linkedin', 'Open LinkedIn in a new tab'],
  ['resume', 'The résumé, as a page or a PDF'],
  ['theme', 'Switch between night and day'],
  ['motion', 'Reduce motion, or allow it again'],
  ['history', 'Commands you have typed'],
  ['clear', 'Clear the screen'],
];
const COMMANDS = ['help', 'about', 'projects', 'open', 'skills', 'contact', 'email', 'github', 'linkedin', 'resume', 'theme', 'motion', 'history', 'clear', 'ls', 'cat', 'date', 'echo', 'whoami'];

function findProject(name: string): Project | undefined {
  const n = name.toLowerCase().replace(/[^a-z]/g, '');
  return projects.find((p) => p.id === n || p.short.toLowerCase().replace(/[^a-z]/g, '') === n || p.title.toLowerCase().replace(/[^a-z]/g, '') === n);
}

function ProjectCard({ p }: { p: Project }) {
  return (
    <div className="term__project" data-hue={p.hue}>
      <p className="term__h">
        <Sigil id={p.id} className="term__sigil" /> {p.title}
        {p.subtitle ? ` · ${p.subtitle}` : ''} <span className="term__dim">({p.status})</span>
      </p>
      <p>{p.tagline}.</p>
      <p>
        <span className="term__key">problem</span> 
        {p.problem}
      </p>
      <p>
        <span className="term__key">approach</span> {p.approach}
      </p>
      <p>
        <span className="term__key">stack</span> {p.tech.join(', ')}
      </p>
      <p>
        <span className="term__key">proof</span> {p.proof.figure}: {p.proof.label}
      </p>
      <p className="term__links">
        {p.caseStudy.startsWith('/work/') && <A href={p.caseStudy}>case study</A>}
        <A href={p.repo}>code</A>
        {p.demo && <A href={p.demo}>live demo</A>}
        {p.npm && <A href={p.npm}>npm</A>}
      </p>
    </div>
  );
}

export function Terminal() {
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const next = useRef(0);
  const [, copy] = useCopy();
  const inputId = useId();

  const print = (kind: Line['kind'], body: ReactNode) => setLines((l) => [...l, { id: next.current++, kind, body }]);

  useEffect(() => {
    print(
      'sys',
      <>
        Lloyd Dsouza’s portfolio, as a shell. Type <b>help</b> and press Enter.
      </>,
    );
    const focus = () => input.current?.focus({ preventScroll: true });
    if (takeTerminalFocus()) focus();
    window.addEventListener(TERMINAL_OPEN_EVENT, focus);
    return () => window.removeEventListener(TERMINAL_OPEN_EVENT, focus);
  }, []);

  useEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  function run(raw: string) {
    const text = raw.trim();
    print('in', text);
    if (!text) return;
    setPast((h) => [...h, text]);
    const [cmd = '', ...args] = text.split(/\s+/);
    const arg = args.join(' ');
    const out = (body: ReactNode) => print('out', body);

    switch (cmd.toLowerCase()) {
      case 'help':
        out(
          <dl className="term__help">
            {HELP.map(([c, d]) => (
              <Fragment key={c}>
                <dt>{c}</dt>
                <dd>{d}</dd>
              </Fragment>
            ))}
          </dl>,
        );
        return;
      case 'about':
      case 'whoami':
        if (cmd === 'whoami') {
          out('guest. Lloyd is the one in the hero; type about for him.');
          return;
        }
        out(
          <>
            <p className="term__h">{profile.name}</p>
            <p>
              {profile.role} at MITE, Karkala. Builds applied AI, ML tooling and backends that say plainly what they found, and
              what they could not check.
            </p>
            <p>
              {availability.detail}. {availability.where}.
            </p>
          </>,
        );
        return;
      case 'projects':
      case 'ls':
        if (cmd === 'ls' && arg) {
          out(`ls: ${arg}: not a directory here. Try ls.`);
          return;
        }
        out(
          <>
            <ul className="term__list">
              {projects.map((p) => (
                <li key={p.id} data-hue={p.hue}>
                  <button type="button" className="term__run" onClick={() => run(`open ${p.id}`)}>
                    {p.id}
                  </button>
                  <span className="term__dim"> · </span>
                  {p.tagline}
                </li>
              ))}
            </ul>
            <p className="term__dim">
              {cmd === 'ls' ? 'Also: about.md, skills.txt, contact.txt, resume.pdf (try cat).' : 'Type open <name> for one.'}
            </p>
          </>,
        );
        return;
      case 'open':
      case 'cd':
      case 'project': {
        const p = arg ? findProject(arg) : undefined;
        if (!p) {
          print('err', arg ? `No project called “${arg}”. Type projects for the list.` : 'Open which one? e.g. open tnd');
          return;
        }
        out(<ProjectCard p={p} />);
        return;
      }
      case 'cat': {
        const file = arg.toLowerCase();
        if (file === 'about.md') return run('about');
        if (file === 'skills.txt') return run('skills');
        if (file === 'contact.txt') return run('contact');
        if (file === 'resume.pdf') return run('resume');
        const p = findProject(file.replace(/\.md$/, ''));
        if (p) {
          out(<ProjectCard p={p} />);
          return;
        }
        print('err', `cat: ${arg || '(nothing)'}: no such file. Try ls.`);
        return;
      }
      case 'skills':
        out(
          <dl className="term__help">
            {skills.map((g) => (
              <Fragment key={g.name}>
                <dt>{g.name}</dt>
                <dd>{g.items.map((s) => s.name).join(', ')}</dd>
              </Fragment>
            ))}
          </dl>,
        );
        return;
      case 'contact':
        out(
          <dl className="term__help">
            <dt>email</dt>
            <dd>
              <A href={`mailto:${profile.email}`}>{profile.email}</A> <span className="term__dim">(type email to copy it)</span>
            </dd>
            <dt>github</dt>
            <dd>
              <A href={profile.github}>github.com/lloydaq</A>
            </dd>
            <dt>linkedin</dt>
            <dd>
              <A href={profile.linkedin}>linkedin.com/in/lloyddso</A>
            </dd>
          </dl>,
        );
        return;
      case 'email':
        copy(profile.email).then(
          () => out(`Copied ${profile.email} to the clipboard.`),
          () => print('err', `Could not copy. The address is ${profile.email}.`),
        );
        return;
      case 'github':
      case 'linkedin': {
        const url = cmd === 'github' ? profile.github : profile.linkedin;
        // With noopener the browser returns no handle, so this cannot tell whether a blocker stopped it.
        window.open(url, '_blank', 'noopener');
        out(
          <>
            Opening <A href={url}>{url.replace('https://', '').replace('www.', '')}</A> in a new tab.
          </>,
        );
        return;
      }
      case 'resume':
        out(
          <p className="term__links">
            <A href={RESUME_PAGE}>read it here</A>
            <a href={RESUME_PDF} download="Lloyd-Dsouza-Resume.pdf">
              download the PDF
            </a>
          </p>,
        );
        return;
      case 'theme': {
        const toggle = document.querySelector<HTMLElement>('.theme-toggle');
        if (toggle) switchTheme(toggle);
        out(`Switching to ${document.documentElement.dataset.theme === 'light' ? 'night' : 'day'}.`);
        return;
      }
      case 'motion': {
        const reduce = !siteMotionReduced();
        setSiteMotionReduced(reduce);
        out(reduce ? 'Motion reduced across the site. Type motion again to allow it.' : 'Motion allowed again.');
        return;
      }
      case 'history':
        out(past.length ? <ol className="term__history">{past.map((h, i) => <li key={i}>{h}</li>)}</ol> : 'Nothing yet.');
        return;
      case 'clear':
        setLines([]);
        return;
      case 'date':
        out(
          new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date()) +
            ' in Karkala',
        );
        return;
      case 'echo':
        out(arg);
        return;
      // A few that are not in help.
      case 'sudo':
        print('err', 'Permission denied. Trust is earned with tests here; try projects.');
        return;
      case 'hire':
      case 'hire-me':
        out(
          <>
            <p className="term__h">{availability.open ? 'Good timing.' : 'Not looking right now, but write anyway.'}</p>
            <p>
              {availability.detail}. {availability.where}. Status set by hand, last confirmed {shortDate(availability.asOf)}.
            </p>
            <p>
              <A href={`mailto:${profile.email}`}>{profile.email}</A>
            </p>
          </>,
        );
        return;
      case 'ink':
        window.dispatchEvent(new Event(INK_SPLASH_EVENT));
        out('Splash.');
        return;
      case 'exit':
      case 'logout':
        out('There is no exit, only scrolling. ↓');
        return;
      case 'coffee':
        out('Brewing… done. Back to the tests.');
        return;
      case 'rm':
        print('err', 'Nothing here can be deleted: it is all in git.');
        return;
      default: {
        const guess = COMMANDS.find((c) => c.startsWith(cmd.toLowerCase().slice(0, 2)));
        print('err', `command not found: ${cmd}.${guess ? ` Did you mean ${guess}?` : ''} Type help for the list.`);
      }
    }
  }

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      run(value);
      setValue('');
      setCursor(-1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (!past.length) return;
      event.preventDefault();
      const nextCursor =
        event.key === 'ArrowUp' ? (cursor === -1 ? past.length - 1 : Math.max(0, cursor - 1)) : cursor === -1 ? -1 : cursor + 1;
      if (nextCursor >= past.length || nextCursor === -1) {
        setCursor(-1);
        setValue('');
      } else {
        setCursor(nextCursor);
        setValue(past[nextCursor]!);
      }
    } else if (event.key === 'Tab' && value.trim() && !value.includes(' ')) {
      // Completes a command; with nothing to complete, Tab moves focus as usual.
      const match = COMMANDS.filter((c) => c.startsWith(value.trim().toLowerCase()));
      if (match.length === 1) {
        event.preventDefault();
        setValue(`${match[0]} `);
      }
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  }

  return (
    <div className="term">
      <div className="term__bar">
        <span className="term__lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="term__title">guest@lloyd: ~</span>
        <span className="term__hint" aria-hidden="true">
          ↑ history · Tab completes
        </span>
      </div>
      {/* Clicking anywhere on the screen puts the cursor in the prompt. */}
      <div className="term__screen" ref={screen} onClick={() => window.getSelection()?.isCollapsed && input.current?.focus({ preventScroll: true })}>
        <div className="term__log" role="log" aria-live="polite" aria-label="Terminal output">
          {lines.map((line) => (
            <div key={line.id} className={`term__line term__line--${line.kind}`}>
              {line.kind === 'in' ? (
                <>
                  <span className="term__prompt" aria-hidden="true">
                    {PROMPT}
                  </span>{' '}
                  <span className="visually-hidden">Command: </span>
                  {line.body}
                </>
              ) : (
                line.body
              )}
            </div>
          ))}
        </div>
        <div className="term__input-row">
          <label htmlFor={inputId} className="term__prompt">
            <span aria-hidden="true">{PROMPT}</span>
            <span className="visually-hidden">Terminal command</span>
          </label>
          <input
            id={inputId}
            ref={input}
            className="term__input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
          />
        </div>
      </div>
      <div className="term__quick" role="group" aria-label="Run a command">
        {['help', 'about', 'projects', 'skills', 'contact', 'clear'].map((c) => (
          <button key={c} type="button" className="term__chip" onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
