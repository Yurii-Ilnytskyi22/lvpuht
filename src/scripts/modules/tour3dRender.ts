import { getAllTourPanoramas, TourPanorama } from '../data/tour3dData';

function createPanoramaCardHTML(item: TourPanorama): string {
  if (!item.embedUrl) {
    return `
      <div class="tour-card tour-card--placeholder">
        <span>${item.title}</span>
      </div>
    `;
  }

  return `
    <div class="tour-card">
      <iframe
        src="${item.embedUrl}"
        title="${item.title}"
        loading="lazy"
        allowfullscreen
        referrerpolicy="no-referrer-when-downgrade"
      ></iframe>
    </div>
  `;
}

export async function initTour3dPage(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-tour-grid]');
  if (!container) return;

  const panoramas = await getAllTourPanoramas();
  container.innerHTML = panoramas.map(createPanoramaCardHTML).join('');
}