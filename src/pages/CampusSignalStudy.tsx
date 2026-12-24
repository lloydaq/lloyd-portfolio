import { Fragment } from 'react';
import { CaseFigure } from '../components/CaseFigure';
import { Whole } from '../components/Code';
import {
  campusSignal,
  decisions,
  issueTransitions,
  limitations,
  modules,
  roadmap,
  screenshots,
  securityPoints,
} from '../content/campussignal';
import { campusSignalRepo } from '../content/site';
import { CasePage, type CaseMeta } from './CasePage';

export const meta: CaseMeta = {
  id: 'campussignal',
  title: campusSignal.name,
  subtitle: campusSignal.tagline,
  standfirst: campusSignal.summary,
  facts: [
    ['Role', 'Sole developer: requirements, architecture, backend, database, frontend, tests'],
    ['Stack', campusSignal.stack],
    ['Progress', 'Phases 0–6 and 8 done; 7 (Academic Hub) and 9 (hardening) merged, awaiting sign-off; 10 (pilot launch) to come'],
  ],
  repo: campusSignalRepo,
  sections: [
    { id: 'problem', label: 'Problem' },
    { id: 'users', label: 'Intended users' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'isolation', label: 'College isolation' },
    { id: 'issues', label: 'Campus issues' },
    { id: 'decisions', label: 'Engineering decisions' },
    { id: 'security', label: 'Security' },
    { id: 'testing', label: 'Testing' },
    { id: 'limitations', label: 'Limitations' },
    { id: 'future', label: 'Future work' },
  ],
};

const requestPath = [
  ['Session', 'An HttpOnly cookie identifies the signed-in user; writes also need the CSRF token and a same-site Origin'],
  ['Membership', 'The user’s one active membership fixes the college; nothing in the request can change it'],
  ['Repository', 'Every query is scoped to that college_id'],
  ['Policy', 'One function in app/policies/ decides each permission, for lists, counts and single reads alike'],
  ['Answer', 'Anything outside the college answers 404, the same as something that does not exist'],
] as const;

/** Finished phases, then open ones: two lists, so the ink rule between them shows the split. */
const phases = (['done', 'open'] as const).map((status) => roadmap.filter((item) => item.status === status));

const codeNames = /((?:backend\/)?app\/policies\/|\(college_id, id\)|college_id)/;
const adrNumbers = /(ADR-\d+)/;

/** Sets paths and columns as code. They and the ADR numbers stay whole: no line ends inside one. */
function Refs({ text }: { text: string }) {
  return text.split(codeNames).map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="nowrap">
        {part}
      </code>
    ) : (
      <Whole key={i} text={part} match={adrNumbers} as="span" />
    ),
  );
}

export function CampusSignalStudy() {
  const [home, issue, notices] = screenshots;

  return (
    <CasePage meta={meta}>
      <section id="problem" className="case__section" aria-labelledby="problem-h">
        <h2 id="problem-h">The problem</h2>
        <div className="prose">
          <p>
            Students and staff juggle disconnected college websites, messaging groups and notice boards.
            An urgent notice gets buried in a chat, a broken projector is reported to whoever is nearby
            and never followed up, and timetables and attendance live somewhere else again.
          </p>
          <p>
            CampusSignal brings notices, department pages, a moderated community, academic records and
            problem reporting into one place, for many colleges at once,{' '}
            <a href="#isolation">without any college ever seeing another’s data</a>.
          </p>
        </div>
        <p className="callout">{campusSignal.disclaimer}</p>
        <CaseFigure n={1} shot={home} />
      </section>

      <section id="users" className="case__section" aria-labelledby="users-h">
        <h2 id="users-h">Intended users</h2>
        <div className="prose">
          <p>
            Students, faculty and staff of a college, each seeing what their role allows: students read
            notices, follow their classes and report problems; faculty record attendance and results
            for the sections they teach; college and department admins publish, triage and moderate.
            Platform operators onboard colleges but cannot read any college’s data.
          </p>
        </div>
      </section>

      <section id="architecture" className="case__section" aria-labelledby="architecture-h">
        <h2 id="architecture-h">Architecture</h2>
        <div className="prose">
          <p>
            A modular monolith: one FastAPI backend with routers, policies, services and repositories
            over PostgreSQL, and a React single-page app served from the same origin. There is no Redis,
            queue or WebSocket server; an hourly jobs command handles the retention purges.
          </p>
        </div>
        <table className="spec-table spec-table--stack">
          <caption>
            Product areas and the backend modules that own them, under{' '}
            <code className="nowrap">backend/app/</code>
          </caption>
          <thead>
            <tr>
              <th scope="col">Area</th>
              <th scope="col">What it does</th>
              <th scope="col">Module</th>
            </tr>
          </thead>
          <tbody>
            {modules.map(([area, does, files]) => (
              <tr key={area}>
                <th scope="row">{area}</th>
                <td data-label="What it does">{does}</td>
                <td data-label="Module">
                  {files.split(', ').map((file, i) => (
                    <Fragment key={file}>
                      {i > 0 && ', '}
                      <code className="nowrap">{file}</code>
                    </Fragment>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="isolation" className="case__section" aria-labelledby="isolation-h">
        <h2 id="isolation-h">College isolation</h2>
        <div className="prose">
          <p>
            Isolation is the core requirement, so it is enforced at every layer a request passes
            through, and the database backs it up with{' '}
            <a href="#decisions">composite foreign keys</a>.
          </p>
        </div>
        <table className="spec-table spec-table--stack">
          <caption>How a campus request is scoped</caption>
          <thead>
            <tr>
              <th scope="col">Layer</th>
              <th scope="col">What it enforces</th>
            </tr>
          </thead>
          <tbody>
            {requestPath.map(([layer, does]) => (
              <tr key={layer}>
                <th scope="row">{layer}</th>
                <td>
                  <Refs text={does} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <CaseFigure n={2} shot={notices} />
      </section>

      <section id="issues" className="case__section" aria-labelledby="issues-h">
        <h2 id="issues-h">Campus issues</h2>
        <div className="prose">
          <p>
            A reported problem follows a fixed lifecycle, written as a pure transition table with no
            database code so every transition can be tested on its own. The reporter is notified of
            every status change, and internal notes never reach them.
          </p>
        </div>
        <table className="spec-table spec-table--stack">
          <caption>
            Transitions, from <code className="nowrap">services/issues/state_machine.py</code>
          </caption>
          <thead>
            <tr>
              <th scope="col">Change</th>
              <th scope="col">Who may make it</th>
              <th scope="col" className="nowrap">
                Note required
              </th>
            </tr>
          </thead>
          <tbody>
            {issueTransitions.map(([change, who, note]) => (
              <tr key={change}>
                <th scope="row">{change}</th>
                <td data-label="Who may make it">{who}</td>
                <td data-label="Note required">{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <CaseFigure n={3} shot={issue} />
      </section>

      <section id="decisions" className="case__section" aria-labelledby="decisions-h">
        <h2 id="decisions-h">Key engineering decisions</h2>
        <table className="spec-table spec-table--stack" aria-labelledby="decisions-h">
          <thead>
            <tr>
              <th scope="col">Decision</th>
              <th scope="col">Why</th>
              <th scope="col">What it costs</th>
            </tr>
          </thead>
          <tbody>
            {decisions.map((d) => (
              <tr key={d.title}>
                <th scope="row">{d.title}</th>
                <td data-label="Why">
                  <Refs text={d.why} />
                </td>
                <td data-label="What it costs" className="muted">
                  <Refs text={d.cost} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="security" className="case__section" aria-labelledby="security-h">
        <h2 id="security-h">Security</h2>
        <ul className="limit-list">
          {securityPoints.map((p) => (
            <li key={p}>
              <Refs text={p} />
            </li>
          ))}
        </ul>
      </section>

      <section id="testing" className="case__section" aria-labelledby="testing-h">
        <h2 id="testing-h">Testing and verification</h2>
        <table className="spec-table spec-table--stack test-table">
          <caption>Suites run for this page, and the conditions they ran under</caption>
          <thead>
            <tr>
              <th scope="col">Suite</th>
              <th scope="col" className="num">
                Runs
              </th>
              <th scope="col">Result</th>
              <th scope="col">Conditions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Backend (pytest)</th>
              <td className="num" data-label="Runs">
                1,410
              </td>
              <td data-label="Result" className="nowrap">
                All passed
              </td>
              <td data-label="Conditions" className="muted">
                Run on 10 November 2026 with Python 3.12 on Linux, unit and database integration tests
                together, against a disposable local <span className="nowrap">PostgreSQL 16</span> (the
                project targets 17). Includes the tenant-isolation suite and the route-inventory check.
              </td>
            </tr>
            <tr>
              <th scope="row">Frontend (Vitest)</th>
              <td className="num" data-label="Runs">
                355
              </td>
              <td data-label="Result" className="nowrap">
                All passed
              </td>
              <td data-label="Conditions" className="muted">
                Same day, Node 22: components, the API client, theme and a WCAG colour-contrast suite.
              </td>
            </tr>
            <tr>
              <th scope="row">
                Browser <span className="nowrap">(Playwright + axe)</span>
              </th>
              <td className="num" data-label="Runs">
                None
              </td>
              <td data-label="Result" className="nowrap">
                Not run for this page
              </td>
              <td data-label="Conditions" className="muted">
                The project runs them in CI at 1280 and <span className="nowrap">390 px</span>, failing on
                any WCAG A/AA violation axe finds, plus full-stack journeys against a real API, database
                and mail catcher.
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section id="limitations" className="case__section" aria-labelledby="limitations-h">
        <h2 id="limitations-h">Current limitations</h2>
        <ul className="limit-list">
          {limitations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <section id="future" className="case__section" aria-labelledby="future-h">
        <h2 id="future-h">Future improvements</h2>
        <div className="prose">
          <p>
            Where each phase stands, from the project’s <code>Phases.md</code>. A phase is marked done
            only when its definition of done is verified.
          </p>
        </div>
        {phases.map((items) => (
          <ul key={items[0]?.status} className="status-list">
            {items.map((item) => (
              <li key={item.text}>
                <span className="status-mark" data-status={item.status} aria-hidden="true" />
                <span>{item.text}</span>
                <span className="status-label">{item.status === 'done' ? 'Done' : 'Open'}</span>
              </li>
            ))}
          </ul>
        ))}
      </section>
    </CasePage>
  );
}
