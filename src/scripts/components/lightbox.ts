export function initLightbox(): void {
  const modal = document.querySelector<HTMLElement>('[data-lightbox]');
  const modalImg = modal?.querySelector<HTMLImageElement>('[data-lightbox-img]');
  const modalText = modal?.querySelector<HTMLElement>('[data-lightbox-text]');
  const closeBtn = modal?.querySelector<HTMLButtonElement>('[data-lightbox-close]');

  if (!modal || !modalImg) return;

  // Забезпечуємо коректні ARIA-атрибути діалогу без aria-hidden на контейнері
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  if (!modal.hasAttribute('aria-label')) {
    modal.setAttribute('aria-label', 'Перегляд зображення');
  }
  modal.removeAttribute('aria-hidden');

  let items: HTMLElement[] = [];
  let currentIndex = 0;
  let touchStartX = 0;
  let lastFocusedTrigger: HTMLElement | null = null;

  const showSlide = (index: number) => {
    if (!items.length) return;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    const rawSrc = item.dataset.lightboxSrc || '';
    const imgInside = item.querySelector<HTMLImageElement>('img');
    const resolvedImgSrc = imgInside?.currentSrc || imgInside?.getAttribute('src') || '';

    const baseUrl = import.meta.env.BASE_URL || '/';

    let src = '';
    if (rawSrc && !rawSrc.includes('/src/assets/')) {
      if (rawSrc.startsWith('http://') || rawSrc.startsWith('https://') || rawSrc.startsWith('data:')) {
        src = rawSrc;
      } else {
        // Прибираємо випадковий початковий слеш та 'public/', а також дублювання BASE_URL
        const cleanPath = rawSrc
          .replace(/^\/?(public\/)?/, '')
          .replace(new RegExp(`^${baseUrl.replace(/^\/|\/$/g, '')}/`), '');
        src = `${baseUrl}${cleanPath}`;
      }
    } else {
      src = resolvedImgSrc || rawSrc;
    }

    const caption = item.dataset.lightboxCaption || '';

    modalImg.src = src;
    modalImg.alt = caption || 'Зображення у повноекранному режимі';
    if (modalText) {
      modalText.textContent = caption ? `${caption} (${currentIndex + 1} / ${items.length})` : '';
    }
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    modalImg.src = '';
    // Повертаємо фокус на елемент, який відкрив Lightbox
    lastFocusedTrigger?.focus();
    lastFocusedTrigger = null;
  };

  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;

    const trigger = target.closest<HTMLElement>('[data-lightbox-src]');
    if (trigger) {
      const gallery = trigger.closest('[data-lightbox-gallery]') || document;
      items = Array.from(gallery.querySelectorAll<HTMLElement>('[data-lightbox-src]'));
      const clickedIndex = items.indexOf(trigger);

      lastFocusedTrigger = trigger;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      showSlide(clickedIndex >= 0 ? clickedIndex : 0);

      // Переміщуємо фокус на кнопку закриття при відкритті модального вікна
      closeBtn?.focus();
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

    if (event.key === 'Escape') {
      close();
      return;
    }

    if (event.key === 'ArrowLeft') {
      showSlide(currentIndex - 1);
      return;
    }

    if (event.key === 'ArrowRight') {
      showSlide(currentIndex + 1);
      return;
    }

    // Focus Trap: утримуємо Tab/Shift+Tab усередині відкритого Lightbox
    if (event.key === 'Tab') {
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
      ).filter((el) => !el.hidden && el.offsetParent !== null);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Свайп на сенсорних екранах
  modal.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );

  modal.addEventListener(
    'touchend',
    (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 40) {
        showSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
      }
    },
    { passive: true }
  );
}