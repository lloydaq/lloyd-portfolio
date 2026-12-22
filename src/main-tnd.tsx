import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { TndStudy } from './pages/TndStudy';
import './styles/global.css';
import './styles/case.css';
import './styles/pipeline.css';

initTitleMorph();
mount(<TndStudy />);
