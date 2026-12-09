export function initHeaderMenu(): void {
  const burger = document.querySelector<HTMLButtonElement>('[data-burger]');
  const nav = document.getElementById('main-nav');
  const dropdownToggles = document.querySelectorAll<HTMLButtonElement>('.header__dropdown-toggle');

  // 1. Відкриття/закриття бургер-меню
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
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
      // Якщо це підпункт — підсвічуємо і батьківський пункт у верхньому меню
      const parentItem = link.closest('.header__item--has-dropdown');
      parentItem?.querySelector('.header__link')?.classList.add('is-active');
    }
  });
}