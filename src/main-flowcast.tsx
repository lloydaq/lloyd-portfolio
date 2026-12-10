import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { FlowCastStudy } from './pages/FlowCastStudy';
import './styles/global.css';
import './styles/case.css';

initTitleMorph();
mount(<FlowCastStudy />);
