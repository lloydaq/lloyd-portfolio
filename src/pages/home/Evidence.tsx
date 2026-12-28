import type { CSSProperties, FocusEvent } from 'react';
import { Figure } from '../../components/Figure';
import { inkshiftRepo } from '../../content/inkshift';
import { projects } from '../../content/showcase';
import { figures, type WorkId } from '../../content/site';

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

/**
 * Where the figures share one screen, the keyboard brings its own to the front: the page goes to the
 * middle of its hold. In shares of the way, as evidence.css has it: 90 for each figure, 480 in all.
 */
const showFigure = ({ target, currentTarget: list }: FocusEvent<HTMLElement>) => {
  const sheet = target.parentElement!;
  if (getComputedStyle(sheet).position !== 'sticky' || !target.matches(':focus-visible')) return;
  const share = (90 * [...list.children].indexOf(sheet) + 15) / 480;
  window.scrollTo({ top: list.getBoundingClientRect().top + scrollY + share * (list.offsetHeight - sheet.offsetHeight), behavior: 'instant' });
};

export function Evidence() {
  return (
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
      <ul role="list" className="evidence__list" onFocus={showFigure}>
        {evidenceOrder.map((p, i) => (
          <li key={p.id} data-art={p.id} style={{ '--i': i } as CSSProperties}>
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
  );
}
