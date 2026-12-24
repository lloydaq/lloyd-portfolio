import { Fragment, type ReactNode } from 'react';
import type { Certification, Education, Entry } from '../content/resume';

/** Building blocks of the two résumé pages. */

/**
 * What it was, then where. Both share one line in print, so the PDF's text layer reads
 * "TND · runs locally, ..." in order; on screen each has its own place and the dot between goes.
 */
export function EntryTitle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="cv-item__title">
      <h3>{title}</h3>{' '}
      <span className="cv-item__context">
        <span className="cv-item__dot">· </span>
        {children}
      </span>
    </div>
  );
}

export function Points({ items }: { items: string[] }) {
  return (
    <ul className="cv-points">
      {items.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}

export function EducationList({ items }: { items: Education[] }) {
  return (
    <ul className="cv-list cv-list--edu">
      {items.map((e) => (
        <li key={e.title} className="cv-item">
          <EntryTitle title={e.title}>
            {e.school}
            {/* "CGPA 8.43" never breaks between the two. */}
            {e.detail.split(' · ').map((fact) => (
              <Fragment key={fact}>
                {' · '}
                <span className="nowrap">{fact}</span>
              </Fragment>
            ))}
          </EntryTitle>
        </li>
      ))}
    </ul>
  );
}

export function EntryList({ items }: { items: Entry[] }) {
  return (
    <ul className="cv-list">
      {items.map((e) => (
        <li key={e.title} className="cv-item">
          <EntryTitle title={e.title}>{e.context}</EntryTitle>
          {e.role && <p className="cv-item__meta">{e.role}</p>}
          {e.points.length > 0 && <Points items={e.points} />}
        </li>
      ))}
    </ul>
  );
}

export function CertificationList({ items }: { items: Certification[] }) {
  return (
    <ul className="cv-list">
      {items.map((c) => (
        <li key={c.name} className="cv-item">
          <EntryTitle title={c.name}>{c.issuer}</EntryTitle>
          <p className="cv-item__meta">
            {c.when}
            {c.detail && (
              <>
                {' '}
                <span aria-hidden="true">·</span> {c.detail}
              </>
            )}
            {c.verify && (
              <>
                {' '}
                <span aria-hidden="true">·</span> Verify:{' '}
                {c.verify.map((v, i) => (
                  <span key={v.url}>
                    {i > 0 && ', '}
                    <a href={v.url}>{v.label}</a>
                  </span>
                ))}
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
