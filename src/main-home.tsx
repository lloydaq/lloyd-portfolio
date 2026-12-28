import { initTitleMorph } from './components/titleMorph';
import { mount } from './mount';
import { Home } from './pages/Home';
import './styles/global.css';
import './styles/home.css';
import './styles/scenes/works.css';
import './styles/scenes/evidence.css';
import './styles/scenes/practice.css';
import './styles/scenes/chronology.css';
import './styles/scenes/materials.css';
import './styles/scenes/contact.css';

initTitleMorph();
mount(<Home />);
