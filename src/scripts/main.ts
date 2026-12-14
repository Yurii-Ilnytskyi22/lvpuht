// Локальні шрифти Montserrat (замість блокуючого Google Fonts)
import '@fontsource/montserrat/cyrillic-400.css';
import '@fontsource/montserrat/cyrillic-500.css';
import '@fontsource/montserrat/cyrillic-600.css';
import '@fontsource/montserrat/cyrillic-700.css';
import '@fontsource/montserrat/latin-400.css';
import '@fontsource/montserrat/latin-500.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';

import '@styles/main.scss';
import { initHeaderMenu } from './components/headerMenu';
import { initLightbox } from './components/lightbox';
import { initLibrarySliders } from './components/librarySliders';
import { initAccordion } from './components/accordion';
import { initHomeCms, initSitePageCms } from './modules/cmsPagesRender';
initAccordion();

document.addEventListener('DOMContentLoaded', () => {
  initHeaderMenu();
  initLightbox();
  initLibrarySliders();
  initAccordion();
  initHomeCms();
  initSitePageCms();

  // Динамічний імпорт модулів лише на тих сторінках, де вони потрібні
  if (document.querySelector('[data-news-grid], [data-news-list], [data-news-detail]')) {
    import('./modules/newsRender').then(({ initNews }) => initNews());
  }

  if (document.querySelector('[data-memory-list]')) {
    import('./modules/memoryRender').then(({ initMemoryPage }) => initMemoryPage());
  }

  if (document.querySelector('[data-tour-grid]')) {
    import('./modules/tour3dRender').then(({ initTour3dPage }) => initTour3dPage());
  }

  if (document.querySelector('[data-legal-guide]')) {
    import('./modules/charityLegalRender').then(({ initCharityLegalPage }) => initCharityLegalPage());
  }

  if (document.querySelector('[data-fake-busters]')) {
    import('./modules/fakeBustersRender').then(({ initFakeBustersPage }) => initFakeBustersPage());
  }
});