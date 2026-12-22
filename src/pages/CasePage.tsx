import { useMemo, type ReactNode } from 'react';
import { Artwork } from '../components/Artwork';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ArrowLeft, ArrowUpRight, GitHub } from '../components/Icons';
import { NextWork } from '../components/NextWork';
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

/** The cover: artwork edge to edge, with the title on a notch of paper cut out of it. */
export function CaseCover({ meta }: { meta: CaseMeta }) {
  return (
    <header className="case-cover">
      <div className="case-cover__art" data-art-surface style={{ viewTransitionName: `art-${meta.id}` }}>
        <Artwork id={meta.id} />
      </div>
      <div className="case-cover__notch">
        <a className="back-link" href={`/#${meta.id}`}>
          <ArrowLeft /> Back to the works
        </a>
        {/* The same transition names as this work's plate and title on the home page. */}
        <h1 className="case-cover__title" style={{ viewTransitionName: `title-${meta.id}` }}>
          {meta.title}
        </h1>
        <p className="case-cover__subtitle">{meta.subtitle}</p>
      </div>
      <p className="case-cover__standfirst">{meta.standfirst}</p>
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
      <main id="main" className="case">
        <CaseCover meta={meta} />
        <div className="case__layout">
          <aside className="case__margin" aria-label="About this work">
            <dl className="wall-label" data-art={meta.id}>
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
                <div key={term}>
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
                <GitHub /> Read the code on GitHub
              </a>
              <a className="button" href="/#contact">
                Get in touch
              </a>
            </div>
          </div>
        </div>
        <NextWork current={meta.id} />
      </main>
      <Footer />
    </>
  );
}
