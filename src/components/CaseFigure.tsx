import type { Screenshot } from '../content/site';
import { FullSizeLink, ThemedShot } from './ThemedShot';

/** One screenshot, large, right after the text it illustrates. */
export function CaseFigure({ n, shot }: { n: number; shot: Screenshot | undefined }) {
  if (!shot) return null;
  return (
    <figure id={`figure-${n}`} className="figure case__shot">
      <div className="figure__frame">
        <ThemedShot shot={shot} sizes="(min-width: 64rem) 70vw, 97vw" />
      </div>
      <figcaption>
        <b>Figure {n}.</b> {shot.caption}
        <FullSizeLink shot={shot} />
      </figcaption>
    </figure>
  );
}
