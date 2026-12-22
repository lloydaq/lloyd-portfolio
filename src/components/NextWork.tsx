import { catalogue, nextProject, type ProjectId } from '../content/site';
import { Artwork } from './Artwork';
import { ArrowRight } from './Icons';

/** The end of a case study: the next work, hung large. Its plate and title become that page's. */
export function NextWork({ current }: { current: ProjectId }) {
  const next = nextProject(current);
  return (
    <nav className="next-work" aria-label="Next work">
      <a className="next-work__link" href={next.path}>
        <span className="next-work__plate" data-morph={`art-${next.id}`} data-morph-href={next.path}>
          <Artwork id={next.id} />
        </span>
        <span className="next-work__label">
          <span className="meta">Next, No. {catalogue[next.id].no}</span>
          <span className="next-work__name" data-morph={`title-${next.id}`} data-morph-href={next.path}>
            {next.name}
          </span>
          <span className="next-work__tagline">
            {next.tagline} <ArrowRight />
          </span>
        </span>
      </a>
    </nav>
  );
}
