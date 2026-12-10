import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { CaseStudy } from './pages/CaseStudy';
import './styles/global.css';
import './styles/pipeline.css';
import './styles/case.css';

initTitleMorph();
mount(<CaseStudy />);
