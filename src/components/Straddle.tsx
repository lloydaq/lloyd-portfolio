import type { ReactNode } from 'react';
import type { ArtId } from '../art/types';

interface StraddleProps {
  /** The work whose ink the block is printed in. */
  art: Exclude<ArtId, 'cover'>;
  /** Shared transition name (`title-<id>`) and the page it leads to: see titleMorph.ts. */
  morph?: string;
  morphHref?: string;
  /** Set for good on a page that has only this one title: its own case study. */
  name?: string;
  /** The heading (or span) that carries the words; give it `straddle__word`. */
  children: ReactNode;
}

/**
 * The site's signature: a title that stands half in a block of ink and half on paper, paper
 * letters above the line and ink letters below it. The size comes from `--size` in CSS.
 */
export function Straddle({ art, morph, morphHref, name, children }: StraddleProps) {
  return (
    <div className="straddle" data-art={art} data-morph={morph} data-morph-href={morphHref} style={name ? { viewTransitionName: name } : undefined}>
      {children}
    </div>
  );
}
