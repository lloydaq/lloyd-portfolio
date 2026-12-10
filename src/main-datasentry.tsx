import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { DataSentryStudy } from './pages/DataSentryStudy';
import './styles/global.css';
import './styles/case.css';

initTitleMorph();
mount(<DataSentryStudy />);
