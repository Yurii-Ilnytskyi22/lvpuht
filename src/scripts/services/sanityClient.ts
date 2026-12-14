// Конфігурація підключення до Sanity CMS (можна задати через .env або напряму тут)
export const SANITY_CONFIG = {
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || 'z5iorv12',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  useCdn: true,
};

export interface SanityImageAsset {
  url: string;
  w?: number;
  h?: number;
  hotspot?: {
    x: number;
    y: number;
  };
}

/**
 * Безпечний хелпер для внутрішніх посилань із урахуванням base: '/lvpuht/'
 */
export function pageUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanPath = path.replace(/^\/+/, '');
  return `${base}${cleanPath}`;
}

/**
 * Генератор оптимізованих CDN-зображень Sanity (WebP/AVIF + ресайз)
 */
export function sanityImg(
  image: string | SanityImageAsset | undefined,
  width: number,
  fallbackUrl = ''
): string {
  const rawUrl = typeof image === 'string' ? image : image?.url;
  if (!rawUrl) return fallbackUrl;

  // Якщо це локальний шлях (статичний режим) — повертаємо як є
  if (!rawUrl.startsWith('http')) {
    return rawUrl;
  }

  const separator = rawUrl.includes('?') ? '&' : '?';
  return `${rawUrl}${separator}w=${width}&auto=format&fit=max`;
}

/**
 * Повертає CSS object-position на основі Sanity hotspot (якщо адміністратор задав фокус кадру)
 */
export function sanityHotspotPosition(image: SanityImageAsset | undefined): string {
  if (!image?.hotspot) return 'center';
  const x = Math.round(image.hotspot.x * 100);
  const y = Math.round(image.hotspot.y * 100);
  return `${x}% ${y}%`;
}

/**
 * Базовий типізований запит до Sanity GROQ API.
 * Повертає null, якщо projectId ще не налаштований або виникла мережева помилка.
 */
export async function fetchSanity<T>(
  groqQuery: string,
  params: Record<string, string | number> = {}
): Promise<T | null> {
  if (!SANITY_CONFIG.projectId) {
    return null;
  }

  const host = SANITY_CONFIG.useCdn ? 'apicdn.sanity.io' : 'api.sanity.io';
  const url = new URL(
    `https://${SANITY_CONFIG.projectId}.api.sanity.io/v${SANITY_CONFIG.apiVersion}/data/query/${SANITY_CONFIG.dataset}`
  );
  if (SANITY_CONFIG.useCdn) {
    url.hostname = `${SANITY_CONFIG.projectId}.${host}`;
  }

  url.searchParams.set('query', groqQuery);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  }

  try {
    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`Sanity HTTP ${response.status}`);
    }
    const payload = (await response.json()) as { result?: T };
    return payload.result ?? null;
  } catch (error) {
    console.error('[Sanity] Помилка завантаження даних:', error);
    return null;
  }
}