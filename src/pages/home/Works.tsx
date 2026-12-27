import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Artwork } from '../../components/Artwork';
import { Whole } from '../../components/Code';
import { Glow } from '../../components/Glow';
import { Straddle } from '../../components/Straddle';
import { ThemedShot } from '../../components/ThemedShot';
import { switchTheme } from '../../components/themeSwitch';
import { projects, type Project } from '../../content/showcase';
import { catalogue, shortDate, type WorkId } from '../../content/site';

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
        {/* The sheet of the pile: on phones it stays under the bar while the label comes over it. */}
        <div className="plate__sheet">
          <div className="plate__print" data-art={work.id} data-art-surface data-morph={`art-${work.id}`} data-morph-href={work.caseStudy}>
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

/** Works that hang together: pairs overlap, the others have the wall to themselves. */
const WALL: readonly (readonly WorkId[])[] = [['tnd', 'datasentry'], ['flowcast'], ['campussignal', 'scamuraii'], ['inkshift']];

export function Works() {
  return (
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
  );
}
