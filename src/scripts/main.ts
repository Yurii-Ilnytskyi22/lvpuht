import '@styles/main.scss';
import { initHeaderMenu } from './components/headerMenu';
import { initLightbox } from './components/lightbox';
import { initLibrarySliders } from './components/librarySliders';
import { initAccordion } from './components/accordion';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderMenu();
  initLightbox();
  initLibrarySliders();
  initAccordion();
});