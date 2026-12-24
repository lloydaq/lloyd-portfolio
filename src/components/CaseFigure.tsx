import type { Screenshot } from '../content/site';
import { FullSizeLink, ThemedShot } from './ThemedShot';

/** One screenshot, large, right after the text it illustrates (see .case__gallery). */
export function CaseFigure({ n, shot }: { n: number; shot: Screenshot | undefined }) {
  if (!shot) return null;
  return (
    <div className="case__gallery">
      <figure className="figure case__gallery-lead">
        <div className="figure__frame">
          <ThemedShot shot={shot} sizes="(min-width: 64rem) 70vw, 97vw" />
        </div>
        <figcaption>
          <b>Figure {n}.</b> {shot.caption}
          <FullSizeLink shot={shot} />
        </figcaption>
      </figure>
    </div>
  );
}
