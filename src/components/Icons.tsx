import type { SVGProps } from 'react';

// One stroke icon set, 24px grid, 1.75 stroke. Brand marks are simplified
// single-colour glyphs. All decorative: the surrounding control is labelled.
type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const ArrowUpRight = (p: IconProps) => (
  <Base data-icon="arrow-up-right" {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </Base>
);

export const ArrowRight = (p: IconProps) => (
  <Base data-icon="arrow-right" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);

export const Download = (p: IconProps) => (
  <Base data-icon="download" {...p}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Base>
);

export const ArrowLeft = (p: IconProps) => (
  <Base data-icon="arrow-left" {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Base>
);

/** Motion on: three ripples. */
export const Waves = (p: IconProps) => (
  <Base data-icon="waves" {...p}>
    <path d="M3 8c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 13c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 18c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0" />
  </Base>
);

/** Motion reduced: the ripples, struck through. */
export const Still = (p: IconProps) => (
  <Base data-icon="still" {...p}>
    <path d="M3 8c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 13c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 18c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M4 3l16 18" />
  </Base>
);

export const Close = (p: IconProps) => (
  <Base data-icon="close" {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
);

export const GitHub = (p: IconProps) => (
  <Base data-icon="github" {...p}>
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  </Base>
);

export const Search = (p: IconProps) => (
  <Base data-icon="search" {...p}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </Base>
);

/** A drop of ink, half filled: the theme switch. */
export const Drop = (p: IconProps) => (
  <Base data-icon="drop" {...p}>
    <path d="M12 3c3.6 4.6 6.2 7.9 6.2 11.2a6.2 6.2 0 0 1-12.4 0C5.8 10.9 8.4 7.6 12 3Z" />
    <path d="M12 3v17.4a6.2 6.2 0 0 0 6.2-6.2C18.2 10.9 15.6 7.6 12 3Z" fill="currentColor" />
  </Base>
);
