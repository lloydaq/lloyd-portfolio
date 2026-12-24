export type ArtId = 'cover' | 'tnd' | 'datasentry' | 'flowcast' | 'campussignal' | 'scamuraii' | 'inkshift';

/** Colours come from the page's CSS (styles/art.css), so each theme has one source. */
export interface Tones {
  /** The sheet the print is pulled on. */
  ground: string;
  /** The block: the solid mass that is inked, then cut. */
  block: string;
  /** Two further inks, used sparingly. */
  a: string;
  b: string;
  /** Cover only: one ink from each project's print. */
  extra: string[];
}

export interface Pointer {
  x: number;
  y: number;
  /** 0..1: eased in while a mouse is over the artwork, eased out after it leaves. */
  on: number;
}

/** The part of a 2D context the artworks use, so a poster script can record it as SVG. */
export type Pen = Pick<
  CanvasRenderingContext2D,
  'beginPath' | 'moveTo' | 'lineTo' | 'quadraticCurveTo' | 'arc' | 'closePath' | 'stroke' | 'fill' | 'strokeStyle' | 'fillStyle' | 'lineWidth' | 'lineCap' | 'lineJoin'
>;

export interface Stage {
  w: number;
  h: number;
  seed: number;
  tones: Tones;
  /** Fewer marks on small or low-power screens. */
  density: number;
}

export interface Piece {
  /** Draws the whole picture at time `t` (seconds). Same `t`, same picture. */
  draw(pen: Pen, t: number, pointer: Pointer): void;
  /** A press on the artwork. */
  press?(x: number, y: number, t: number): void;
  /** The moment used for still frames and posters. */
  still: number;
}

export type Make = (stage: Stage) => Piece;
