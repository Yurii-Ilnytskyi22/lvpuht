import { getAllMemorialHeroes, MemorialHero } from '../data/memoryData';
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

function createMemorialCardHTML(hero: MemorialHero): string {
  const paragraphsHTML = (hero.bio || []).map((p) => `<p>${esc(p)}</p>`).join('');
  const imageSrc = sanityImg(hero.image, 600);

  return `
    <article class="memory-card" id="${esc(hero.id)}">
      <figure class="memory-card__poster">
        <img
          src="${esc(imageSrc)}"
          alt="${esc(hero.fullName)}"
          width="400"
          height="500"
          loading="lazy"
          decoding="async"
        />
      </figure>

      <div class="memory-card__content">
        <h2 class="memory-card__title">${esc(hero.fullName)}</h2>
        <div class="memory-card__bio">
          ${paragraphsHTML}
        </div>
      </div>
    </article>
  `;
}

export async function initMemoryPage(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-memory-list]');
  if (!container) return;

  const heroes = await getAllMemorialHeroes();
  if (!heroes.length) {
    container.innerHTML = '<p>Інформація оновлюється.</p>';
    return;
  }

  container.innerHTML = heroes.map(createMemorialCardHTML).join('');
}