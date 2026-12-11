import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { ResumePage } from './pages/ResumePage';
import './styles/global.css';
import './styles/case.css';
import './styles/resume.css';

initTitleMorph();
mount(<ResumePage variant="full" />);
