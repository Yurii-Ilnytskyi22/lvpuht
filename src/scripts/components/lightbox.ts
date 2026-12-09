export function initLightbox(): void {
  const modal = document.querySelector<HTMLElement>('[data-lightbox]');
  const modalImg = modal?.querySelector<HTMLImageElement>('[data-lightbox-img]');
  const modalText = modal?.querySelector<HTMLElement>('[data-lightbox-text]');

  if (!modal || !modalImg) return;

  let items: HTMLElement[] = [];
  let currentIndex = 0;
  let touchStartX = 0;

  const showSlide = (index: number) => {
    if (!items.length) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const src = item.dataset.lightboxSrc || '';
    const caption = item.dataset.lightboxCaption || '';

    modalImg.src = src;
    modalImg.alt = caption;
    if (modalText) {
      modalText.textContent = caption ? `${caption} (${currentIndex + 1} / ${items.length})` : '';
    }
  };

  const close = () => {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modalImg.src = '';
  };

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;

    const trigger = target.closest<HTMLElement>('[data-lightbox-src]');
    if (trigger) {
      const gallery = trigger.closest('[data-lightbox-gallery]') || document;
      items = Array.from(gallery.querySelectorAll<HTMLElement>('[data-lightbox-src]'));
      const clickedIndex = items.indexOf(trigger);

      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      showSlide(clickedIndex >= 0 ? clickedIndex : 0);
      return;
    }

    if (target.closest('[data-lightbox-prev]')) {
      showSlide(currentIndex - 1);
      return;
    }

    if (target.closest('[data-lightbox-next]')) {
      showSlide(currentIndex + 1);
      return;
    }

    if (target.closest('[data-lightbox-close]')) {
      close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (modal.hidden) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') showSlide(currentIndex - 1);
    if (event.key === 'ArrowRight') showSlide(currentIndex + 1);
  });

  // Свайп на сенсорних екранах
  modal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  modal.addEventListener('touchend', (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 40) {
      showSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
    }
  }, { passive: true });
}