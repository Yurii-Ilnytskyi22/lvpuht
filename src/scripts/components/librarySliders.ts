export function initLibrarySliders(): void {
  // 1. Ініціалізація Swiper-каруселі для 7 карток правил бібліотеки
  const swiperRoot = document.querySelector<HTMLElement>('[data-library-swiper]');
  if (swiperRoot) {
    const viewport = swiperRoot.querySelector<HTMLElement>('[data-swiper-viewport]');
    const track = swiperRoot.querySelector<HTMLElement>('[data-swiper-track]');
    const dotsContainer = swiperRoot.querySelector<HTMLElement>('[data-swiper-dots]');
    const prevBtn = swiperRoot.querySelector<HTMLButtonElement>('[data-swiper-prev]');
    const nextBtn = swiperRoot.querySelector<HTMLButtonElement>('[data-swiper-next]');

    if (viewport && track && dotsContainer && prevBtn && nextBtn) {
      const slides = Array.from(track.children) as HTMLElement[];
      let currentIndex = 0;

      // Генеруємо точки-індикатори під кількість слайдів
      slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Слайд ${idx + 1}`);
        dot.addEventListener('click', () => goTo(idx));
        dotsContainer.appendChild(dot);
      });

      const dots = Array.from(dotsContainer.querySelectorAll('button'));

      const getMaxIndex = (): number => {
        if (!slides.length) return 0;
        const slideWidth = slides[0].offsetWidth + 24;
        const visibleCount = Math.max(1, Math.floor(viewport.offsetWidth / slideWidth));
        return Math.max(0, slides.length - visibleCount);
      };

      const update = (): void => {
        const maxIdx = getMaxIndex();
        currentIndex = Math.max(0, Math.min(currentIndex, maxIdx));
        const step = (slides[0]?.offsetWidth || 0) + 24;
        track.style.transform = `translateX(-${currentIndex * step}px)`;

        dots.forEach((dot, i) => dot.classList.toggle('is-active', i === currentIndex));
        prevBtn.disabled = currentIndex === 0;
        nextBtn.disabled = currentIndex >= maxIdx;
      };

      const goTo = (index: number): void => {
        currentIndex = index;
        update();
      };

      prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
      nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

      // Підтримка свайпу пальцем на сенсорних екранах
      let startX = 0;
      viewport.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
      }, { passive: true });

      viewport.addEventListener('touchend', (e) => {
        const deltaX = e.changedTouches[0].clientX - startX;
        if (Math.abs(deltaX) > 45) {
          goTo(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      }, { passive: true });

      window.addEventListener('resize', update);
      update();
    }
  }

  // 2. Автоматична плавна зміна фотографій у картках подій та лаунж-зоні
  const rotators = document.querySelectorAll<HTMLElement>('[data-auto-rotator]');
  rotators.forEach((rotator) => {
    const images = Array.from(rotator.querySelectorAll('img'));
    if (images.length <= 1) return;

    let activeIdx = 0;
    const intervalMs = Number(rotator.dataset.interval) || 4500;

    window.setInterval(() => {
      images[activeIdx].classList.remove('is-active');
      activeIdx = (activeIdx + 1) % images.length;
      images[activeIdx].classList.add('is-active');
    }, intervalMs);
  });
}