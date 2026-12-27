import type { Figure as FigureData } from '../content/site';

/** One of the page's four pictures, in the smallest copy that fits. The one on the cover is fetched first. */
export function Figure({ of, first = false }: { of: FigureData; first?: boolean }) {
  const set = (format: string) => of.widths.map((w) => `/figures/${of.name}-${w}.${format} ${w}w`).join(', ');
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={of.sizes} />
      <img
        src={`/figures/${of.name}-${of.widths[0]}.webp`}
        srcSet={set('webp')}
        sizes={of.sizes}
        width={of.width}
        height={of.height}
        alt={of.alt}
        {...(first ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const, decoding: 'async' as const })}
      />
    </picture>
  );
}
