import { Fragment } from 'react';
import type { Certification, Education, Entry } from '../content/resume';

/** Building blocks of the two résumé pages. */

/** Turns the bare addresses in a line into links, keeping the visible text. */
function linkify(text: string) {
  return text
    .split(/((?:github\.com|lloydaq\.github\.io|npmjs\.com)\/\S+|(?:scamuraii|lloyd-portfolio-sand)\.vercel\.app)/)
    .map((part, i) =>
      i % 2 ? (
        <a key={part} href={`https://${part}`}>
          {part}
        </a>
      ) : (
        part
      ),
    );
}

/**
 * The facts in "one · two · three". In print they share a line, dots between, so the PDF's text
 * layer reads in order; on screen each has a line of its own and no dot is left at the end of one.
 */
export function Facts({ text }: { text: string }) {
  return text.split(' · ').map((fact, i) => (
    <Fragment key={fact}>
      {i > 0 && <span className="cv-dot"> · </span>}
      {/* "CGPA 8.43" never breaks between the two. */}
      <span className={/^\S+ \S+$/.test(fact) ? 'cv-fact nowrap' : 'cv-fact'}>{linkify(fact)}</span>
    </Fragment>
  ));
}

/** What it was, then where. */
export function EntryTitle({ title, context }: { title: string; context: string }) {
  return (
    <div className="cv-item__title">
      <h3>{title}</h3>{' '}
      <span className="cv-item__context">
        <span className="cv-dot">· </span>
        <Facts text={context} />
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
          <EntryTitle title={e.title} context={`${e.school} · ${e.detail}`} />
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
          <EntryTitle title={e.title} context={e.context} />
          {e.role && (
            <p className="cv-item__meta">
              <Facts text={e.role} />
            </p>
          )}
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
          <EntryTitle title={c.name} context={c.issuer} />
          <p className="cv-item__meta">
            <Facts text={[c.when, c.detail].filter(Boolean).join(' · ')} />
            {c.verify && (
              <>
                <span className="cv-dot"> · </span>
                <span className="cv-fact">
                  Verify:{' '}
                  {c.verify.map((v, i) => (
                    <span key={v.url}>
                      {i > 0 && ', '}
                      <a href={v.url}>{v.label}</a>
                    </span>
                  ))}
                </span>
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
