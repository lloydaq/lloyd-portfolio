import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { InkCursor } from '../components/InkCursor';
import { InkField } from '../components/InkField';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Copy, Download, GitHub, LinkedIn } from '../components/Icons';
import { ThemedShot } from '../components/ThemedShot';
import { switchTheme } from '../components/themeSwitch';
import { useActiveSection } from '../components/useActiveSection';
import { useCopy } from '../components/useCopy';
import { useFollower, useInkRead, useLocalTime, useMagnetic, useWeightWave } from '../components/motion';
import { projectSummaryText, type Summary } from '../content/summary';
import * as cs from '../content/campussignal';
import * as ds from '../content/datasentry';
import * as fc from '../content/flowcast';
import * as ink from '../content/inkshift';
import * as sc from '../content/scamuraii';
import {
  campusSignalPath,
  campusSignalRepo,
  caseStudyPath,
  dataSentryPath,
  dataSentryRepo,
  flowCastPath,
  flowCastRepo,
  homeSections,
  profile,
  scamuraiiPath,
  scamuraiiRepo,
  skills,
  tndRepo,
  type Screenshot,
} from '../content/site';
import { certifications, education, hackathons, leadership, RESUME_FULL_PDF, RESUME_PAGE, RESUME_PDF } from '../content/resume';
import * as tndContent from '../content/tnd';

const { tnd } = tndContent;
const sectionIds = homeSections.map((s) => s.id);

interface Chapter extends Summary {
  id: string;
  /** The index line: what it is, in a few words. */
  tagline: string;
  kicker: string;
  /** One sentence: what it does, in plain words. */
  pitch: string;
  /** One verified figure that carries the project, with what it measures. */
  proof: { figure: string; label: string };
  tags: readonly string[];
  shots: readonly Screenshot[];
  status: string;
  demoLabel?: string;
}

// Every figure below is in the project's content file (checked against its repository)
// or in resume.ts (supplied by the owner). Nothing is rounded up.
const chapters: Chapter[] = [
  {
    id: 'scamuraii',
    title: sc.scamuraii.name,
    tagline: sc.scamuraii.tagline,
    kicker: 'ForgeX 2026 · team of two',
    pitch:
      'Practice scam calls for India’s elderly in Kannada, Hindi and English: an AI caller plays the scam, stops the moment the parent gives in, and coaches them, while the family sees every slip.',
    proof: { figure: 'Top 10', label: 'at ForgeX 2026, of 25 shortlisted teams' },
    tags: ['Next.js', 'Voice AI agent', 'Supabase'],
    shots: [sc.screenshots[0]!, sc.screenshots[1]!],
    status: 'Deployed',
    summary: sc.scamuraii.summary,
    features: sc.features,
    caseStudy: scamuraiiPath,
    repo: scamuraiiRepo,
    demo: sc.scamuraii.site,
    demoLabel: 'Open the site',
  },
  {
    id: 'tnd',
    title: tnd.name,
    tagline: tnd.tagline,
    kicker: `Applied AI · ${tnd.version}`,
    pitch: 'Checks each claim in a news article against evidence it retrieves, and says plainly when it cannot tell.',
    proof: { figure: '159', label: 'pytest tests behind the backend, with a Playwright suite in CI' },
    tags: ['FastAPI', 'Local LLM (Ollama)', tnd.version],
    shots: [tndContent.screenshots[0]!, tndContent.screenshots[1]!],
    status: 'Runs locally',
    summary: tnd.summary,
    features: tndContent.features,
    caseStudy: caseStudyPath,
    repo: tndRepo,
  },
  {
    id: 'datasentry',
    title: ds.dataSentry.name,
    tagline: ds.dataSentry.tagline,
    kicker: `ML tooling · v${ds.dataSentry.version}`,
    pitch: 'Finds leakage, label and quality problems in a training dataset, each with its evidence and its limits.',
    proof: { figure: '20 / 180', label: 'holdout rows it caught copied from training, on its churn sample' },
    tags: ['pandas', 'scikit-learn', `v${ds.dataSentry.version}`],
    shots: [ds.screenshots[0]!, ds.screenshots[2] ?? ds.screenshots[1]!],
    status: 'Runs locally',
    summary: ds.dataSentry.summary,
    features: ds.features,
    caseStudy: dataSentryPath,
    repo: dataSentryRepo,
  },
  {
    id: 'flowcast',
    title: fc.flowCast.name,
    tagline: fc.flowCast.tagline,
    kicker: 'Forecasting · v1.0.0',
    pitch: 'Forecasts Los Angeles highway traffic up to an hour ahead and checks every forecast against what happened.',
    proof: { figure: '2.64 mph', label: 'mean error 15 minutes ahead (DCRNN), 24% below persistence' },
    tags: ['LightGBM', 'DCRNN (PyTorch)', 'Live demo'],
    shots: [fc.screenshots[0]!, fc.screenshots[1]!],
    status: 'Public demo',
    summary: fc.flowCast.summary,
    features: fc.features,
    caseStudy: flowCastPath,
    repo: flowCastRepo,
    demo: fc.flowCast.demo,
  },
  {
    id: 'campussignal',
    title: cs.campusSignal.name,
    tagline: cs.campusSignal.tagline,
    kicker: 'Backend · multi-tenant',
    pitch: 'Many colleges on one platform, with the server making sure none of them can see another’s data.',
    proof: { figure: 'Isolated', label: 'every request scoped to one college by the server, with tests' },
    tags: ['FastAPI', 'PostgreSQL', 'Multi-tenant'],
    shots: [cs.screenshots[0]!, cs.screenshots[1]!],
    status: 'Demo data',
    summary: cs.campusSignal.summary,
    features: cs.features,
    caseStudy: campusSignalPath,
    repo: campusSignalRepo,
  },
];

const indexRows = [
  ...chapters.map((c) => ({ id: c.id, name: c.title, tagline: c.tagline, status: c.status, shot: c.shots[0]! })),
  {
    id: 'inkshift',
    name: ink.inkshift.name,
    tagline: ink.inkshift.tagline,
    status: `npm v${ink.inkshift.npmVersion}`,
    shot: ink.screenshot,
  },
];

/** The three rules on the home page; the full table, with where to check each in TND, is in its case study. */
const principles = [
  ['Evidence over assumptions.', 'Every result says what it was based on, and missing evidence is never treated as proof.'],
  ['Honest about incompleteness.', 'When part of a system fails, the output says what is missing instead of looking complete.'],
  ['Tests before claims.', 'Nothing goes in a README, or on this page, unless the code or a test backs it.'],
] as const;

const pad = (n: number) => String(n).padStart(2, '0');

/** A line of display type whose letters rise out of a mask one after another. */
function Rise({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span className="rise" aria-hidden="true">
      {[...text].map((ch, i) => (
        <span key={i} className="rise__mask">
          <span className="rise__ch" style={{ '--d': `${delay + i * 45}ms`, '--i': i } as CSSProperties}>
            {ch}
          </span>
        </span>
      ))}
    </span>
  );
}

/** A heading's words rise out of masks as the heading scrolls into view (CSS, home.css). */
function Split({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <span className="split">
      {words.map((w, i) => (
        <span key={i} className="split__w" style={{ '--i': i } as CSSProperties}>
          <span>{w}</span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

/** Two rows of project names that slide in opposite directions as the page scrolls. */
function Marquee() {
  const names = indexRows.map((r) => r.name.replace('Trustworthy News Detector', 'TND'));
  const row = (outline: boolean) => (
    <div className={outline ? 'marquee__row marquee__row--outline' : 'marquee__row'}>
      {[0, 1, 2].map((copy) => (
        <span key={copy} className="marquee__run">
          {names.map((n) => (
            <span key={n} className="marquee__item">
              {n}
              <i className="marquee__drop" />
            </span>
          ))}
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" aria-hidden="true">
      {row(false)}
      {row(true)}
    </div>
  );
}

/** Words that fill with ink as the statement scrolls into reading position (useInkRead). */
function InkWords({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className="inkw" style={{ '--i': i / words.length } as CSSProperties}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

function CopyEmail() {
  const [state, copy] = useCopy();
  return (
    <>
      <button type="button" className="icon-button" onClick={() => copy(profile.email)} aria-label="Copy email address">
        {state === 'copied' ? <Check /> : <Copy />}
      </button>
      <span className="contact__status" role="status">
        {state === 'copied' && 'Email address copied.'}
        {state === 'failed' && 'Copy failed. Select the address instead.'}
      </span>
    </>
  );
}

function ProjectIndex() {
  const area = useRef<HTMLOListElement>(null);
  const follower = useFollower(area);
  // The previews are only fetched once the pointer first comes near the list.
  const [armed, setArmed] = useState(false);
  return (
    <div className="pindex">
      <ol className="pindex__list" ref={area} onPointerEnter={(e) => e.pointerType === 'mouse' && setArmed(true)}>
        {indexRows.map((row, i) => (
          <li key={row.id} className="pindex__row" style={{ '--n': i } as CSSProperties}>
            <a className="pindex__link" href={`#${row.id}`} data-preview={i}>
              <span className="pindex__num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <span className="pindex__name">{row.name}</span>
              <span className="pindex__tagline">{row.tagline}</span>
              <span className="pindex__status">{row.status}</span>
              <ArrowDown />
            </a>
          </li>
        ))}
      </ol>
      {/* Desktop only: the hovered project's screenshot follows the pointer. */}
      <div className="pindex__follower" ref={follower} aria-hidden="true">
        <div className="pindex__stack">
          {armed &&
            indexRows.map((row, i) => (
              <div key={row.id} className="pindex__card" data-card={i}>
                <ThemedShot shot={row.shot} sizes="360px" loading="eager" />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

function ChapterView({ chapter, index }: { chapter: Chapter; index: number }) {
  const { id, title, kicker, pitch, proof, tags, shots, caseStudy, repo, demo, demoLabel = 'Live demo' } = chapter;
  const titleId = `${id}-title`;
  const [state, copy] = useCopy();
  return (
    <article className={index % 2 ? 'chapter chapter--flip' : 'chapter'} id={id} aria-labelledby={titleId}>
      <div className="chapter__text">
        <div className="chapter__sticky">
          <p className="chapter__num" aria-hidden="true">
            <span>{pad(index + 1)}</span>
            <span className="chapter__of">/ {pad(indexRows.length)}</span>
          </p>
          <p className="chapter__kicker">{kicker}</p>
          {/* Morphs into the case study's headline when its case study is opened (titleMorph.ts). */}
          <h3 id={titleId} className="chapter__title" data-morph={`title-${id}`} data-morph-href={caseStudy}>
            {title}
          </h3>
          <p className="chapter__pitch">{pitch}</p>
          <p className="proof">
            <span className="proof__figure">{proof.figure}</span>
            <span className="proof__label">{proof.label}</span>
          </p>
          <ul className="tags" aria-label="Key facts">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <div className="chapter__actions">
            <a className="button button--primary" href={caseStudy} aria-label={`Read the case study: ${title}`} data-magnetic="0.2">
              Case study <ArrowRight />
            </a>
            <a className="button" href={repo} rel="noopener" aria-label={`View code: ${title}`}>
              <GitHub /> Code
            </a>
            {demo && (
              <a
                className="button"
                href={demo}
                rel="noopener"
                aria-label={demoLabel === 'Live demo' ? `Open the live demo: ${title}` : `${demoLabel}: ${title}`}
              >
                {demoLabel === 'Live demo' ? 'Demo' : 'Site'} <ArrowUpRight />
              </a>
            )}
            <button
              type="button"
              className="icon-button chapter__copy"
              onClick={() => copy(projectSummaryText(chapter, window.location.origin))}
              aria-label={`Copy summary: ${title}`}
              title="Copy a text summary"
            >
              {state === 'copied' ? <Check /> : <Copy />}
            </button>
          </div>
          <span className="project__copy-status" role="status">
            {state === 'copied' && `Summary of ${title} copied.`}
            {state === 'failed' && 'Copy failed. Open the case study to select the text instead.'}
          </span>
        </div>
      </div>
      <div className="chapter__media">
        {shots.map((shot, i) => (
          <figure key={shot.dark} className={i === 0 ? 'plate' : 'plate plate--second'}>
            {/* A shortcut for the pointer; keyboard and screen readers use "Case study" above. */}
            <a className="plate__frame project__shot" href={caseStudy} tabIndex={-1} aria-hidden="true" data-cursor="Open">
              <ThemedShot shot={shot} sizes="(min-width: 64rem) 56vw, 94vw" />
            </a>
            <figcaption>
              <span aria-hidden="true">
                Fig. {index + 1}.{i + 1}
              </span>{' '}
              {shot.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}

// The open-source library behind this site's theme switch. "Try it" plays the real thing.
function InkshiftChapter() {
  const { inkshift, inkshiftRepo, inkshiftNpm, screenshot } = ink;
  const index = chapters.length;
  const tryIt = (event: MouseEvent<HTMLButtonElement>) =>
    switchTheme(event.currentTarget, event.detail === 0 ? undefined : { x: event.clientX, y: event.clientY });
  return (
    <article className="chapter chapter--ink" id="inkshift" aria-labelledby="inkshift-title">
      <div className="chapter__text">
        <div className="chapter__sticky">
          <p className="chapter__num" aria-hidden="true">
            <span>{pad(index + 1)}</span>
            <span className="chapter__of">/ {pad(indexRows.length)}</span>
          </p>
          <p className="chapter__kicker">Open source · npm</p>
          <h3 id="inkshift-title" className="chapter__title">
            {inkshift.name}
          </h3>
          <p className="chapter__pitch">
            The ink that switched this page between night and paper, published as a library: it bleeds from the exact point you
            press, and a second press pulls it back.
          </p>
          <p className="proof">
            <span className="proof__figure">≈6 kB</span>
            <span className="proof__label">gzipped, with no runtime dependencies</span>
          </p>
          <ul className="tags" aria-label="Key facts">
            <li>npm v{inkshift.npmVersion}</li>
            <li>React + vanilla JS</li>
            <li>MIT</li>
          </ul>
          <div className="chapter__actions">
            <button
              type="button"
              className="button button--primary"
              onClick={tryIt}
              aria-label="Try it: switch the theme with Inkshift's ink"
              data-magnetic="0.25"
            >
              Try it
            </button>
            <a className="button" href={inkshiftRepo} rel="noopener" aria-label={`View code: ${inkshift.name}`}>
              <GitHub /> Code
            </a>
            <a className="button" href={inkshiftNpm} rel="noopener" aria-label={`Open on npm: ${inkshift.name}`}>
              npm <ArrowUpRight />
            </a>
          </div>
        </div>
      </div>
      <div className="chapter__media">
        <figure className="plate">
          <div className="plate__frame project__shot">
            <ThemedShot shot={screenshot} sizes="(min-width: 64rem) 56vw, 94vw" />
          </div>
          <figcaption>
            <span aria-hidden="true">Fig. {index + 1}.1</span> {screenshot.caption}
          </figcaption>
        </figure>
      </div>
    </article>
  );
}

export function Home() {
  const active = useActiveSection(sectionIds);
  const page = useRef<HTMLElement>(null);
  const time = useLocalTime();
  const nameRef = useRef<HTMLHeadingElement>(null);
  const rulesRef = useRef<HTMLOListElement>(null);

  // On narrower screens the rules scroll sideways, so keyboards need to be able to reach them.
  useEffect(() => {
    const list = rulesRef.current;
    const query = window.matchMedia?.('(max-width: 63.99rem)');
    if (!list || !query) return;
    const sync = () => (query.matches ? list.setAttribute('tabindex', '0') : list.removeAttribute('tabindex'));
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  useMagnetic(page);
  useWeightWave(nameRef, '.rise__ch');
  useInkRead(page);

  // The page is rendered by script, after the browser's own jump to a #fragment, so a link
  // such as /#flowcast (each case study's back link) would land at the top. Jump once on load,
  // before the first paint, so a page transition back from a case study lands on its chapter.
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, []);

  const record = [
    { kind: 'Education', what: education[0]!.school.replace(/ \(MITE\)$/, ''), detail: `BE, AI & ML · ${education[0]!.detail}` },
    ...hackathons.map((h) => ({ kind: 'Hackathon', what: h.title, detail: h.context })),
    { kind: 'Organiser', what: leadership[0]!.title, detail: `${leadership[0]!.role} · technical and media team` },
    {
      kind: 'Certificate',
      what: certifications[0]!.name,
      detail: `${certifications[0]!.issuer} · ${certifications[0]!.detail} · ${certifications[0]!.when.split(',')[0]}`,
    },
  ];

  return (
    <>
      <Header base="" activeId={active} />
      <div className="read-progress" aria-hidden="true" />
      <InkCursor />
      <main id="main" className="home" ref={page}>
        {/* ---------- Hero ---------- */}
        <section className="hero" id="top" aria-labelledby="hero-name">
          <InkField />
          <div className="hero__inner container">
            <div className="hero__meta" aria-label="At a glance">
              <span>{profile.role}</span>
              <span>MITE · Karkala, India{time && <span className="hero__time"> · {time} IST</span>}</span>
              <span className="hero__open">
                <span className="hero__open-dot" aria-hidden="true" />
                Open to internships
              </span>
            </div>

            <h1 id="hero-name" className="hero__name" aria-label={profile.name} ref={nameRef}>
              <Rise text="Lloyd" delay={80} />{' '}
              <span className="hero__line2">
                <Rise text="Dsouza" delay={300} />
              </span>
            </h1>

            <div className="hero__foot">
              <p className="hero__statement">
                I build AI software that <em>shows its&nbsp;work</em>.
              </p>
              <div className="hero__aside">
                <p className="hero__desc">
                  AI/ML engineering student. Applied AI and backend systems that say plainly what they found, and what they could
                  not check.
                </p>
                <p className="hero__seeking">
                  <strong>{profile.lookingFor}.</strong> {profile.workWhere}.
                </p>
                <div className="actions hero__actions">
                  <a className="button button--primary" href="#projects" data-magnetic="0.25">
                    Explore projects <ArrowDown />
                  </a>
                  <a className="button" href={profile.github} rel="me noopener">
                    <GitHub /> View GitHub
                  </a>
                  <a className="button button--text" href="#contact">
                    Contact me
                  </a>
                </div>
              </div>
            </div>
          </div>
          <p className="hero__hint" aria-hidden="true">
            Move to stir the ink · click to drop some
          </p>
        </section>

        {/* ---------- Work ---------- */}
        <section className="section work" id="projects" aria-labelledby="projects-title">
          <Marquee />
          <div className="container">
            <div className="section__head">
              <h2 id="projects-title" className="section__title">
                <Split text="Projects" />
              </h2>
              <p className="section__lede">
                Five systems built end to end, the newest from a hackathon, and one open-source library. Each opens into a case
                study with the architecture, the decisions and the limits.
              </p>
            </div>
            <ProjectIndex />
          </div>

          <div className="container chapters">
            {chapters.map((c, i) => (
              <ChapterView key={c.id} chapter={c} index={i} />
            ))}
            <InkshiftChapter />
          </div>
        </section>

        {/* ---------- How I work ---------- */}
        <section className="section principles-home" id="engineering" aria-labelledby="engineering-title">
          <div className="container">
            <div className="section__head">
              <h2 id="engineering-title" className="section__title">
                <Split text="How I work" />
              </h2>
              <p className="section__lede">
                Three rules I hold myself to. <a href={`${caseStudyPath}#principles`}>See where to check them in TND</a>.
              </p>
            </div>
          </div>
          {/* Pinned on wide screens: scrolling down slides the three rules sideways. */}
          <div className="hs">
            <div className="hs__sticky">
            <ol className="rules hs__track" ref={rulesRef} aria-label="Three rules">
              {principles.map(([name, line], i) => (
                <li key={name} className="rule" data-ink-read>
                  <span className="rule__num" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                  <h3 className="rule__name">
                    <InkWords text={name} />
                  </h3>
                  <p className="rule__line">{line}</p>
                </li>
              ))}
            </ol>
              <div className="hs__bar" aria-hidden="true" />
            </div>
          </div>
          <div className="container">
            <div className="toolchain">
              <h3 className="sub-title">Toolchain</h3>
              <p className="toolchain__note">Only tools with code to point at, in the projects above.</p>
              <dl className="toolchain__grid">
                {skills.map((group) => (
                  <div key={group.name} className="toolchain__group">
                    <dt>{group.name}</dt>
                    {group.items.map((item) => (
                      <dd key={item}>{item}</dd>
                    ))}
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ---------- About and record ---------- */}
        <section className="section" id="about" aria-labelledby="about-title">
          <div className="container about">
            <div className="about__lead">
              <h2 id="about-title" className="section__title">
                <Split text="About" />
              </h2>
              <p className="about__big" data-ink-read>
                <InkWords text="Not just a model: the input handling, the checks around it, and the interface that explains what it found." />
              </p>
            </div>
            <div className="prose about__body">
              <p>
                I’m an AI/ML engineering student at MITE, interested in applied AI, backend systems, and building complete
                applications.
              </p>
              <p>
                Across Scamuraii, TND, DataSentry, FlowCast and CampusSignal the habit is the same: measure honestly, say where a
                result stops, and test it before claiming it.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- Résumé ---------- */}
        <section className="section" id="resume" aria-labelledby="resume-title">
          <div className="container">
            <div className="section__head">
              <h2 id="resume-title" className="section__title">
                <Split text="Résumé" />
              </h2>
              <p className="section__lede">The record so far. The résumé has the rest, on one page or in full.</p>
            </div>
            <ul className="record">
              {record.map((r) => (
                <li key={r.what} className="record__row">
                  <span className="record__kind">{r.kind}</span>
                  <span className="record__what">{r.what}</span>
                  <span className="record__detail">{r.detail}</span>
                </li>
              ))}
            </ul>
            <div className="actions resume__actions">
              <a className="button button--primary" href={RESUME_PDF} download="Lloyd-Dsouza-Resume.pdf">
                <Download /> Download résumé (PDF)
              </a>
              <a className="button" href={RESUME_FULL_PDF} download="Lloyd-Dsouza-Resume-Detailed.pdf">
                <Download /> Detailed résumé (PDF)
              </a>
              <a className="button" href={RESUME_PAGE}>
                View the full résumé <ArrowUpRight />
              </a>
            </div>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <section className="section contact" id="contact" aria-labelledby="contact-title">
          <div className="container">
            <h2 id="contact-title" className="contact__title">
              Contact
            </h2>
            <p className="contact__invite">
              Building something that should <em>show its work</em>? Email is the quickest way to reach me.
            </p>
            <div className="contact__mail">
              <a className="contact__big" href={`mailto:${profile.email}`} data-magnetic="0.12">
                {profile.email}
              </a>
              <CopyEmail />
            </div>
            <ul className="contact__list">
              <li className="contact__row">
                <GitHub />
                <span className="contact__kind">GitHub</span>
                <a className="contact__link" href={profile.github} rel="me noopener">
                  github.com/lloydaq
                </a>
              </li>
              <li className="contact__row">
                <LinkedIn />
                <span className="contact__kind">LinkedIn</span>
                <a className="contact__link" href={profile.linkedin} rel="me noopener">
                  linkedin.com/in/lloyddso
                </a>
              </li>
            </ul>
          </div>
        </section>
      </main>
      <Footer signature />
    </>
  );
}
