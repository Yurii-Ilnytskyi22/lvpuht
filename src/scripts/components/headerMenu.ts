export function initHeaderMenu(): void {
  const burger = document.querySelector<HTMLButtonElement>('[data-burger]');
  const nav = document.getElementById('main-nav');
  const dropdownToggles = document.querySelectorAll<HTMLButtonElement>('.header__dropdown-toggle');

  const setMenuState = (isOpen: boolean) => {
    if (!burger || !nav) return;
    nav.classList.toggle('is-open', isOpen);
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    // Синхронізовано aria-label для відкритого та закритого стану
    burger.setAttribute('aria-label', isOpen ? 'Закрити меню' : 'Відкрити меню');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  // 1. Відкриття/закриття бургер-меню
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const isOpen = !nav.classList.contains('is-open');
      setMenuState(isOpen);
    });
  }

  // 2. Акордеон підменю на мобільних/планшетах
  dropdownToggles.forEach((toggle) => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const parentItem = toggle.closest('.header__item');
      const submenu = parentItem?.querySelector('.header__submenu');
      if (!submenu) return;

      const isExpanded = submenu.classList.toggle('is-open');
      toggle.classList.toggle('is-open', isExpanded);
      toggle.setAttribute('aria-expanded', String(isExpanded));
    });
  });

  // 3. Підсвічування активного пункту меню для поточної сторінки
  const currentPath = window.location.pathname;
  const allLinks = document.querySelectorAll<HTMLAnchorElement>('.header__link, .header__sublink');

  allLinks.forEach((link) => {
    const linkPath = new URL(link.href).pathname;
    if (linkPath === currentPath) {
      link.classList.add('is-active');
      const parentItem = link.closest('.header__item--has-dropdown');
      parentItem?.querySelector('.header__link')?.classList.add('is-active');
    }

    // Закриваємо мобільне меню при кліку по посиланню (важливо для якірних переходів)
    link.addEventListener('click', () => {
      if (nav?.classList.contains('is-open')) {
        setMenuState(false);
      }
    });
  });

  // 4. Закриття мобільного меню по клавіші Escape із поверненням фокуса
  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && nav?.classList.contains('is-open')) {
      setMenuState(false);
      burger?.focus();
    }
  });
}