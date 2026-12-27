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
  );
}
