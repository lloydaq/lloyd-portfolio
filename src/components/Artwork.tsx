import { useEffect, useRef } from 'react';
import type { ArtId } from '../art/types';

interface ArtworkProps {
  id: ArtId;
  className?: string;
}

/**
 * One artwork. The poster is part of the page and paints with it; the canvas and the code
 * that draws it arrive once the page is idle and the work is close to the screen, and take
 * over in place. Where canvas is missing, the poster simply stays.
 */
export function Artwork({ id, className = '' }: ArtworkProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof IntersectionObserver === 'undefined') return;
    let gone = false;
    let takeDown: (() => void) | null = null;
    const start = async () => {
      const { hang } = await import('../art/engine');
      if (gone) return;
      takeDown = await hang(canvas, id);
      if (gone) takeDown?.();
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        near.disconnect();
        if ('requestIdleCallback' in window) window.requestIdleCallback(() => void start(), { timeout: 1500 });
        else setTimeout(() => void start(), 200);
      },
      { rootMargin: '300px' },
    );
    near.observe(canvas);
    return () => {
      gone = true;
      near.disconnect();
      takeDown?.();
    };
  }, [id]);

  return (
    <div className={`art ${className}`} data-art={id} aria-hidden="true">
      <Poster id={id} />
      <canvas ref={ref} />
    </div>
  );
}

/** The still picture, drawn from public/art with the page's own colours. */
function Poster({ id }: { id: ArtId }) {
  // The cover's goes with the name: see CoverPoster.
  if (id === 'cover') return null;
  if (id === 'inkshift') return <Svg file={id} box="0 0 1200 900" />;
  // Composed for a plate and for a study's wide cover, so the canvas takes over in place.
  return (
    <>
      <Svg file={id} box="0 0 1200 900" className="art__tall" />
      <Svg file={`${id}-wide`} box="0 0 1500 420" className="art__wide" />
    </>
  );
}

/**
 * The cover's still cuts, composed once for wide screens and once for tall ones. Its unit is
 * a 2000th of the name's measure and its origin the name's corner, so the cuts sit in the
 * letters at any size.
 */
export function CoverPoster() {
  return (
    <span className="cover__poster" data-art="cover" aria-hidden="true">
      <Svg file="cover" box="0 0 2000 2000" className="art__wide" />
      <Svg file="cover-phone" box="0 0 2000 2000" className="art__tall" />
    </span>
  );
}

function Svg({ file, box, className = '' }: { file: string; box: string; className?: string }) {
  return (
    <svg className={`art__poster ${className}`} viewBox={box} preserveAspectRatio="xMidYMid slice" focusable="false">
      <use href={`/art/${file}.svg#art`} />
    </svg>
  );
}
