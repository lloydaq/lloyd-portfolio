import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { CampusSignalStudy } from './pages/CampusSignalStudy';
import './styles/global.css';
import './styles/case.css';

initTitleMorph();
mount(<CampusSignalStudy />);
