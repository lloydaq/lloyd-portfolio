import { Fragment } from 'react';
import { CaseFigure } from '../components/CaseFigure';
import { Whole } from '../components/Code';
import { decisions, flow, limitations, safetyPoints, scamuraii, screenshots } from '../content/scamuraii';
import { scamuraiiRepo } from '../content/site';
import { CasePage, type CaseMeta } from './CasePage';

export const meta: CaseMeta = {
  id: 'scamuraii',
  title: scamuraii.name,
  subtitle: scamuraii.tagline,
  standfirst: scamuraii.summary,
  facts: [
    ['Team', 'Two people, with Om Patkar (team Monolith); I took the voice experience and the product'],
    ['Event', 'ForgeX 2026 hackathon by Pace Wisdom, 5–6 December 2026 · placed in the top 10 of 25 shortlisted teams of two'],
    ['Stack', scamuraii.stack],
    ['Hosted', 'Deployed on Vercel'],
  ],
  repo: scamuraiiRepo,
  demo: { href: scamuraii.site, label: 'Open the site' },
  sections: [
    { id: 'problem', label: 'Problem' },
    { id: 'drill', label: 'One drill' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'safety', label: 'Safety' },
    { id: 'decisions', label: 'Engineering decisions' },
    { id: 'testing', label: 'Testing' },
    { id: 'limitations', label: 'Limitations' },
  ],
};

/** The three ways a parent can take a practice call, from the README. */
const callPaths = [
  ['Live voice call', 'Hey Koala web call; the agent fetches its prompt, models and tools from our signed webhook. Claude Haiku on AWS Bedrock, Sarvam speech for Kannada, Hindi and English', 'app/api/voice/'],
  ['Talk mode', 'The fallback: Chrome turns speech into text, the server writes the caller’s next line with Claude, Hey Koala reads it aloud', 'app/api/talk/'],
  ['Tap to reply', 'Needs no microphone: the parent taps one of three replies; plays ready-made calls when no AI key works', 'components/drill-runner.tsx'],
  ['Family data', 'Supabase Postgres: families, parents (alias only), calls, drills and slips; Supabase Auth for the family’s login and the parent’s one-time phone link', 'supabase/schema.sql, lib/auth.ts'],
  ['Scoring', 'Score, hang-up time, weak-spot tactic and belt (White, Orange, Green, Black) from passed drills weighted by level', 'lib/stats.ts'],
] as const;

/** The disclaimer's two halves: what keeps a call safe, and what is offline and why. */
const [safeByDesign, offline] = scamuraii.disclaimer.split(/ (?=The event’s AI key)/);

const codeNames = /(lib\/[\w-]+\.ts|TOOL_SECRET)/;

export function ScamuraiiStudy() {
  const [home, call, coaching] = screenshots;

  return (
    <CasePage meta={meta}>
      <section id="problem" className="case__section" aria-labelledby="problem-h">
        <h2 id="problem-h">The problem</h2>
        <div className="prose">
          <p>
            “Digital arrest” scammers pose as police or bank officers, accuse an elderly person of
            something, keep them on the line, tell them to keep it secret and push them to move money.
            Most victims had heard the warnings. In the moment, panic, authority and secrecy win, because
            a warning teaches a fact, not the reflex to hang up.
          </p>
          <p>
            Scamuraii is a fire drill for that moment: a realistic practice call in the parent’s own
            language, <a href="#safety">agreed to in advance</a>, that stops at a serious slip and
            coaches them through the safe reply.
          </p>
        </div>
        {scamuraii.video && (
          <figure className="figure">
            <div className="figure__frame">
              <video
                src={scamuraii.video}
                poster={screenshots[0]!.dark}
                controls
                preload="none"
                playsInline
                style={{ display: 'block', width: '100%', height: 'auto' }}
              />
            </div>
            <figcaption>The one-minute Scamuraii film.</figcaption>
          </figure>
        )}
        <p className="callout">{safeByDesign}</p>
        <CaseFigure n={1} shot={home} />
      </section>

      <section id="drill" className="case__section" aria-labelledby="drill-h">
        <h2 id="drill-h">One drill, from start to finish</h2>
        <table className="spec-table spec-table--stack">
          <caption>With family accounts, the recommended flow</caption>
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">What happens</th>
            </tr>
          </thead>
          <tbody>
            {flow.map(([step, does]) => (
              <tr key={step}>
                <th scope="row">{step}</th>
                <td>{does}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {offline && <p className="callout">{offline}</p>}
        <CaseFigure n={2} shot={call} />
        <CaseFigure n={3} shot={coaching} />
      </section>

      <section id="architecture" className="case__section" aria-labelledby="architecture-h">
        <h2 id="architecture-h">Architecture</h2>
        <div className="prose">
          <p>
            One Next.js app on Vercel: the pages, and route handlers that write scripts, play the caller,
            record slips and serve the family’s data. The browser never touches the database; only the
            server’s key can read or write it.
          </p>
        </div>
        <table className="spec-table spec-table--stack">
          <caption>The parts, and where each lives in the repository</caption>
          <thead>
            <tr>
              <th scope="col">Part</th>
              <th scope="col">What it does</th>
              <th scope="col">Where</th>
            </tr>
          </thead>
          <tbody>
            {callPaths.map(([part, does, files]) => (
              <tr key={part}>
                <th scope="row">{part}</th>
                <td data-label="What it does">{does}</td>
                <td data-label="Where">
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

      <section id="safety" className="case__section" aria-labelledby="safety-h">
        <h2 id="safety-h">Safety rules</h2>
        <ul className="limit-list">
          {safetyPoints.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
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
                  <Whole text={d.why} match={codeNames} as="code" />
                </td>
                <td data-label="What it costs" className="muted">
                  {d.cost}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="testing" className="case__section" aria-labelledby="testing-h">
        <h2 id="testing-h">Testing and verification</h2>
        <div className="prose">
          <p>
            A two-day hackathon build, so there is no automated test suite. What was checked, and how, is
            recorded in the project’s <code>phases.md</code>:
          </p>
        </div>
        <ul className="limit-list">
          <li>Accounts tested end to end with real tokens, 22 checks: consent is required everywhere, a stranger cannot send a call to someone else’s parent, and a finished call cannot be taken again.</li>
          <li>Family drills tested at API level: bad tokens answer 404, another parent’s drill is rejected, finishing twice changes nothing, at most 10 slips per drill.</li>
          <li>Voice webhook tested with signed and forged requests: forged and unsigned are refused.</li>
          <li>For this page, a full tap-to-reply drill was run in a browser with no API keys: a ready-made call played, the slip was recorded and the coaching screen followed.</li>
        </ul>
      </section>

      <section id="limitations" className="case__section" aria-labelledby="limitations-h">
        <h2 id="limitations-h">Current limitations</h2>
        <ul className="limit-list">
          {limitations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>
    </CasePage>
  );
}
