// lvpuht/src/scripts/modules/cmsPagesRender.ts
import { fetchSanity, pageUrl, sanityImg } from '../services/sanityClient';
import { initAccordion } from '../components/accordion';

interface HomeSettingsData {
  heroTitle?: string;
  heroImage?: string;
  promoBanners?: {
    title?: string;
    text?: string;
    buttonLabel?: string;
    buttonUrl?: string;
    image?: string;
  }[];
  professions?: {
    title: string;
    pagePath: string;
    iconId: string;
  }[];
  address?: string;
  phones?: string[];
  email?: string;
}

interface SitePageBlock {
  _type: string;
  text?: string;
  ordered?: boolean;
  items?: string[];
  tone?: 'yellow' | 'blue' | 'gray';
  alt?: string;
  url?: string;
  title?: string;
  label?: string;
  imageUrl?: string;
  images?: { url: string; alt?: string }[];
}

interface SitePageData {
  title?: string;
  subtitle?: string;
  contentBlocks?: SitePageBlock[];
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toYoutubeEmbed(url: string): string {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : url;
}

export async function initHomeCms(): Promise<void> {
  const heroTitleEl = document.querySelector<HTMLElement>('.hero__title');
  if (!heroTitleEl) return;

  const data = await fetchSanity<HomeSettingsData>(`
    *[_type == "homeSettings"][0] {
      heroTitle,
      "heroImage": heroImage.asset->url,
      promoBanners[]{
        title,
        text,
        buttonLabel,
        buttonUrl,
        "image": image.asset->url
      },
      professions[]{
        title,
        pagePath,
        iconId
      },
      address,
      phones,
      email
    }
  `);

  if (!data) return;

  if (data.heroTitle) {
    heroTitleEl.textContent = data.heroTitle;
  }

  if (data.heroImage) {
    const heroBg = document.querySelector<HTMLImageElement>('.hero__bg');
    if (heroBg) heroBg.src = sanityImg(data.heroImage, 1600);
  }

  if (Array.isArray(data.promoBanners) && data.promoBanners.length > 0) {
    const cards = document.querySelectorAll<HTMLElement>('.promo-banners__grid .promo-card');
    data.promoBanners.forEach((banner, idx) => {
      const card = cards[idx];
      if (!card) return;
      const titleEl = card.querySelector('.promo-card__title');
      const textEl = card.querySelector('.promo-card__text');
      const btnEl = card.querySelector<HTMLAnchorElement>('.promo-card__btn');
      const imgEl = card.querySelector<HTMLImageElement>('.promo-card__bg');

      if (titleEl && banner.title) titleEl.textContent = banner.title;
      if (textEl && banner.text) textEl.textContent = banner.text;
      if (imgEl && banner.image) imgEl.src = sanityImg(banner.image, 1286);
      if (btnEl && banner.buttonUrl) {
        btnEl.href = banner.buttonUrl.startsWith('http') ? banner.buttonUrl : pageUrl(banner.buttonUrl);
        if (banner.buttonLabel) {
          btnEl.innerHTML = `${escapeHtml(banner.buttonLabel)} <span class="btn__icon" aria-hidden="true">&rsaquo;</span>`;
        }
      }
    });
  }

  if (Array.isArray(data.professions) && data.professions.length > 0) {
    const grid = document.querySelector<HTMLElement>('.professions__grid');
    if (grid) {
      const iconSprite = `${import.meta.env.BASE_URL || '/'}icons.svg`;
      grid.innerHTML = data.professions
        .map((p) => {
          const isWide = p.iconId === 'icon-baker' || p.iconId === 'icon-maister';
          const w = isWide ? 110 : 64;
          const h = isWide ? 96 : 64;
          const smallCls = p.title.length > 18 ? ' profession-card__title--small' : '';
          return `
            <a href="${pageUrl(p.pagePath)}" class="profession-card">
              <div class="profession-card__icon">
                <svg width="${w}" height="${h}" aria-hidden="true"><use href="${iconSprite}#${escapeHtml(p.iconId)}"></use></svg>
              </div>
              <h3 class="profession-card__title${smallCls}">${escapeHtml(p.title)}</h3>
            </a>
          `;
        })
        .join('');
    }
  }

  if (data.address) {
    const addrEl = document.querySelector('.contacts__text');
    if (addrEl) addrEl.textContent = data.address;
  }

  if (Array.isArray(data.phones) && data.phones.length > 0) {
    const phonesEl = document.querySelector('.contacts__phones');
    if (phonesEl) {
      phonesEl.innerHTML = data.phones
        .map((ph) => `<a href="tel:${ph.replace(/[^+\d]/g, '')}" class="contacts__link">${escapeHtml(ph)}</a>`)
        .join('; ');
    }
  }

  if (data.email) {
    const mailEl = document.querySelector<HTMLAnchorElement>('.contacts__item a[href^="mailto:"]');
    if (mailEl) {
      mailEl.href = `mailto:${data.email}`;
      mailEl.textContent = data.email;
    }
  }
}

export async function initSitePageCms(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-sanity-page]');
  if (!container) return;

  const pageKey = container.dataset.sanityPage;
  if (!pageKey) return;

  const page = await fetchSanity<SitePageData>(
    `*[_type == "sitePage" && pageKey == $pageKey][0]{
      title,
      subtitle,
      contentBlocks[]{
        _type,
        text,
        ordered,
        items,
        tone,
        alt,
        url,
        title,
        label,
        "imageUrl": image.asset->url,
        images[]{ "url": asset->url, alt },
        members[]{ fullName, position, phone, "photoUrl": photo.asset->url }
      }
    }`,
    { pageKey }
  );

  if (!page || !Array.isArray(page.contentBlocks) || page.contentBlocks.length === 0) {
    return;
  }



  const blocksHtml = page.contentBlocks
    .map((b) => {
      if (b._type === 'headingBlock' && b.text) {
        return `<h2 class="news-article__heading">${escapeHtml(b.text)}</h2>`;
      }
      if (b._type === 'paragraphBlock' && b.text) {
        return `<p class="news-article__p">${escapeHtml(b.text).replace(/\n/g, '<br>')}</p>`;
      }
      if (b._type === 'listBlock' && Array.isArray(b.items)) {
        const tag = b.ordered ? 'ol' : 'ul';
        const itemsHtml = b.items.map((i) => `<li>${escapeHtml(i)}</li>`).join('');
        return `<${tag} class="news-article__list">${itemsHtml}</${tag}>`;
      }
      if (b._type === 'calloutBlock' && b.text) {
        return `<div class="news-callout news-callout--${b.tone || 'yellow'}">${escapeHtml(b.text).replace(/\n/g, '<br>')}</div>`;
      }
      if (b._type === 'imageBlock' && b.imageUrl) {
        return `<figure class="news-article__figure"><img src="${sanityImg(b.imageUrl, 1200)}" alt="${escapeHtml(b.alt || '')}" loading="lazy"></figure>`;
      }
      if (b._type === 'galleryBlock' && Array.isArray(b.images)) {
        const imgs = b.images
          .map((img) => `<img src="${sanityImg(img.url, 1200)}" alt="${escapeHtml(img.alt || '')}" loading="lazy">`)
          .join('');
        return `<div class="news-article__image-grid">${imgs}</div>`;
      }
      if (b._type === 'videoBlock' && b.url) {
        return `<div class="news-article__video"><iframe src="${escapeHtml(toYoutubeEmbed(b.url))}" title="${escapeHtml(b.title || 'Відео')}" allowfullscreen loading="lazy"></iframe></div>`;
      }
      if (b._type === 'buttonBlock' && b.url && b.label) {
        return `<div class="news-article__buttons"><a href="${escapeHtml(b.url)}" target="_blank" rel="noopener noreferrer" class="btn btn--accent">${escapeHtml(b.label)}</a></div>`;
      }
      if (b._type === 'staffListBlock' && Array.isArray((b as any).members)) {
        const cardsHtml = (b as any).members
          .map((m: { fullName?: string; position?: string; phone?: string; photoUrl?: string }) => {
            const cleanPhone = m.phone ? m.phone.replace(/[^+\d]/g, '') : '';
            const phoneHtml = m.phone
              ? `<p class="staff-card__phone">тел./факс <a href="tel:${cleanPhone}">${escapeHtml(m.phone)}</a></p>`
              : '';
            const imgHtml = m.photoUrl
              ? `<div class="staff-card__photo"><img src="${sanityImg(m.photoUrl, 420)}" alt="${escapeHtml(m.fullName || '')}" width="208" height="296" loading="lazy" decoding="async" /></div>`
              : '';
            return `
              <article class="staff-card">
                ${imgHtml}
                <div class="staff-card__content">
                  <div class="staff-card__header">
                    <h2 class="staff-card__name">${escapeHtml(m.fullName || '')}</h2>
                    <p class="staff-card__position">${escapeHtml(m.position || '')}</p>
                  </div>
                  ${phoneHtml}
                </div>
              </article>
            `;
          })
          .join('');
        return `<div class="staff-list">${cardsHtml}</div>`;
      }
      if (b._type === 'accordionBlock' && Array.isArray((b as any).items)) {
        const iconSprite = `${import.meta.env.BASE_URL || '/'}icons.svg`;
        const itemsHtml = (b as any).items
          .map(
            (item: {
              title?: string;
              lead?: string;
              text?: string;
              listItems?: string[];
              ctaText?: string;
              ctaUrl?: string;
            }) => {
              const leadHtml = item.lead
                ? `<p class="advice-item__lead">${escapeHtml(item.lead)}</p>`
                : '';

              const paragraphsHtml = item.text
                ? item.text
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line) => `<p>${escapeHtml(line)}</p>`)
                    .join('')
                : '';

              const listHtml =
                Array.isArray(item.listItems) && item.listItems.length > 0
                  ? `<ul class="advice-item__list">${item.listItems
                      .map((li) => `<li>${escapeHtml(li)}</li>`)
                      .join('')}</ul>`
                  : '';

              const ctaLinkHtml = item.ctaUrl
                ? ` <a href="${escapeHtml(item.ctaUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.ctaUrl)}</a>`
                : '';

              const ctaHtml =
                item.ctaText || item.ctaUrl
                  ? `<p class="advice-item__cta">${escapeHtml(item.ctaText || '')}${ctaLinkHtml}</p>`
                  : '';

              return `
                <article class="advice-item" data-accordion-item>
                  <button
                    type="button"
                    class="advice-item__trigger"
                    data-accordion-trigger
                    aria-expanded="false"
                  >
                    <span class="advice-item__title">${escapeHtml(item.title || '')}</span>
                    <svg class="advice-item__icon" width="18" height="18" aria-hidden="true">
                      <use href="${iconSprite}#icon-chevron-down"></use>
                    </svg>
                  </button>
                  <div class="advice-item__panel" data-accordion-panel hidden>
                    <div class="advice-item__content">
                      ${leadHtml}
                      ${paragraphsHtml}
                      ${listHtml}
                      ${ctaHtml}
                    </div>
                  </div>
                </article>
              `;
            }
          )
          .join('');

        return `<div class="psychologist-accordion" data-psychologist-accordion>${itemsHtml}</div>`;
      }
      return '';
    })
    .join('');

const existingH1 = container.querySelector<HTMLElement>('h1');
const outsideH1 = !existingH1 ? document.querySelector<HTMLElement>('main h1') : null;

let headerHtml = '';
if (existingH1) {
  if (page.title) existingH1.textContent = page.title;
  headerHtml = existingH1.outerHTML;
} else if (outsideH1 && page.title) {
  outsideH1.textContent = page.title;
}

const subtitleHtml = page.subtitle
  ? `<p class="news-article__p"><strong>${escapeHtml(page.subtitle)}</strong></p>`
  : '';

container.innerHTML = `${headerHtml}${subtitleHtml}${blocksHtml}`;
initAccordion();
}