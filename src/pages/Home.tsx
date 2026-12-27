import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { Artwork } from '../components/Artwork';
import { Below } from '../components/Below';
import { Whole } from '../components/Code';
import { Figure } from '../components/Figure';
import { Footer } from '../components/Footer';
import { Glow } from '../components/Glow';
import { Header } from '../components/Header';
import { ArrowDown, ArrowLeft, ArrowRight } from '../components/Icons';
import { Straddle } from '../components/Straddle';
import { ThemedShot } from '../components/ThemedShot';
import { switchTheme } from '../components/themeSwitch';
import { useCopy } from '../components/useCopy';
import { certifications, education, volunteering } from '../content/resume';
import { inkshiftRepo } from '../content/inkshift';
import { projects, usedIn, type Project } from '../content/showcase';
import {
  availability,
  catalogue,
  figures,
  heroProof,
  profile,
  RESUME_FULL_PAGE,
  RESUME_PAGE,
  RESUME_PDF,
  shortDate,
  skills,
  type WorkId,
} from '../content/site';

const PORTFOLIO_REPO = 'https://github.com/lloydaq/lloyd-portfolio';

/* ---------- Cover ---------- */

/** The samurai's eyes, on a sheet of 1150 by 220 laid over them; scripts/make-figures.mjs cuts the same two out of the picture. */
const EYES =
  'M33 80C45 64 55 60 69 62C85 72 105 84 135 90C200 94 240 102 279 110C330 130 370 155 412 173C385 192 330 206 279 206C220 200 160 186 121 167C85 148 60 118 33 80Z' +
  'M685 190C700 150 716 141 748 135C800 128 850 112 902 90C950 70 985 50 1030 43C1065 41 1095 34 1119 29C1095 52 1070 72 1025 108C990 135 950 157 902 173C850 190 770 200 710 184Z';

/** A keyboard that comes back up to the cover's links finds them faded: go to where they show. */
const backToCover = (event: FocusEvent<HTMLElement>) => {
  if (event.target.matches(':focus-visible')) window.scrollTo({ top: 0, behavior: 'instant' });
};

function Cover() {
  return (
    <section id="top" className="cover" aria-labelledby="name">
      {/* How far down the page the cover still shows, for the bar. */}
      <span className="cover__extent" aria-hidden="true" />
      <div className="cover__stage" onFocus={backToCover}>
        {/* His name again, passing by behind the figure: decoration, drawn by the stylesheet, in two equal halves so it can loop. */}
        <div className="cover__back">
          <Glow at="cover" />
          <div className="cover__band" data-name={`${profile.name} `.repeat(3)} aria-hidden="true" />
        </div>
        <div className="cover__fire">
          <Figure of={figures.fire} />
        </div>
        {/* Its eyes are holes. They glow until the page comes close, then the fire shows through, and the page goes in. */}
        <div className="cover__figure">
          <svg className="cover__eyes" viewBox="0 0 1150 220" aria-hidden="true">
            <path fill="#f6e2b4" stroke="#f6e2b4" strokeWidth="20" d={EYES} />
          </svg>
          <Figure of={figures.samurai} first />
          <svg className="cover__lids" viewBox="0 0 1150 220" aria-hidden="true">
            <path fillRule="evenodd" d={`M-60 -30H1210V250H-60Z${EYES}`} />
          </svg>
        </div>
        <span className="cover__shade" aria-hidden="true" />
        <div className="cover__words">
          <h1 id="name" className="cover__name">
            {profile.name}
          </h1>
          <p className="cover__role title">{profile.role}, building intelligence that shows its work.</p>
          <p className="cover__proof">{heroProof}</p>
          <div className="actions">
            <a className="button button--primary" href="#projects">
              <span className="button__face">View Projects</span>
            </a>
            <a className="button" href={RESUME_PAGE}>
              Résumé
            </a>
          </div>
          <p className="cover__open">
            {availability.detail}. {availability.where}. <span className="nowrap">Last confirmed {shortDate(availability.asOf)}.</span>
          </p>
        </div>
        <a className="cover__scroll" href="#projects">
          Scroll <ArrowDown />
        </a>
      </div>
    </section>
  );
}

/* ---------- The works ---------- */

/** "Oct 2026", or "Oct–Nov 2026" when the commits span two months of one year. */
function made(id: WorkId): string {
  const [, m1, y1] = shortDate(catalogue[id].first).split(' ');
  const [, m2, y2] = shortDate(catalogue[id].latest).split(' ');
  if (m1 === m2 && y1 === y2) return `${m1} ${y1}`;
  return y1 === y2 ? `${m1}–${m2} ${y1}` : `${m1} ${y1} – ${m2} ${y2}`;
}

/** Rendered widths of the plates, for the screenshots' `sizes`. */
const PLATE_SIZES: Record<WorkId, string> = {
  tnd: '(min-width: 64rem) 60vw, 100vw',
  datasentry: '(min-width: 64rem) 56vw, 100vw',
  flowcast: '100vw',
  campussignal: '(min-width: 64rem) 64vw, 100vw',
  scamuraii: '(min-width: 64rem) 48vw, 100vw',
  inkshift: '(min-width: 64rem) 78vw, 100vw',
};

function Work({ work }: { work: Project }) {
  const [shown, setShown] = useState(false);
  // The screenshot is fetched as the work comes near, ready for the wipe; where there is no
  // hover, only when asked for. (Hidden by its clip, it would never lazy-load by itself.)
  const [wanted, setWanted] = useState(false);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === 'undefined' || !window.matchMedia?.('(hover: hover)').matches) return;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        near.disconnect();
        setWanted(true);
      },
      { rootMargin: '200px' },
    );
    near.observe(root.current);
    return () => near.disconnect();
  }, []);
  // The pointer has to come to the plate: one that rests while the page scrolls under it asks
  // for nothing, and leaves the print alone.
  const [pointed, setPointed] = useState(false);
  const came = useRef<{ x: number; y: number } | null>(null);
  const about = catalogue[work.id];
  const isStudy = work.caseStudy.startsWith('/work/');
  // Inkshift's plate is the library itself: press it and the page turns from that point.
  const ink = (event: MouseEvent<HTMLButtonElement>) =>
    switchTheme(event.currentTarget, event.detail === 0 ? undefined : { x: event.clientX, y: event.clientY });

  return (
    <article ref={root} className={`work work--${work.id}`} aria-labelledby={`${work.id}-title`}>
      {/* The plate is what a link to the work leads to: on wide screens the article spans its pair. */}
      <div
        id={work.id}
        className="plate"
        data-pointed={pointed || undefined}
        onPointerEnter={(e) => (came.current = { x: e.clientX, y: e.clientY })}
        onPointerMove={(e) => {
          const from = came.current;
          if (!pointed && from && e.pointerType !== 'touch' && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 8) setPointed(true);
        }}
        onPointerLeave={() => setPointed(false)}
      >
        <div className="plate__print" data-art-surface data-morph={`art-${work.id}`} data-morph-href={work.caseStudy}>
          <Artwork id={work.id} />
          {isStudy && (
            <span className="plate__shot" data-shown={shown}>
              {wanted && <ThemedShot loading="eager" shot={work.shots[0]!} sizes={PLATE_SIZES[work.id]} />}
            </span>
          )}
        </div>
        <Straddle art={work.id} morph={`title-${work.id}`} morphHref={work.caseStudy}>
          <h3 id={`${work.id}-title`} className="straddle__word">
            {work.title}
          </h3>
        </Straddle>
        {isStudy ? (
          // The label beside it carries the same link in words; this one is for the pointer.
          <a className="plate__link" href={work.caseStudy} aria-label={`${work.title}: open the case study`} />
        ) : (
          <button type="button" className="plate__link" onClick={ink} aria-label="Try Inkshift: switch the theme from here" />
        )}
        {isStudy && (
          <button
            type="button"
            className="plate__peek"
            onClick={() => {
              setWanted(true);
              setShown(!shown);
            }}
          >
            {shown ? 'Show the print' : 'Show screenshot'}
            <span className="visually-hidden"> of {work.title}</span>
          </button>
        )}
      </div>
      <div className="work__label glass" data-art={work.id}>
        <p className="meta">No. {about.no}</p>
        <p className="work__subtitle title">
          <Whole text={work.subtitle ?? work.tagline} match={/(Los Angeles|\S+-\S+)/} as="span" />
        </p>
        <p className="work__pitch">{work.pitch}</p>
        <dl className="terms">
          <div>
            <dt>Made</dt>
            <dd>{made(work.id)}</dd>
          </div>
          <div>
            <dt>Medium</dt>
            <dd>{about.medium}</dd>
          </div>
          <div>
            <dt>Proof</dt>
            <dd>
              <b>{work.proof.figure}</b> {work.proof.label}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <b>{about.status}.</b> {about.caveat}
            </dd>
          </div>
        </dl>
        <p className="work__links">
          {isStudy && (
            <a href={work.caseStudy}>
              Case study<span className="visually-hidden"> of {work.title}</span>
            </a>
          )}
          <a href={work.repo} rel="noopener">
            Code<span className="visually-hidden"> for {work.title}</span>
          </a>
          {work.demo && (
            <a href={work.demo} rel="noopener">
              {work.demoLabel ?? 'Demo'}
              <span className="visually-hidden"> for {work.title}</span>
            </a>
          )}
          {work.npm && (
            <a href={work.npm} rel="noopener">
              npm<span className="visually-hidden"> for {work.title}</span>
            </a>
          )}
        </p>
      </div>
    </article>
  );
}

/* ---------- Chronology ---------- */

interface Milestone {
  when: string;
  title: string;
  detail: string;
  work?: WorkId;
}

function milestones(): Milestone[] {
  const [be, pu, sslc] = education;
  const vr = certifications[0]!;
  const aivibex = volunteering[0]!;
  const start = (id: WorkId, title: string, detail: string): Milestone => ({
    when: shortDate(catalogue[id].first),
    title,
    detail,
    work: id,
  });
  return [
    { when: 'School', title: sslc!.title, detail: `${sslc!.school}, ${sslc!.detail}` },
    { when: 'Pre-university', title: pu!.title, detail: `${pu!.school}, ${pu!.detail}` },
    { when: 'Now, until 2028', title: 'BE in AI and ML', detail: `${be!.school}. ${be!.detail.split(' · ')[0]}` },
    { when: 'At MITE', title: `Helped run ${aivibex.title}`, detail: aivibex.role! },
    { when: vr.when.split(',')[0]!, title: vr.name, detail: `${vr.issuer}. ${vr.detail}` },
    start('tnd', 'TND begins', 'First commit. v1.0.0 followed on 19 October.'),
    start('datasentry', 'DataSentry begins', 'First commit.'),
    start('campussignal', 'CampusSignal begins', 'First commit.'),
    start('flowcast', 'FlowCast begins', 'First commit. v1.0.0 has a public demo.'),
    start('inkshift', 'Inkshift begins', 'First commit. v0.1.0 is on npm.'),
    start('scamuraii', 'Scamuraii begins', 'First commit, with Om Patkar.'),
    {
      when: '5–6 Dec 2026',
      title: 'ForgeX 2026: top 10',
      detail: 'Scamuraii, of 25 shortlisted teams of two. Run by Pace Wisdom.',
      work: 'scamuraii',
    },
  ];
}

function Chronology() {
  const track = useRef<HTMLOListElement>(null);
  // The latest first, so the row opens on the work and not on school.
  const items = milestones().reverse();
  const [ends, setEnds] = useState({ start: true, end: false });
  const onScroll = () => {
    const el = track.current!;
    const start = el.scrollLeft < 4;
    const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 4;
    if (start !== ends.start || end !== ends.end) setEnds({ start, end });
  };
  /** One milestone along, whatever its width. */
  const step = (dir: 1 | -1) => {
    const el = track.current;
    const item = el?.firstElementChild;
    if (el && item) el.scrollBy({ left: dir * item.getBoundingClientRect().width });
  };
  const onKey = (event: KeyboardEvent) => {
    const el = track.current;
    if (event.target !== el || !el) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      el.scrollTo({ left: event.key === 'Home' ? 0 : el.scrollWidth });
    }
  };
  return (
    <section id="about" className="chronology" aria-labelledby="chronology-h">
      <div className="section-head">
        <h2 id="chronology-h">Chronology</h2>
        <div className="chronology__steps">
          <button type="button" className="tool" aria-label="Later" aria-disabled={ends.start} onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <button type="button" className="tool" aria-label="Earlier" aria-disabled={ends.end} onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      {/* Focusable, so the keyboard can scroll it: arrows, Home and End. */}
      <ol ref={track} className="track" tabIndex={0} aria-label="Milestones, latest first" onScroll={onScroll} onKeyDown={onKey}>
        {items.map((m) => (
          <li key={m.title} className="track__item" data-art={m.work}>
            <p className="track__when title">{m.when}</p>
            <h3>{m.title}</h3>
            <p>{m.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Materials ---------- */

function Materials() {
  return (
    <section id="engineering" className="materials" aria-labelledby="materials-h">
      <div className="section-head">
        <h2 id="materials-h">Materials</h2>
        <p>An index, like the one at the back of a catalogue. The numbers are the works each thing was used in.</p>
      </div>
      <div className="materials__dragon">
        <Figure of={figures.dragon} />
      </div>
      <div className="materials__groups">
        {skills.map((group) => (
          <div key={group.name} className="materials__group">
            <h3>{group.name}</h3>
            <ul>
              {group.items.map((skill) => {
                const works = usedIn(skill);
                return (
                  <li key={skill.name}>
                    <span>{skill.name}</span>
                    <span className="materials__refs">
                      {works.map((w) => (
                        <a key={w.id} href={w.caseStudy.startsWith('/work/') ? w.caseStudy : `#${w.id}`} aria-label={`${Number(catalogue[w.id].no)}: ${skill.name} in ${w.title}`}>
                          {Number(catalogue[w.id].no)}
                        </a>
                      ))}
                      {skill.portfolio && (
                        <a href={PORTFOLIO_REPO} aria-label={`${skill.name} in this site’s code`}>
                          site
                        </a>
                      )}
                      {skill.source === 'resume' && (
                        <a href={RESUME_PAGE} aria-label={`${skill.name} on the résumé; no work here uses it`}>
                          résumé
                        </a>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Contact and colophon ---------- */

function Contact() {
  const [state, copy] = useCopy();
  return (
    <section id="contact" className="contact" aria-labelledby="contact-h">
      <h2 id="contact-h">Contact</h2>
      <p className="contact__email">
        {/* Two blocks on a phone, which would read as two words. */}
        <a href={`mailto:${profile.email}`} aria-label={profile.email}>
          {profile.email.split(/(?=@)/).map((part) => (
            <span key={part}>{part}</span>
          ))}
        </a>
      </p>
      <div className="contact__block slab slab--red">
        <div className="contact__figure">
          <Figure of={figures.robot} />
        </div>
        <div className="actions">
          <button type="button" className="button button--primary" onClick={() => void copy(profile.email)}>
            <span className="button__face">Copy email address</span>
          </button>
          <a className="button" href={profile.github} rel="me noopener">
            GitHub
          </a>
          <a className="button" href={profile.linkedin} rel="me noopener">
            LinkedIn
          </a>
          <span className="contact__status" role="status">
            {state === 'copied' ? 'Email address copied.' : state === 'failed' ? 'Could not copy. Select the address above.' : ''}
          </span>
        </div>
        <div className="contact__columns">
          <div id="resume">
            <h3>Résumé</h3>
            <ul className="links">
              <li>
                <a href={RESUME_PAGE}>One page, on the web</a>
              </li>
              <li>
                <a href={RESUME_PDF} download="Lloyd-Dsouza-Resume.pdf">
                  One page, as a PDF
                </a>
              </li>
              <li>
                <a href={RESUME_FULL_PAGE}>Detailed résumé</a>
              </li>
            </ul>
          </div>
          <div>
            <h3>Availability</h3>
            <p>
              {availability.detail}. {availability.where}. Set by hand, last confirmed {shortDate(availability.asOf)}.
            </p>
          </div>
          <div>
            <h3>Colophon</h3>
            <p>
              Set in Fraunces and Inter Tight. The prints are cut live by a small canvas engine written for this
              site; they are pictures, not data. The figures belong to their artists; the fire is by{' '}
              <span lang="zh">@狩野千浤</span> on Weibo. No tracking, no cookies, no third-party requests.{' '}
              <a href={PORTFOLIO_REPO}>Read the source</a>.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Page ---------- */

/** Works that hang together: pairs overlap, the others have the wall to themselves. */
const WALL: readonly (readonly WorkId[])[] = [['tnd', 'datasentry'], ['flowcast'], ['campussignal', 'scamuraii'], ['inkshift']];

/** Where each figure comes from: the part of its case study that states it, or the repository. */
const EVIDENCE: Record<WorkId, string> = {
  tnd: '/work/tnd/#testing',
  datasentry: '/work/datasentry/#figure-3',
  flowcast: '/work/flowcast/#results',
  campussignal: '/work/campussignal/#testing',
  scamuraii: '/work/scamuraii/#fact-event',
  inkshift: inkshiftRepo,
};

/** FlowCast's error leads the evidence: a measured result, with a public demo behind it. */
const LEAD = 'flowcast';
const evidenceOrder = [...projects].sort((a, b) => Number(b.id === LEAD) - Number(a.id === LEAD));

export function Home() {
  return (
    <>
      <Header base="" />
      <main id="main">
        <Cover />
        <Below>
          <section id="projects" className="works" aria-labelledby="works-h">
            {WALL.map((group, i) => (
              <div key={group[0]} className={`hang hang--${group.join('-')}`}>
                {(group[0] === 'flowcast' || group[0] === 'inkshift') && <Glow at={group[0]} />}
                {i === 0 && <h2 id="works-h">The works</h2>}
                {group.map((id) => (
                  <Work key={id} work={projects.find((p) => p.id === id)!} />
                ))}
              </div>
            ))}
          </section>

          <section id="evidence" className="evidence slab slab--ink" aria-labelledby="evidence-h">
            <div className="evidence__opening">
              <div className="evidence__figurehead">
                <Figure of={figures.hood} />
              </div>
              <div className="section-head">
                <h2 id="evidence-h">The evidence</h2>
                <p>One figure for each work, linked to where it comes from.</p>
              </div>
            </div>
            <ul className="evidence__list">
              {evidenceOrder.map((p) => (
                <li key={p.id} data-art={p.id}>
                  <a href={EVIDENCE[p.id]}>
                    <span className="evidence__figure">{p.proof.figure}</span>
                    <span className="evidence__label">
                      <b>{p.title}</b> {p.proof.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section id="practice" className="practice" aria-labelledby="practice-h">
            <div className="practice__view">
              <Figure of={figures.dusk} />
            </div>
            <h2 id="practice-h">Practice</h2>
            <ol className="title">
              <li>Every technical claim is traceable to code, tests or the repository.</li>
              <li>What is implemented and what is planned are always kept apart.</li>
              <li>What is missing is left out and said so, never filled in.</li>
            </ol>
          </section>

          <Chronology />
          <Materials />
          {/* One touch, and the paper splits: the way down to Contact. */}
          <div className="crack">
            <Figure of={figures.crack} />
          </div>
          <Contact />
        </Below>
      </main>
      <Below>
        <Footer slab />
      </Below>
    </>
  );
}
