import '@styles/main.scss';

document.addEventListener('DOMContentLoaded', () => {
  console.log('ЛВПУХТ: Vite + TypeScript + SCSS працюють');
});

import '@styles/main.scss';
import { initHeaderMenu } from './components/headerMenu';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderMenu();
});

import { initLightbox } from './components/lightbox';

document.addEventListener('DOMContentLoaded', () => {
  // ... твої існуючі виклики (initHeaderMenu, initAccordion тощо)
  initLightbox();
});