// The first screen of every page, as HTML. scripts/prerender.mjs writes it into the built page,
// so the words paint before any script has run; the app then takes it over as it stands (mount.tsx).
// Each page leaves out what is wrapped in <Below>.
import { StrictMode, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { CampusSignalStudy } from './pages/CampusSignalStudy';
import { DataSentryStudy } from './pages/DataSentryStudy';
import { FlowCastStudy } from './pages/FlowCastStudy';
import { Home } from './pages/Home';
import { ResumePage } from './pages/ResumePage';
import { ScamuraiiStudy } from './pages/ScamuraiiStudy';
import { TndStudy } from './pages/TndStudy';

const render = (page: ReactNode) => renderToString(<StrictMode>{page}</StrictMode>);

export const shells: Record<string, string> = {
  'index.html': render(<Home />),
  'work/tnd/index.html': render(<TndStudy />),
  'work/datasentry/index.html': render(<DataSentryStudy />),
  'work/flowcast/index.html': render(<FlowCastStudy />),
  'work/campussignal/index.html': render(<CampusSignalStudy />),
  'work/scamuraii/index.html': render(<ScamuraiiStudy />),
  'resume/index.html': render(<ResumePage />),
  'resume/full/index.html': render(<ResumePage variant="full" />),
};
