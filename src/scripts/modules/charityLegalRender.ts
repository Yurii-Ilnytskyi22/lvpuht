import { getCharityLegalData } from '../data/charityLegalData';

export async function initCharityLegalPage(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-legal-guide]');
  if (!container) return;

  const data = await getCharityLegalData();

  const postersHTML = data.posters
    .map(
      (poster) => `
        <figure class="legal-guide__poster">
          <button
            type="button"
            class="legal-guide__poster-btn"
            data-lightbox-src="${poster.src}"
            data-lightbox-caption="${poster.caption}"
            aria-label="Збільшити: ${poster.caption}"
          >
            <img src="${poster.src}" alt="${poster.caption}" loading="lazy" />
          </button>
        </figure>
      `
    )
    .join('');

  const outroHTML = data.outroParagraphs
    .filter((text) => text.trim().length > 0)
    .map((text) => `<p class="legal-guide__paragraph">${text}</p>`)
    .join('');

  container.innerHTML = `
    <header class="legal-guide__header">
      <h1 class="legal-guide__title">${data.title}</h1>
      ${data.intro ? `<p class="legal-guide__intro">${data.intro}</p>` : ''}
    </header>

    <div class="legal-guide__posters">
      ${postersHTML}
    </div>

    ${outroHTML ? `<div class="legal-guide__outro">${outroHTML}</div>` : ''}
  `;
}