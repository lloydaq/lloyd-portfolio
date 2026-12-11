import type { ShowcaseId } from '../content/showcase';

/**
 * Each project's mark, drawn for this site from what the project does: TND a claim held up
 * to a lens, DataSentry a table with one flagged cell, FlowCast a forecast running ahead of
 * the readings, CampusSignal separate colleges on one platform, Scamuraii a call's voice inside
 * a shield, Inkshift a drop of ink.
 * Drawn in currentColor.
 */
const paths: Record<ShowcaseId, React.ReactNode> = {
  tnd: (
    <>
      <circle cx="13" cy="13" r="7.5" />
      <path d="M18.5 18.5 26 26M9.5 11h7M9.5 15h4.5" />
    </>
  ),
  datasentry: (
    <>
      <rect x="4" y="5" width="24" height="22" rx="2" />
      <path d="M4 12h24M4 19.5h24M12 5v22M20 5v22" />
      <rect x="20" y="12" width="8" height="7.5" className="sigil__fill" />
    </>
  ),
  flowcast: (
    <>
      <path d="M3 22c3-1 4-9 7-9s4 6 7 6 3-7 5-7" />
      <path d="M22 12c2 0 3 4 5 4" strokeDasharray="1.5 2.5" />
      <circle cx="22" cy="12" r="1.6" className="sigil__fill" />
    </>
  ),
  campussignal: (
    <>
      <circle cx="9" cy="10" r="4.5" />
      <circle cx="23" cy="10" r="4.5" />
      <circle cx="16" cy="22" r="4.5" />
      <path d="M3 29h26" />
    </>
  ),
  scamuraii: (
    <>
      <path d="M16 3.5 27 7.5v7.5c0 6.8-4.6 11.6-11 13.5C9.6 26.6 5 21.8 5 15V7.5Z" />
      <path d="M9.5 16h2.3l1.6-3.6 2.2 7.6 2.2-8.6 1.6 4.6h3.1" />
    </>
  ),
  inkshift: (
    <>
      <path d="M16.6 4c3 .2 4.2 3.3 6.6 4.4 2.7 1.1 5.9.6 6.9 3.4.9 2.9-1.5 5-1.8 7.6-.3 2.9 1.5 5.7-.6 7.8-2.2 2.1-5.3.5-8.2 1.1-2.6.6-4.7 3.1-7.3 2.1-2.7-1-2.5-4.3-4.2-6.3C6 22 2.8 21.3 2.4 18.4c-.4-3 2.8-4.4 3.9-7.1 1.2-2.7.5-6 3.3-7.2 2.4-1 4.2-.5 6.9-.4Z" />
    </>
  ),
};

export function Sigil({ id, className = 'sigil' }: { id: ShowcaseId; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {paths[id]}
    </svg>
  );
}
