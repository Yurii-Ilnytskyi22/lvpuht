import { getCharityLegalData } from '../data/charityLegalData';
import { sanityImg } from '../services/sanityClient';

function esc(value: string | undefined | null): string {
  if (!value) return '';
  return String(value).replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[char] || char;
  });
}

export async function initCharityLegalPage(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-legal-guide]');
  if (!container) return;

  const data = await getCharityLegalData();

  const postersHTML = (data.posters || [])
    .map((poster) => {
      const thumbSrc = sanityImg(poster.src, 800);
      const fullSrc = sanityImg(poster.src, 1600);
      const caption = esc(poster.caption);

      return `
        <figure class="legal-guide__poster">
          <button
            type="button"
            class="legal-guide__poster-btn"
            data-lightbox-src="${esc(fullSrc)}"
            data-lightbox-caption="${caption}"
            aria-label="Збільшити: ${caption}"
          >
            <img
              src="${esc(thumbSrc)}"
              alt="${caption}"
              width="800"
              height="1130"
              loading="lazy"
              decoding="async"
            />
          </button>
        </figure>
      `;
    })
    .join('');

  const outroHTML = (data.outroParagraphs || [])
    .filter((text) => text.trim().length > 0)
    .map((text) => `<p class="legal-guide__paragraph">${esc(text)}</p>`)
    .join('');

  container.innerHTML = `
    <header class="legal-guide__header">
      <h1 class="legal-guide__title">${esc(data.title)}</h1>
      ${data.intro ? `<p class="legal-guide__intro">${esc(data.intro)}</p>` : ''}
    </header>

    <div class="legal-guide__posters" data-lightbox-gallery>
      ${postersHTML}
    </div>

    ${outroHTML ? `<div class="legal-guide__outro">${outroHTML}</div>` : ''}
  `;
}