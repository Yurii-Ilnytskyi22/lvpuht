import { getFakeBustersData } from '../data/fakeBustersData';

export async function initFakeBustersPage(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-fake-busters]');
  if (!container) return;

  const data = await getFakeBustersData();

  const paragraphsHTML = data.paragraphs
    .map((html) => `<p class="simple-text-content__paragraph">${html}</p>`)
    .join('');

  container.innerHTML = `
    <h1 class="simple-text-content__title">${data.title}</h1>
    <div class="simple-text-content__body">
      ${paragraphsHTML}
    </div>
  `;
}