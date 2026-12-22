// The first screen of every page, as static markup. scripts/prerender.mjs writes it into the
// built HTML, so the words paint before any script has run; the app then takes over in place.
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Header } from './components/Header';
import { meta as campussignal } from './pages/CampusSignalStudy';
import { CaseCover, type CaseMeta } from './pages/CasePage';
import { meta as datasentry } from './pages/DataSentryStudy';
import { meta as flowcast } from './pages/FlowCastStudy';
import { Cover } from './pages/Home';
import { ResumeHead } from './pages/ResumePage';
import { meta as scamuraii } from './pages/ScamuraiiStudy';
import { meta as tnd } from './pages/TndStudy';

const page = (base: '' | '/', mainClass: string | undefined, first: ReactNode) =>
  renderToStaticMarkup(
    <>
      <Header base={base} />
      <main id="main" className={mainClass}>
        {first}
      </main>
    </>,
  );
const study = (meta: CaseMeta) => page('/', 'case', <CaseCover meta={meta} />);

export const shells: Record<string, string> = {
  'index.html': page('', undefined, <Cover />),
  'work/tnd/index.html': study(tnd),
  'work/datasentry/index.html': study(datasentry),
  'work/flowcast/index.html': study(flowcast),
  'work/campussignal/index.html': study(campussignal),
  'work/scamuraii/index.html': study(scamuraii),
  'resume/index.html': page('/', 'resume-page', <ResumeHead variant="short" />),
  'resume/full/index.html': page('/', 'resume-page', <ResumeHead variant="full" />),
};
