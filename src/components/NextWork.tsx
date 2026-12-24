import { catalogue, nextProject, type ProjectId } from '../content/site';
import { Artwork } from './Artwork';
import { ArrowRight } from './Icons';
import { Straddle } from './Straddle';

/** The end of a case study: the next work, hung large. Its print and title become that page's. */
export function NextWork({ current }: { current: ProjectId }) {
  const next = nextProject(current);
  return (
    <nav className="next-work" aria-label="Next work">
      <a className="next-work__link" href={next.path}>
        <div className="next-work__print" data-morph={`art-${next.id}`} data-morph-href={next.path}>
          <Artwork id={next.id} />
        </div>
        <Straddle art={next.id} morph={`title-${next.id}`} morphHref={next.path}>
          <span className="straddle__word">{next.title ?? next.name}</span>
        </Straddle>
        <div className="next-work__foot">
          <span className="meta">Next, No. {catalogue[next.id].no}</span>
          <span className="title">
            {next.title && `${next.name}. `}
            {next.tagline} <ArrowRight />
          </span>
        </div>
      </a>
    </nav>
  );
}
