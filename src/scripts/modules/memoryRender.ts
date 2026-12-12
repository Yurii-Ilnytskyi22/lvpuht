import { getAllMemorialHeroes, MemorialHero } from '../data/memoryData';

function createMemorialCardHTML(hero: MemorialHero): string {
  const paragraphsHTML = hero.bio.map((p) => `<p>${p}</p>`).join('');

  return `
    <article class="memory-card" id="${hero.id}">
      <figure class="memory-card__poster">
        <img src="${hero.image}" alt="${hero.fullName}" loading="lazy" />
      </figure>

      <div class="memory-card__content">
        <h2 class="memory-card__title">${hero.fullName}</h2>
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
  container.innerHTML = heroes.map(createMemorialCardHTML).join('');
}