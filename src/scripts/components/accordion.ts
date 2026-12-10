export function initAccordion(): void {
  const accordions = document.querySelectorAll<HTMLElement>('[data-psychologist-accordion]');

  accordions.forEach((accordion) => {
    const items = Array.from(accordion.querySelectorAll<HTMLElement>('[data-accordion-item]'));

    items.forEach((item) => {
      const trigger = item.querySelector<HTMLButtonElement>('[data-accordion-trigger]');
      const panel = item.querySelector<HTMLElement>('[data-accordion-panel]');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', () => {
        const isAlreadyOpen = item.classList.contains('is-open');

        // Закриваємо всі пункти в межах акордеона
        items.forEach((otherItem) => {
          otherItem.classList.remove('is-open');
          const otherTrigger = otherItem.querySelector<HTMLButtonElement>('[data-accordion-trigger]');
          const otherPanel = otherItem.querySelector<HTMLElement>('[data-accordion-panel]');
          otherTrigger?.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.hidden = true;
        });

        // Якщо пункт був закритий — відкриваємо його
        if (!isAlreadyOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
          item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });
  });
}