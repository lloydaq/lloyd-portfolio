import type { ReactNode } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ArrowLeft, Download } from '../components/Icons';
import { CertificationList, EducationList, EntryList, EntryTitle, Points } from '../components/ResumeParts';
import {
  certifications,
  education,
  hackathons,
  leadership,
  resume,
  resumeProjects,
  resumeSkills,
  spokenLanguages,
} from '../content/resume';
import {
  fullHackathons,
  fullProjects,
  fullSkills,
  fullSummary,
} from '../content/resumeFull';
import { availability, profile, RESUME_FULL_PAGE, RESUME_FULL_PDF, RESUME_PAGE, RESUME_PDF, shortDate } from '../content/site';

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');

/** Turns the bare addresses in a project's status line into links, keeping the visible text. */
function linkify(text: string) {
  return text
    .split(/((?:github\.com|lloydaq\.github\.io|npmjs\.com)\/\S+|(?:scamuraii|lloyd-portfolio-sand)\.vercel\.app)/)
    .map((part, i) =>
      i % 2 ? (
        <a key={part} href={`https://${part}`}>
          {part}
        </a>
      ) : part === ' · ' ? (
        <span key={i} className="cv-item__between">
          {part}
        </span>
      ) : (
        part
      ),
    );
}

type Variant = 'short' | 'full';

/** "Lloyd Dsouza" takes one line, or two on a phone, where the second name stands on the edge of the ink. */
const [first, last] = profile.name.split(' ');

/**
 * The letterhead: the way back, the downloads and the other version in a block of ink, then the
 * name standing half in it, what he is looking for and how to reach him. It is in the page's HTML
 * (src/prerender.tsx), so it paints first; the app adds the sections under it as `children`.
 */
export function ResumeHead({ variant, children }: { variant: Variant; children?: ReactNode }) {
  const full = variant === 'full';
  return (
    <>
      <div className="resume-page__bar">
        <a className="back-link" href="/#resume">
          <ArrowLeft /> Back to the portfolio
        </a>
        <div className="actions">
          <a
            className="button button--primary"
            href={full ? RESUME_FULL_PDF : RESUME_PDF}
            download={full ? 'Lloyd-Dsouza-Resume-Detailed.pdf' : 'Lloyd-Dsouza-Resume.pdf'}
          >
            <Download /> Download PDF
          </a>
          <a className="button" href={full ? RESUME_PAGE : RESUME_FULL_PAGE}>
            {full ? 'One-page version' : 'Detailed version'}
          </a>
          <button type="button" className="button" onClick={() => window.print()}>
            Print
          </button>
        </div>
      </div>

      <article className={full ? 'cv-sheet cv-sheet--full' : 'cv-sheet'} aria-labelledby="cv-name">
        <header className="cv-sheet__head">
          <h1 id="cv-name" className="cv-sheet__name">
            {first} <span>{last}</span>
          </h1>
          <div className="cv-sheet__intro">
            <p className="cv-sheet__headline">{resume.headline}</p>
            <p className="cv-sheet__open">
              {availability.detail} · {availability.where}{' '}
              <span className="nowrap">(Last confirmed {shortDate(availability.asOf)})</span>
            </p>
          </div>
          <p className="cv-sheet__contact">
            <span>{resume.location}</span>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href={profile.linkedin}>{strip(profile.linkedin)}</a>
            <a href={profile.github}>{strip(profile.github)}</a>
            <a href="https://lloyd-portfolio-sand.vercel.app">lloyd-portfolio-sand.vercel.app</a>
          </p>
        </header>
        {children}
      </article>
    </>
  );
}

/** A bar of ink across the sheet, the section's name cut into it, its entries beside it. */
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="cv-section" aria-labelledby={id}>
      <h2 id={id} className="cv-section__title">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Project({ name, links, points, children }: { name: string; links: string; points: string[]; children: ReactNode }) {
  return (
    <li className="cv-item cv-item--work">
      <div className="cv-item__head">
        <EntryTitle title={name}>{linkify(links)}</EntryTitle>
        {children}
      </div>
      <Points items={points} />
    </li>
  );
}

/**
 * The résumé, in two versions. `short` is one printable sheet sized for one A4 page;
 * `full` keeps every detail and runs to as many pages as it needs. On screen the whole page is
 * the sheet, set in three columns: section, what it was, what came of it. In print (and in the
 * PDFs made by scripts/make-resume-pdf.mjs) it is one plain column, black on white.
 */
export function ResumePage({ variant = 'short' }: { variant?: Variant }) {
  const full = variant === 'full';
  return (
    <>
      <Header base="/" />
      <main id="main" className="resume-page">
        <ResumeHead variant={variant}>
          {full && (
            <Section id="cv-summary" title="Summary">
              <p className="cv-summary">{fullSummary}</p>
            </Section>
          )}

          <Section id="cv-education" title="Education">
            <EducationList items={education} />
          </Section>

          <Section id="cv-projects" title="Projects">
            <ul className="cv-list">
              {full
                ? fullProjects.map((p) => (
                    <Project key={p.id} name={p.name} links={p.links} points={p.points}>
                      <p className="cv-item__meta">{p.context}</p>
                      <p className="cv-item__meta">
                        <strong>Stack:</strong> {p.stack}
                      </p>
                    </Project>
                  ))
                : resumeProjects.map((p) => (
                    <Project key={p.id} name={p.name} links={p.status} points={p.points}>
                      <p className="cv-item__meta">{p.stack}</p>
                    </Project>
                  ))}
            </ul>
          </Section>

          <Section id="cv-hackathons" title="Hackathons">
            <EntryList items={full ? fullHackathons : hackathons} />
          </Section>

          <Section id="cv-skills" title="Skills">
            {/* One line per group, label and values in the same element, so the PDF's text
                layer reads "Languages: Python, ..." in order for applicant tracking systems. */}
            <ul className="cv-skills">
              {[...(full ? fullSkills : resumeSkills), { name: 'Spoken', items: spokenLanguages }].map((g) => (
                <li key={g.name}>
                  <strong>{g.name}:</strong> {g.items.join(', ')}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="cv-cert" title="Certification">
            <CertificationList items={certifications} />
          </Section>

          <Section id="cv-leadership" title="Leadership">
            <EntryList items={leadership} />
          </Section>
        </ResumeHead>
      </main>
      <Footer />
    </>
  );
}
