import { Footer } from '../components/Footer';
import { NextProject } from '../components/NextProject';
import { Header } from '../components/Header';
import { KineticGrid } from '../components/KineticGrid';
import { ArrowLeft, ArrowUpRight, GitHub } from '../components/Icons';
import { FullSizeLink, SIZES_GALLERY_LEAD, SIZES_GALLERY_TILE, ThemedShot } from '../components/ThemedShot';
import { useActiveSection } from '../components/useActiveSection';
import { decisions, flow, limitations, safetyPoints, scamuraii, screenshots } from '../content/scamuraii';
import { scamuraiiRepo } from '../content/site';

const toc = [
  { id: 'problem', label: 'Problem' },
  { id: 'drill', label: 'One drill' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'safety', label: 'Safety' },
  { id: 'decisions', label: 'Engineering decisions' },
  { id: 'testing', label: 'Testing' },
  { id: 'limitations', label: 'Limitations' },
] as const;

const tocIds = toc.map((t) => t.id);

/** The three ways a parent can take a practice call, from the README. */
const callPaths = [
  ['Live voice call', 'Hey Koala web call; the agent fetches its prompt, models and tools from our signed webhook. Claude Haiku on AWS Bedrock, Sarvam speech for Kannada, Hindi and English', 'app/api/voice/'],
  ['Talk mode', 'The fallback: Chrome turns speech into text, the server writes the caller’s next line with Claude, Hey Koala reads it aloud', 'app/api/talk/'],
  ['Tap to reply', 'Needs no microphone: the parent taps one of three replies; plays ready-made calls when no AI key works', 'components/drill-runner.tsx'],
  ['Family data', 'Supabase Postgres: families, parents (alias only), calls, drills and slips; Supabase Auth for the family’s login and the parent’s one-time phone link', 'supabase/schema.sql, lib/auth.ts'],
  ['Scoring', 'Score, hang-up time, weak-spot tactic and belt (White, Orange, Green, Black) from passed drills weighted by level', 'lib/stats.ts'],
] as const;

export function ScamuraiiStudy() {
  const active = useActiveSection(tocIds);

  return (
    <>
      <KineticGrid />
      <div className="read-progress" aria-hidden="true" />
      <Header base="/" />
      <main id="main" className="case">
        <header className="case__head container">
          <a className="back-link" href="/#scamuraii">
            <ArrowLeft /> Back to the portfolio
          </a>
          {/* Same transition name as this project's card on the home page: the title morphs between them. */}
          <h1 className="case__title" style={{ viewTransitionName: 'title-scamuraii' }}>
            {scamuraii.name}: {scamuraii.tagline.toLowerCase()}
          </h1>
          <p className="case__summary">{scamuraii.summary}</p>
          <dl className="kv case__meta">
            <div className="kv__row">
              <dt>Team</dt>
              <dd>Two people, with Om Patkar (team Monolith); I took the voice experience and the product</dd>
            </div>
            <div className="kv__row">
              <dt>Event</dt>
              <dd>ForgeX 2026 hackathon by Pace Wisdom, 5–6 December 2026 · placed in the top 10</dd>
            </div>
            <div className="kv__row">
              <dt>Stack</dt>
              <dd>{scamuraii.stack}</dd>
            </div>
            <div className="kv__row">
              <dt>Status</dt>
              <dd>Deployed on Vercel. The event’s AI key has expired, so the site plays ready-made English calls.</dd>
            </div>
          </dl>
          <div className="actions case__actions">
            <a className="button button--primary" href={scamuraiiRepo} rel="noopener">
              <GitHub /> View the repository <ArrowUpRight />
            </a>
            <a className="button" href={scamuraii.site} rel="noopener">
              Open the site <ArrowUpRight />
            </a>
          </div>
        </header>

        <div className="case__layout container">
          <nav className="case__toc" aria-label="Case study sections">
            <p className="case__toc-title">On this page</p>
            <ol>
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="case__body">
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
                  language, agreed to in advance, that stops and coaches them the moment they start to give in.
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
              <p className="callout">{scamuraii.disclaimer}</p>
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
                      <td data-label="What happens">{does}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="case__gallery">
                {screenshots.map((shot, i) => (
                  <figure key={shot.light} className={`figure${i === 0 ? ' case__gallery-lead' : ''}`}>
                    <div className="figure__frame">
                      <ThemedShot shot={shot} sizes={i === 0 ? SIZES_GALLERY_LEAD : SIZES_GALLERY_TILE} />
                    </div>
                    <figcaption>
                      <b>Figure {i + 1}.</b> {shot.caption}
                      <FullSizeLink shot={shot} />
                    </figcaption>
                  </figure>
                ))}
              </div>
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
                  {callPaths.map(([part, does, file]) => (
                    <tr key={part}>
                      <th scope="row">{part}</th>
                      <td data-label="What it does">{does}</td>
                      <td data-label="Where">
                        <code className="file">{file}</code>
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
              <table className="spec-table spec-table--stack">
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
                      <td data-label="Why">{d.why}</td>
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
                  recorded in the project’s phases.md:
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
              <div className="actions case__end">
                <a className="button button--primary" href={scamuraiiRepo} rel="noopener">
                  <GitHub /> Read the code on GitHub <ArrowUpRight />
                </a>
                <a className="button" href="/#contact">
                  Get in touch
                </a>
              </div>
            </section>
          </div>
        </div>
        <NextProject current="scamuraii" />
      </main>
      <Footer />
    </>
  );
}
