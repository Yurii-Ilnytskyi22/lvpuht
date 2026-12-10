import '@styles/main.scss';
import { initHeaderMenu } from './components/headerMenu';
import { initLightbox } from './components/lightbox';

document.addEventListener('DOMContentLoaded', () => {
  initHeaderMenu();
  initLightbox();
});