import '@styles/main.scss';
import { initHeaderMenu } from './components/headerMenu';
import { initLightbox } from './components/lightbox';
import { initLibrarySliders } from './components/librarySliders';
import { initAccordion } from './components/accordion';
import { initNews } from './modules/newsRender';
import { initMemoryPage } from './modules/memoryRender';
import { initTour3dPage } from './modules/tour3dRender';
import { initCharityLegalPage } from './modules/charityLegalRender';
import { initFakeBustersPage } from './modules/fakeBustersRender';


document.addEventListener('DOMContentLoaded', () => {
  initHeaderMenu();
  initLightbox();
  initLibrarySliders();
  initAccordion();
  initNews();
  initMemoryPage();
  initTour3dPage();
  initCharityLegalPage();
  initFakeBustersPage();
});