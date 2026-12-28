import { useMemo, type ReactNode } from 'react';
import { Artwork } from '../components/Artwork';
import { Below } from '../components/Below';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ArrowLeft, ArrowUpRight, GitHub } from '../components/Icons';
import { NextWork } from '../components/NextWork';
import { Straddle } from '../components/Straddle';
import { useActiveSection } from '../components/useActiveSection';
import { catalogue, shortDate, type ProjectId } from '../content/site';

export interface CaseMeta {
  id: ProjectId;
  title: string;
  subtitle: string;
  standfirst: string;
  /** Rows of the wall label, after the ones every work has. */
  facts: readonly (readonly [term: string, value: string])[];
  repo: string;
  demo?: { href: string; label: string };
  sections: readonly { id: string; label: string }[];
}

/** The cover: the print edge to edge, with the title standing half in its ink. */
function CaseCover({ meta }: { meta: CaseMeta }) {
  return (
    <header className="case-cover" data-art={meta.id}>
      {/* The same transition names as this work's print and title on the home page. */}
      <div className="case-cover__print" data-art-surface style={{ viewTransitionName: `art-${meta.id}` }}>
        <Artwork id={meta.id} />
      </div>
      <Straddle art={meta.id} name={`title-${meta.id}`}>
        <h1 className="straddle__word">{meta.title}</h1>
      </Straddle>
      <div className="case-cover__foot">
        <a className="back-link" href={`/#${meta.id}`}>
          <ArrowLeft /> Back to the works
        </a>
        <div>
          <p className="meta">
            No. {catalogue[meta.id].no} · {catalogue[meta.id].status}
          </p>
          <p className="title">{meta.subtitle}</p>
          <p className="case-cover__standfirst">{meta.standfirst}</p>
        </div>
      </div>
    </header>
  );
}

/** The layout all five case studies share: cover, wall label in the margin, numbered sections. */
export function CasePage({ meta, children }: { meta: CaseMeta; children: ReactNode }) {
  const active = useActiveSection(useMemo(() => meta.sections.map((s) => s.id), [meta]));
  const work = catalogue[meta.id];
  return (
    <>
      <Header base="/" />
      <main id="main" className="case" data-art={meta.id}>
        <CaseCover meta={meta} />
        <Below>
          <div className="case__layout">
            <aside className="case__margin" aria-label="About this work">
              <dl className="wall-label terms" data-art={meta.id}>
                <div>
                  <dt>Catalogue</dt>
                  <dd>No. {work.no}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <b>{work.status}.</b> {work.caveat}
                  </dd>
                </div>
                {meta.facts.map(([term, value]) => (
                  <div key={term} id={`fact-${term.toLowerCase()}`}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
                <div>
                  <dt>Commits</dt>
                  <dd>
                    First {shortDate(work.first)}, latest {shortDate(work.latest)}
                  </dd>
                </div>
              </dl>
              <p className="case__links">
                <a href={meta.repo} rel="noopener">
                  <GitHub /> View the repository <ArrowUpRight />
                </a>
                {meta.demo && (
                  <a href={meta.demo.href} rel="noopener">
                    {meta.demo.label} <ArrowUpRight />
                  </a>
                )}
              </p>
              <nav className="case__toc" aria-label="Case study sections">
                <ol>
                  {meta.sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
            <div className="case__body">
              {children}
              <div className="actions case__end">
                <a className="button button--primary" href={meta.repo} rel="noopener">
                  <span className="button__face">
                    <GitHub /> Read the code on GitHub
                  </span>
                </a>
                <a className="button" href="/#contact">
                  Get in touch
                </a>
              </div>
            </div>
          </div>
          <NextWork current={meta.id} />
        </Below>
      </main>
      <Below>
        <Footer />
      </Below>
    </>
  );
}
