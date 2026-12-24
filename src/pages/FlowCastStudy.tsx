import { CaseFigure } from '../components/CaseFigure';
import { Whole } from '../components/Code';
import {
  decisions,
  flowCast,
  limitations,
  pipeline,
  results,
  roadmap,
  screenshots,
  securityPoints,
  significance,
} from '../content/flowcast';
import { flowCastRepo } from '../content/site';
import { CasePage, type CaseMeta } from './CasePage';

export const meta: CaseMeta = {
  id: 'flowcast',
  title: flowCast.name,
  subtitle: flowCast.tagline,
  standfirst: flowCast.summary,
  facts: [
    ['Role', 'Sole developer: data pipeline, models, evaluation, API, dashboard, tests'],
    ['Stack', flowCast.stack],
    ['Release', `${flowCast.release}, MIT licence`],
    ['Runs', 'The demo runs entirely in the browser; the full API runs locally'],
  ],
  repo: flowCastRepo,
  demo: { href: flowCast.demo, label: 'Open the live demo' },
  sections: [
    { id: 'problem', label: 'Problem' },
    { id: 'approach', label: 'Approach' },
    { id: 'results', label: 'Results' },
    { id: 'decisions', label: 'Engineering decisions' },
    { id: 'security', label: 'Security' },
    { id: 'testing', label: 'Testing' },
    { id: 'limitations', label: 'Limitations' },
    { id: 'future', label: 'Future work' },
  ],
};

const dataset = [
  ['Source', 'METR-LA, Los Angeles County highway loop detectors'],
  ['Sensors', '207, with coordinates and a published directed road graph'],
  ['Resolution', 'One speed reading (mph) every 5 minutes'],
  ['Training', '1 March to 23 May 2012'],
  ['Validation', '23 May to 4 June 2012'],
  ['Test', '4 to 27 June 2012, the period the dashboard replays'],
  ['Missing readings', 'Recorded as 0 in the source; treated as missing and excluded from every loss and metric'],
] as const;

/** The four baselines step back, so the two learned models are found first. */
const resultGroups = [
  { group: 'Baselines', rows: results.slice(0, 4), tone: ' muted' },
  { group: 'Learned models', rows: results.slice(4), tone: '' },
];

const [network, forecast, models] = screenshots;

const headerName = /(Content-Security-Policy)/;
const wholeWords = /(time t|before t|bit-identical)/;

export function FlowCastStudy() {
  return (
    <CasePage meta={meta}>
      <section id="problem" className="case__section" aria-labelledby="problem-h">
        <h2 id="problem-h">The problem</h2>
        <div className="prose">
          <p>
            Traffic forecasts are easy to make look good. A model scored on easier rows than its rivals,
            a feature that quietly reads a value from after the forecast time, or a dashboard that shows
            something other than what was measured can each make the numbers better than the model.
          </p>
          <p>
            FlowCast forecasts highway speed an hour ahead and is built so that each of those shortcuts
            is <a href="#decisions">closed off by a test or by construction</a>, and so that every
            forecast can be checked against what actually happened next.
          </p>
        </div>
        <p className="callout">{flowCast.disclaimer}</p>
        <CaseFigure n={1} shot={network} />
      </section>

      <section id="approach" className="case__section" aria-labelledby="approach-h">
        <h2 id="approach-h">Data and approach</h2>
        <dl className="kv">
          {dataset.map(([key, value]) => (
            <div key={key} className="kv__row">
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <table className="spec-table spec-table--stack">
          <caption>From the raw dataset to the dashboard</caption>
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">What it does</th>
              <th scope="col">Where</th>
            </tr>
          </thead>
          <tbody>
            {pipeline.map(([step, does, where]) => (
              <tr key={step}>
                <th scope="row">{step}</th>
                <td data-label="What it does">{does}</td>
                <td data-label="Where">
                  <code className="file">{where}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <CaseFigure n={2} shot={forecast} />
      </section>

      <section id="results" className="case__section" aria-labelledby="results-h">
        <h2 id="results-h">Results</h2>
        <div className="prose">
          <p>
            Mean absolute error in mph on the test period, lower is better. Every model is scored on the
            same rows with missing targets masked, and the test period was scored once per model.
          </p>
        </div>
        <table className="spec-table spec-table--figures">
          <caption>
            Test-period MAE (mph), from <code className="nowrap">models/metrics/</code>
          </caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col" className="num">15 min</th>
              <th scope="col" className="num">30 min</th>
              <th scope="col" className="num">45 min</th>
              <th scope="col" className="num">60 min</th>
            </tr>
          </thead>
          {resultGroups.map(({ group, rows, tone }) => (
            <tbody key={group}>
              <tr>
                <th scope="rowgroup" colSpan={5} className="muted">
                  {group}
                </th>
              </tr>
              {rows.map(([model, ...mae]) => (
                <tr key={model}>
                  <th scope="row">{model}</th>
                  {mae.map((value, i) => (
                    <td key={i} className={`num${tone}`}>
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>

        <h3 className="case__h3">Is the graph model really better?</h3>
        <div className="prose">
          <p>
            The gap between DCRNN and LightGBM is small, so it is tested rather than assumed: a 95%
            day-block bootstrap with 2,000 resamples. A difference counts only when its interval excludes
            zero. At 60 minutes it does not.
          </p>
        </div>
        <table className="spec-table spec-table--stack">
          <caption>DCRNN minus LightGBM, test period (negative means DCRNN is better)</caption>
          <thead>
            <tr>
              <th scope="col">Horizon</th>
              <th scope="col" className="num">Gap (mph)</th>
              <th scope="col">95% interval</th>
              <th scope="col">Days DCRNN better</th>
              <th scope="col">Verdict</th>
            </tr>
          </thead>
          <tbody>
            {significance.map(([horizon, gap, interval, days, verdict]) => (
              <tr key={horizon}>
                <th scope="row">{horizon}</th>
                <td className="num" data-label="Gap (mph)">
                  {gap}
                </td>
                <td data-label="95% interval">{interval}</td>
                <td data-label="Days DCRNN better">{days}</td>
                <td data-label="Verdict">{verdict}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <CaseFigure n={3} shot={models} />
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
                  <Whole text={d.why} match={wholeWords} as="span" />
                </td>
                <td data-label="What it costs" className="muted">
                  <Whole text={d.cost} match={headerName} as="code" />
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
              <Whole text={p} match={headerName} as="code" />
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
                116
              </td>
              <td data-label="Result" className="nowrap">
                105 passed, 11 skipped
              </td>
              <td data-label="Conditions" className="muted">
                Run on 10 November 2026 with Python 3.12.3 on Linux, without the 230 MB dataset or PyTorch:
                the real-data tests and the DCRNN tests skip by design. All 31 API security tests passed.
              </td>
            </tr>
            <tr>
              <th scope="row">Frontend (Vitest)</th>
              <td className="num" data-label="Runs">
                12
              </td>
              <td data-label="Result" className="nowrap">
                10 passed, 2 skipped
              </td>
              <td data-label="Conditions" className="muted">
                Same day, Node 22. The two skipped tests check the static demo against exported data,
                which needs the dataset. The TypeScript type-check passed.
              </td>
            </tr>
            <tr>
              <th scope="row">End-to-end (Playwright)</th>
              <td className="num" data-label="Runs">
                21
              </td>
              <td data-label="Result" className="nowrap">
                Not run for this page
              </td>
              <td data-label="Conditions" className="muted">
                Flows on desktop and phone against the real API and the static build; they need the
                dataset, so the project runs them locally rather than in CI.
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
          <p>What is built and what is still open, from the project’s roadmap. Open items are not started.</p>
        </div>
        <ul className="status-list">
          {roadmap.map((item) => (
            <li key={item.text}>
              <span className="status-mark" data-status={item.status} aria-hidden="true" />
              <span>{item.text}</span>
              <span className="status-label">{item.status === 'done' ? 'Done' : 'Open'}</span>
            </li>
          ))}
        </ul>
      </section>
    </CasePage>
  );
}
