import { nextProject, projectOrder, type ProjectId } from '../content/site';
import { ArrowRight } from './Icons';
import { InkCursor } from './InkCursor';

/**
 * The end of a case study: the next project, set large. Its name carries the next case
 * study's title-morph name (titleMorph.ts), so it grows into that page's headline. An ember
 * "Next" label follows the pointer over it, and ink floods the card on hover.
 */
export function NextProject({ current }: { current: ProjectId }) {
  const next = nextProject(current);
  const number = projectOrder.findIndex((p) => p.id === next.id) + 1;
  return (
    <nav className="next-project" aria-label="Next project">
      <a className="next-project__card" href={next.path} data-cursor="Next">
        <span className="next-project__label">
          Next project
          <span className="next-project__count" aria-hidden="true">
            {String(number).padStart(2, '0')} / {String(projectOrder.length).padStart(2, '0')}
          </span>
        </span>
        <span className="next-project__name" data-morph={`title-${next.id}`} data-morph-href={next.path}>
          {next.name}
        </span>
        <span className="next-project__tagline">{next.tagline}</span>
        <span className="next-project__go" aria-hidden="true">
          <ArrowRight className="next-project__arrow" />
        </span>
      </a>
      <InkCursor />
    </nav>
  );
}
