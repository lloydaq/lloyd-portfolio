import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { ScamuraiiStudy } from './pages/ScamuraiiStudy';
import './styles/global.css';
import './styles/case.css';

initTitleMorph();
mount(<ScamuraiiStudy />);
