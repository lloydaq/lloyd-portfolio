import { Fragment, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Count } from '../components/Count';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { InkCursor } from '../components/InkCursor';
import { InkField } from '../components/InkField';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Copy, Download, GitHub, LinkedIn, Mail } from '../components/Icons';
import { armLab, openTerminal, useLabReady } from '../components/labReady';
import { Sigil } from '../components/Sigil';
import { ThemedShot } from '../components/ThemedShot';
import { switchTheme } from '../components/themeSwitch';
import { useActiveSection } from '../components/useActiveSection';
import { useCopy } from '../components/useCopy';
import { useFollower, useInkRead, useLocalTime, useMagnetic, useWeightWave } from '../components/motion';
import { certifications, education, RESUME_FULL_PDF, RESUME_PAGE, RESUME_PDF } from '../content/resume';
import { projects, shortDate, type Project } from '../content/showcase';
import { availability, caseStudyPath, homeSections, profile } from '../content/site';
import { projectSummaryText } from '../content/summary';

// The interactive sections load in their own chunk (labReady.ts); their headings and
// anchors are here, so navigation, the outline and deep links work before it arrives.
const Explorer = lazy(() => import('../lab/Lab').then((m) => ({ default: m.Explorer })));
const Constellation = lazy(() => import('../lab/Lab').then((m) => ({ default: m.Constellation })));
const Timeline = lazy(() => import('../lab/Lab').then((m) => ({ default: m.Timeline })));
const Terminal = lazy(() => import('../lab/Lab').then((m) => ({ default: m.Terminal })));

const sectionIds = homeSections.map((s) => s.id);
const pad = (n: number) => String(n).padStart(2, '0');

/** The three rules on the home page; the full table, with where to check each in TND, is in its case study. */
const principles = [
  ['Evidence over assumptions.', 'Every result says what it was based on, and missing evidence is never treated as proof.'],
  ['Honest about incompleteness.', 'When part of a system fails, the output says what is missing instead of looking complete.'],
  ['Tests before claims.', 'Nothing goes in a README, or on this page, unless the code or a test backs it.'],
] as const;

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
      {/* The space sits between the masks: inside an inline-block it would collapse. */}
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split__w" style={{ '--i': i } as CSSProperties}>
            <span>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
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

/** Two rows of project names that run in opposite directions, each in its project's colour. */
function Marquee() {
  const row = (outline: boolean) => (
    <div className={outline ? 'marquee__row marquee__row--outline' : 'marquee__row'}>
      {[0, 1, 2].map((copy) => (
        <span key={copy} className="marquee__run">
          {projects.map((p) => (
            <span key={p.id} className="marquee__item" data-hue={p.hue}>
              {p.short}
              <Sigil id={p.id} className="marquee__sigil" />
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

/**
 * The hero's signal: a flat line with one burst per project, in its colour. Pointing at a
 * project in the hero lights its burst. Drawn in at load, then a faint pulse runs along it.
 */
function SignalTrace() {
  const bursts = [
    'M110 80 l14 -30 l12 58 l12 -74 l14 82 l12 -50 l10 14',
    'M340 80 l10 -14 l10 26 l12 -46 l10 52 l12 -30 l10 12',
    'M570 80 l14 -40 l14 70 l12 -58 l14 44 l12 -16',
    'M800 80 l10 -22 l12 36 l12 -52 l12 64 l12 -40 l10 14',
    'M1030 80 l8 -18 l10 44 l10 -66 l12 70 l10 -38 l10 8',
    'M1260 80 l12 -34 l12 50 l12 -24 l14 18',
  ];
  return (
    <svg className="trace" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="trace__base" d="M0 80 H1440" />
      {bursts.map((d, i) => (
        <path key={i} className="trace__burst" data-hue={projects[i]!.hue} d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />
      ))}
      <path className="trace__pulse" d="M0 80 H1440" pathLength={1} />
    </svg>
  );
}

function Availability({ compact = false }: { compact?: boolean }) {
  const asOf = shortDate(availability.asOf);
  return (
    <p className={compact ? 'status status--compact' : 'status'}>
      <span className="status__dot" data-open={availability.open} aria-hidden="true" />
      <span className="status__label">{availability.open ? availability.label : 'Not looking right now'}</span>
      {!compact && (
        <span className="status__detail">
          {availability.detail}. {availability.where}. <span className="status__asof">Set by hand, last confirmed {asOf}.</span>
        </span>
      )}
    </p>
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

/** A section's interactive body: a reserved space until the chunk is in, then the real thing. */
function LabSlot({ children, height }: { children: ReactNode; height: string }) {
  const ready = useLabReady();
  const hold = <div className="lab-wait" style={{ minHeight: height }} aria-hidden="true" />;
  return ready ? <Suspense fallback={hold}>{children}</Suspense> : hold;
}

function ProjectIndex() {
  const area = useRef<HTMLOListElement>(null);
  const follower = useFollower(area);
  // The previews are only fetched once the pointer first comes near the list.
  const [armed, setArmed] = useState(false);
  return (
    <div className="pindex">
      <ol className="pindex__list" ref={area} onPointerEnter={(e) => e.pointerType === 'mouse' && setArmed(true)}>
        {projects.map((p, i) => (
          <li key={p.id} className="pindex__row" data-hue={p.hue} style={{ '--n': i } as CSSProperties}>
            <a className="pindex__link" href={`#${p.id}`} data-preview={i}>
              <span className="pindex__num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <span className="pindex__name">
                <Sigil id={p.id} className="pindex__sigil" />
                {p.title}
              </span>
              <span className="pindex__tagline">{p.tagline}</span>
              <span className="pindex__status">{p.status}</span>
              <ArrowDown />
            </a>
          </li>
        ))}
      </ol>
      {/* Desktop only: the hovered project's screenshot follows the pointer. */}
      <div className="pindex__follower" ref={follower} aria-hidden="true">
        <div className="pindex__stack">
          {armed &&
            projects.map((p, i) => (
              <div key={p.id} className="pindex__card" data-card={i} data-hue={p.hue}>
                <ThemedShot shot={p.shots[0]!} sizes="360px" loading="eager" />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

/** One project, on a stage of its own colour, introduced by its name running across the page. */
function Stage({ project, index }: { project: Project; index: number }) {
  const { id, title, subtitle, kicker, pitch, proof, shots, caseStudy, repo, demo, demoLabel, npm, problem, approach, decisions, tech } = project;
  const titleId = `${id}-title`;
  const hasCase = caseStudy.startsWith('/work/');
  const [state, copy] = useCopy();
  const tryIt = (event: MouseEvent<HTMLButtonElement>) =>
    switchTheme(event.currentTarget, event.detail === 0 ? undefined : { x: event.clientX, y: event.clientY });

  return (
    <article className="stage" id={id} data-hue={project.hue} aria-labelledby={titleId}>
      <div className="stage__band" aria-hidden="true">
        {/* Eight copies: half of them (one loop) is wider than any screen, even for "TND". */}
        {/* Duration grows with the name, so every band runs at about the same speed. */}
        <span className="stage__band-run" style={{ '--band-s': `${(subtitle ?? title).length * 2.6}s` } as CSSProperties}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <span key={i}>
              {subtitle ?? title}
              <Sigil id={id} className="stage__band-sigil" />
            </span>
          ))}
        </span>
      </div>
      <div className="container stage__grid">
        <header className="stage__head">
          <p className="stage__num">
            <span aria-hidden="true">{pad(index + 1)}</span>
            <span className="stage__of" aria-hidden="true">
              / {pad(projects.length)}
            </span>
            <span className="stage__status">{project.status}</span>
          </p>
          <p className="stage__kicker">
            <Sigil id={id} className="stage__sigil" />
            {kicker}
          </p>
          {/* Morphs into the case study's headline when its case study is opened (titleMorph.ts). */}
          <h3
            id={titleId}
            className="stage__title"
            {...(hasCase ? { 'data-morph': `title-${id}`, 'data-morph-href': caseStudy } : {})}
          >
            {title}
          </h3>
          {subtitle && <p className="stage__subtitle">{subtitle}</p>}
          <p className="stage__pitch">{pitch}</p>
          <p className="proof">
            <span className="proof__figure">
              <Count text={proof.figure} />
            </span>
            <span className="proof__label">{proof.label}</span>
          </p>
          <div className="stage__actions">
            {hasCase ? (
              <a className="button button--primary" href={caseStudy} aria-label={`Read the case study: ${title}`} data-magnetic="0.2">
                Case study <ArrowRight />
              </a>
            ) : (
              <button
                type="button"
                className="button button--primary"
                onClick={tryIt}
                aria-label="Try it: switch the theme with Inkshift's ink"
                data-magnetic="0.25"
              >
                Try it
              </button>
            )}
            <a className="button" href={repo} rel="noopener" aria-label={`View code: ${title}`}>
              <GitHub /> Code
            </a>
            {demo && (
              <a className="button" href={demo} rel="noopener" aria-label={`Open the live ${demoLabel ? 'site' : 'demo'}: ${title}`}>
                {demoLabel ?? 'Demo'} <ArrowUpRight />
              </a>
            )}
            {npm && (
              <a className="button" href={npm} rel="noopener" aria-label={`Open on npm: ${title}`}>
                npm <ArrowUpRight />
              </a>
            )}
            {hasCase && (
              <button
                type="button"
                className="icon-button stage__copy"
                onClick={() => copy(projectSummaryText(project, window.location.origin))}
                aria-label={`Copy summary: ${title}`}
                title="Copy a text summary"
              >
                {state === 'copied' ? <Check /> : <Copy />}
              </button>
            )}
          </div>
          <span className="project__copy-status" role="status">
            {state === 'copied' && `Summary of ${title} copied.`}
            {state === 'failed' && 'Copy failed. Open the case study to select the text instead.'}
          </span>
        </header>

        <div className={shots.length > 1 ? 'stage__media' : 'stage__media stage__media--single'}>
          {shots.map((shot, i) => (
            <figure key={shot.dark} className={i === 0 ? 'plate' : 'plate plate--second'}>
              {hasCase ? (
                // A shortcut for the pointer; keyboard and screen readers use "Case study" above.
                <a className="plate__frame project__shot" href={caseStudy} tabIndex={-1} aria-hidden="true" data-cursor="Open">
                  <ThemedShot shot={shot} sizes="(min-width: 64rem) 52vw, 94vw" />
                </a>
              ) : (
                <div className="plate__frame project__shot">
                  <ThemedShot shot={shot} sizes="(min-width: 64rem) 52vw, 94vw" />
                </div>
              )}
              <figcaption>
                <span aria-hidden="true">
                  Fig. {index + 1}.{i + 1}
                </span>{' '}
                {shot.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <dl className="stage__spec">
          <div className="spec">
            <dt>Problem</dt>
            <dd>{problem}</dd>
          </div>
          <div className="spec">
            <dt>Approach</dt>
            <dd>{approach}</dd>
          </div>
          <div className="spec">
            <dt>Decisions</dt>
            <dd>
              <ul className="spec__list">
                {decisions.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div className="spec">
            <dt>Stack</dt>
            <dd>
              <ul className="chips">
                {tech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

/** Tints the work section with the colour of the project in view (a registered --amb, so it fades). */
function useAmbient(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const host = root.current;
    if (!host || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const hue = (entry.target as HTMLElement).dataset.hue;
          host.style.setProperty('--amb', hue ? `var(--c-${hue})` : 'var(--accent)');
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    host.querySelectorAll('[data-ambient]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [root]);
}

export function Home() {
  const active = useActiveSection(sectionIds);
  const page = useRef<HTMLElement>(null);
  const work = useRef<HTMLElement>(null);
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
  useEffect(() => armLab(), []);
  useMagnetic(page);
  useWeightWave(nameRef, '.rise__ch');
  useInkRead(page);
  useAmbient(work);

  // The page is rendered by script, after the browser's own jump to a #fragment, so a link
  // such as /#flowcast (each case study's back link) would land at the top. Jump once on load,
  // before the first paint, so a page transition back from a case study lands on its chapter.
  useLayoutEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, []);

  const mite = education[0]!;
  const nptel = certifications[0]!;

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
              <Availability compact />
            </div>

            <h1 id="hero-name" className="hero__name" aria-label={profile.name} ref={nameRef}>
              <Rise text="Lloyd" delay={80} />{' '}
              <span className="hero__line2">
                <Rise text="Dsouza" delay={300} />
              </span>
            </h1>

            <div className="hero__foot">
              <div className="hero__lead">
                <p className="hero__statement">
                  Building intelligence <em>that shows its&nbsp;work.</em>
                </p>
                <p className="hero__desc">
                  AI/ML engineering student. I build applied AI, ML tooling and backends that say plainly what they found, and
                  what they could not check.
                </p>
                <p className="hero__seeking">
                  <strong>{profile.lookingFor}.</strong> {profile.workWhere}.
                </p>
                <div className="actions hero__actions">
                  <a className="button button--primary" href="#projects" data-magnetic="0.25">
                    Explore projects <ArrowDown />
                  </a>
                  <a className="button" href={profile.github} rel="me noopener">
                    <GitHub /> GitHub
                  </a>
                  <a className="button" href={profile.linkedin} rel="me noopener">
                    <LinkedIn /> LinkedIn
                  </a>
                  <a className="button button--text" href="#contact">
                    Contact me
                  </a>
                </div>
              </div>
              <nav className="channels" aria-label="Featured projects">
                <p className="channels__label" aria-hidden="true">
                  Six signals
                </p>
                <ol className="channels__list">
                  {projects.map((p, i) => (
                    <li key={p.id} style={{ '--i': i } as CSSProperties}>
                      <a className="channel" href={`#${p.id}`} data-hue={p.hue}>
                        <span className="channel__num" aria-hidden="true">
                          {pad(i + 1)}
                        </span>
                        <Sigil id={p.id} className="channel__sigil" />
                        <span className="channel__name">{p.title}</span>
                        <span className="channel__tag">{p.category}</span>
                      </a>
                    </li>
                  ))}
                </ol>
                <button type="button" className="channels__terminal" onClick={openTerminal}>
                  <span aria-hidden="true" className="kbd">
                    `
                  </span>
                  Open the terminal
                </button>
              </nav>
            </div>
          </div>
          <SignalTrace />
          <p className="hero__hint" aria-hidden="true">
            Move to stir the ink · click to drop some
          </p>
        </section>

        {/* ---------- Work ---------- */}
        <section className="section work" id="projects" aria-labelledby="projects-title" ref={work}>
          <div className="ambient" aria-hidden="true" />
          <Marquee />
          <div className="container" data-ambient>
            <div className="section__head">
              <h2 id="projects-title" className="section__title">
                <Split text="Projects" />
              </h2>
              <p className="section__lede">
                Five applications built end to end (one of them at a hackathon, in a team of two) and one open-source library.
                Each has its own colour on this page, and each application opens into a case study with the architecture, the
                decisions and the limits.
              </p>
            </div>
            <ul className="tally" aria-label="In numbers">
              <li>
                <span className="tally__n">
                  <Count text="5" />
                </span>
                <span className="tally__l">applications built end to end</span>
              </li>
              <li>
                <span className="tally__n">
                  <Count text="1" />
                </span>
                <span className="tally__l">open-source library on npm</span>
              </li>
              <li>
                <span className="tally__n">
                  <Count text="159" />
                </span>
                <span className="tally__l">backend tests in TND alone</span>
              </li>
              <li>
                <span className="tally__n">
                  <Count text="207" />
                </span>
                <span className="tally__l">road sensors FlowCast forecasts</span>
              </li>
            </ul>
            <ProjectIndex />
          </div>
          <div className="stages">
            {projects.map((p, i) => (
              <div key={p.id} data-ambient data-hue={p.hue} className="stage-wrap">
                <Stage project={p} index={i} />
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Explore ---------- */}
        <section className="section explore" id="explore" aria-labelledby="explore-title">
          <div className="container">
            <div className="section__head">
              <h2 id="explore-title" className="section__title">
                <Split text="Explore" />
              </h2>
              <p className="section__lede">Search the six projects, or filter them by technology, category or kind.</p>
            </div>
            <LabSlot height="34rem">
              <Explorer />
            </LabSlot>
          </div>
        </section>

        {/* ---------- How I work, and the skills ---------- */}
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
          <div className="container skills">
            <div className="skills__head">
              <h3 className="sub-title">Skills constellation</h3>
              <p className="skills__note">
                Pick a field, then a skill, to see which projects use it. Only skills with code to point at, plus the languages on
                the résumé.
              </p>
            </div>
            <LabSlot height="40rem">
              <Constellation />
            </LabSlot>
          </div>
        </section>

        {/* ---------- About and journey ---------- */}
        <section className="section journey" id="about" aria-labelledby="about-title">
          <div className="container about">
            <div className="about__lead">
              <h2 id="about-title" className="section__title">
                <Split text="Journey" />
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
                Across TND, DataSentry, FlowCast, CampusSignal and Scamuraii the habit is the same: measure honestly, say where a result stops,
                and test it before claiming it.
              </p>
            </div>
          </div>
          <div className="container">
            <LabSlot height="60rem">
              <Timeline />
            </LabSlot>
          </div>
        </section>

        {/* ---------- Terminal ---------- */}
        <section className="section terminal-section" id="terminal" aria-labelledby="terminal-title">
          <div className="container">
            <div className="section__head">
              <h2 id="terminal-title" className="section__title">
                <Split text="Terminal" />
              </h2>
              <p className="section__lede">
                The same portfolio, for the keyboard. Type <code>help</code> to start; press <kbd>`</kbd> anywhere on the site to come
                back here.
              </p>
            </div>
            <LabSlot height="30rem">
              <Terminal />
            </LabSlot>
          </div>
        </section>

        {/* ---------- Résumé ---------- */}
        <section className="section resume-home" id="resume" aria-labelledby="resume-title">
          <div className="container resume-home__grid">
            <div>
              <h2 id="resume-title" className="section__title">
                <Split text="Résumé" />
              </h2>
              <p className="section__lede">On one page, in full, or as a page you can read here.</p>
            </div>
            <div className="resume-card">
              <dl className="resume-card__facts">
                <div>
                  <dt>Studying</dt>
                  <dd>BE, AI &amp; ML · MITE</dd>
                </div>
                <div>
                  <dt>CGPA</dt>
                  <dd>{mite.detail.split(' · ')[0]!.replace('CGPA ', '')}</dd>
                </div>
                <div>
                  <dt>Graduating</dt>
                  <dd>{mite.detail.split(' · ')[1]!.replace('expected graduation ', '')} (expected)</dd>
                </div>
                <div>
                  <dt>Certificate</dt>
                  <dd>
                    {nptel.name} · {nptel.detail}
                  </dd>
                </div>
              </dl>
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
            <div className="contact__grid">
              <ul className="contact__list">
                <li className="contact__row">
                  <Mail />
                  <span className="contact__kind">Email</span>
                  <a className="contact__link" href={`mailto:${profile.email}`}>
                    Write an email
                  </a>
                </li>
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
              <div className="contact__status-card">
                <Availability />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer signature />
    </>
  );
}
