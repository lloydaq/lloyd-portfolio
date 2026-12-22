import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { ArrowLeft, Download } from '../components/Icons';
import { CertificationList, EducationList, EntryList } from '../components/ResumeParts';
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
      ) : (
        part
      ),
    );
}

type Variant = 'short' | 'full';

/** Above the sheet, on screen only: the way back, the downloads and the other version. */
export function ResumeHead({ variant }: { variant: Variant }) {
  const full = variant === 'full';
  return (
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
  );
}

/**
 * The résumé, in two versions. `short` is one printable sheet sized for one A4 page;
 * `full` keeps every detail and runs to as many pages as it needs. On screen each is a sheet
 * of paper on the gallery wall; in print (and in the PDFs made by scripts/make-resume-pdf.mjs)
 * only the sheet remains, black on white.
 */
export function ResumePage({ variant = 'short' }: { variant?: Variant }) {
  const full = variant === 'full';
  return (
    <>
      <Header base="/" />
      <main id="main" className="resume-page">
        <ResumeHead variant={variant} />

          <article className={full ? 'cv-sheet cv-sheet--full' : 'cv-sheet'} aria-labelledby="cv-name">
            <header className="cv-sheet__head">
              <h1 id="cv-name" className="cv-sheet__name">
                {profile.name}
              </h1>
              <p className="cv-sheet__headline">{resume.headline}</p>
              <p className="cv-sheet__open">
                {availability.detail} · {availability.where} <span className="nowrap">(Last confirmed {shortDate(availability.asOf)})</span>
              </p>
              <p className="cv-sheet__contact">
                <span>{resume.location}</span>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
                <a href={profile.linkedin}>{strip(profile.linkedin)}</a>
                <a href={profile.github}>{strip(profile.github)}</a>
                <a href="https://lloyd-portfolio-sand.vercel.app">lloyd-portfolio-sand.vercel.app</a>
              </p>
            </header>

            {full && (
              <section className="cv-section" aria-labelledby="cv-summary">
                <h2 id="cv-summary" className="cv-section__title">
                  Summary
                </h2>
                <p className="cv-summary">{fullSummary}</p>
              </section>
            )}

            <section className="cv-section" aria-labelledby="cv-education">
              <h2 id="cv-education" className="cv-section__title">
                Education
              </h2>
              <EducationList items={education} />
            </section>

            <section className="cv-section" aria-labelledby="cv-projects">
              <h2 id="cv-projects" className="cv-section__title">
                Projects
              </h2>
              {full ? (
                <ul className="cv-list">
                  {fullProjects.map((p) => (
                    <li key={p.id} className="cv-item">
                      <p className="cv-item__title">
                        {p.name} <span className="cv-item__context">· {linkify(p.links)}</span>
                      </p>
                      <p className="cv-item__meta">{p.context}</p>
                      <p className="cv-item__meta">
                        <strong>Stack:</strong> {p.stack}
                      </p>
                      <ul className="cv-points">
                        {p.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="cv-list">
                  {resumeProjects.map((p) => (
                    <li key={p.id} className="cv-item">
                      <p className="cv-item__title">
                        {p.name} <span className="cv-item__context">· {linkify(p.status)}</span>
                      </p>
                      <p className="cv-item__meta">{p.stack}</p>
                      <ul className="cv-points">
                        {p.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="cv-section" aria-labelledby="cv-hackathons">
              <h2 id="cv-hackathons" className="cv-section__title">
                Hackathons
              </h2>
              <EntryList items={full ? fullHackathons : hackathons} />
            </section>

            <section className="cv-section" aria-labelledby="cv-skills">
              <h2 id="cv-skills" className="cv-section__title">
                Skills
              </h2>
              {/* One line per group, label and values in the same element, so the PDF's text
                  layer reads "Languages: Python, ..." in order for applicant tracking systems. */}
              <ul className="cv-skills">
                {[...(full ? fullSkills : resumeSkills), { name: 'Spoken', items: spokenLanguages }].map((g) => (
                  <li key={g.name}>
                    <strong>{g.name}:</strong> {g.items.join(', ')}
                  </li>
                ))}
              </ul>
            </section>

            <section className="cv-section" aria-labelledby="cv-cert">
              <h2 id="cv-cert" className="cv-section__title">
                Certification
              </h2>
              <CertificationList items={certifications} />
            </section>

            <section className="cv-section" aria-labelledby="cv-leadership">
              <h2 id="cv-leadership" className="cv-section__title">
                Leadership
              </h2>
              <EntryList items={leadership} />
            </section>
          </article>
      </main>
      <Footer />
    </>
  );
}
