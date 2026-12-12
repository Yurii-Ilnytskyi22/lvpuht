import { getAllTourPanoramas, TourPanorama } from '../data/tour3dData';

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

function safeEmbedUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (/^https:\/\//i.test(trimmed)) {
    return esc(trimmed);
  }
  return '';
}

function createPanoramaCardHTML(item: TourPanorama): string {
  const embedSrc = safeEmbedUrl(item.embedUrl);

  if (!embedSrc) {
    return `
      <div class="tour-card tour-card--placeholder">
        <span>${esc(item.title)}</span>
      </div>
    `;
  }

  return `
    <div class="tour-card">
      <iframe
        src="${embedSrc}"
        title="${esc(item.title)}"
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