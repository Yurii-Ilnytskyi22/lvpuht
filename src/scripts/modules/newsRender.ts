import { asset, getAllNews, NewsBlock, NewsGalleryImage, NewsItem } from '../data/newsData';
import { pageUrl } from '../services/sanityClient';

/**
 * Екранування HTML-спецсимволів для безпечного вставлення тексту та атрибутів
 */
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

/**
 * Перевірка URL на безпечні протоколи (блокує javascript:, data: тощо)
 */
function safeUrl(url: string | undefined | null): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:|tel:|\/|#|\.\.?\/)/i.test(trimmed)) {
    return esc(trimmed);
  }
  return '#';
}

/**
 * Санітизація форматованого HTML (залишає лише безпечні теги: strong, b, em, i, br, a)
 */
function sanitizeRichHtml(rawHtml: string | undefined | null): string {
  if (!rawHtml) return '';
  const template = document.createElement('template');
  template.innerHTML = rawHtml;

  const allowedTags = new Set(['STRONG', 'B', 'EM', 'I', 'BR', 'A']);

  const cleanNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!allowedTags.has(el.tagName)) {
          // Замінюємо заборонений тег на його безпечний текстовий вміст
          const textNode = document.createTextNode(el.textContent || '');
          node.replaceChild(textNode, el);
          continue;
        }

        // Очищаємо всі атрибути, крім дозволених
        const attrs = Array.from(el.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          if (el.tagName === 'A' && name === 'href') {
            const val = attr.value.trim();
            if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(val)) {
              el.setAttribute('href', '#');
            }
          } else if (el.tagName === 'A' && (name === 'target' || name === 'rel' || name === 'class')) {
            // Дозволені атрибути для стилізації та зовнішніх посилань
          } else {
            el.removeAttribute(attr.name);
          }
        }

        if (el.tagName === 'A' && el.getAttribute('target') === '_blank') {
          el.setAttribute('rel', 'noopener noreferrer');
        }

        cleanNode(el);
      }
    }
  };

  cleanNode(template.content);
  return template.innerHTML;
}

function createNewsCardHTML(item: NewsItem, revealDelayMs?: number): string {
  const detailUrl = pageUrl(`src/pages/news/news-details.html?slug=${encodeURIComponent(item.slug)}`);
  const revealClass = revealDelayMs !== undefined ? ' news-card--reveal' : '';
  const revealStyle =
    revealDelayMs !== undefined ? ` style="animation-delay: ${revealDelayMs}ms"` : '';

  return `
    <article class="news-card${revealClass}"${revealStyle}>
      <a href="${esc(detailUrl)}" class="news-card__image-link" tabindex="-1" aria-hidden="true">
        <img
          src="${safeUrl(item.cover)}"
          alt=""
          width="640"
          height="400"
          class="news-card__image"
          loading="lazy"
          decoding="async"
        />
      </a>

      <div class="news-card__body">
        <h2 class="news-card__title">
          <a href="${esc(detailUrl)}">${esc(item.title)}</a>
        </h2>

        <div class="news-card__footer">
          <div class="news-card__meta">
            <time datetime="${esc(item.isoDate)}" class="news-card__date">${esc(item.date)}</time>
            <span class="news-card__author">${esc(item.author)}</span>
          </div>

          <a href="${esc(detailUrl)}" class="news-btn">
            <span>Детальніше</span>
            <span class="news-btn__arrow" aria-hidden="true">&rsaquo;</span>
          </a>
        </div>
      </div>
    </article>
  `;
}

function renderBlock(block: NewsBlock, articleTitle: string): string {
  switch (block.type) {
    case 'paragraph':
      return `<p class="news-detail__paragraph">${sanitizeRichHtml(block.html)}</p>`;

    case 'heading': {
      const mod = block.variant === 'purple' ? ' news-detail__subheading--purple' : '';
      if (block.href) {
        return `<h2 class="news-detail__subheading${mod}"><a href="${safeUrl(block.href)}" target="_blank" rel="noopener noreferrer" class="news-detail__subheading-link">${esc(block.text)}</a></h2>`;
      }
      return `<h2 class="news-detail__subheading${mod}">${esc(block.text)}</h2>`;
    }

    case 'callout':
      return `<div class="news-callout news-callout--${esc(block.tone)}">${sanitizeRichHtml(block.html)}</div>`;

    case 'list': {
      const tag = block.ordered ? 'ol' : 'ul';
      const cls = block.ordered ? 'news-detail__list news-detail__list--ordered' : 'news-detail__list';
      const itemsHTML = block.items.map((item) => `<li>${sanitizeRichHtml(item)}</li>`).join('');
      return `<${tag} class="${cls}">${itemsHTML}</${tag}>`;
    }

    case 'image': {
      const sizeClass = block.size === 'medium' ? ' news-detail__figure--medium' : '';
      const altText = esc(block.alt || articleTitle);
      if (block.href) {
        return `
          <figure class="news-detail__figure${sizeClass}">
            <a href="${safeUrl(block.href)}" target="_blank" rel="noopener noreferrer" class="news-detail__banner-link">
              <img src="${safeUrl(block.src)}" alt="${altText}" loading="lazy" decoding="async" />
            </a>
          </figure>
        `;
      }
      return `
        <figure class="news-detail__figure${sizeClass}">
          <button
            type="button"
            class="news-detail__photo-btn"
            data-lightbox-src="${safeUrl(block.src)}"
            data-lightbox-caption="${altText}"
          >
            <img src="${safeUrl(block.src)}" alt="${altText}" loading="lazy" decoding="async" />
          </button>
        </figure>
      `;
    }

    case 'imageGrid':
      return `
        <div class="news-detail__image-grid">
          ${block.images
            .map((img) => {
              const altText = esc(img.alt || articleTitle);
              return `
                <button
                  type="button"
                  class="news-detail__photo-btn"
                  data-lightbox-src="${safeUrl(img.src)}"
                  data-lightbox-caption="${altText}"
                >
                  <img src="${safeUrl(img.src)}" alt="${altText}" loading="lazy" decoding="async" />
                </button>
              `;
            })
            .join('')}
        </div>
      `;

    case 'gallery': {
      const first = block.images[0];
      if (!first) return '';
      const encodedGallery = encodeURIComponent(JSON.stringify(block.images));
      return `
        <div class="news-gallery-preview">
          <button
            type="button"
            class="news-gallery-preview__btn"
            data-news-gallery="${encodedGallery}"
            aria-label="Відкрити галерею (${block.images.length} фото)"
          >
            <img src="${safeUrl(first.src)}" alt="${esc(first.alt || articleTitle)}" loading="lazy" decoding="async" />
            <span class="news-gallery-preview__badge">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <span>1 / ${block.images.length} — Переглянути всі</span>
            </span>
          </button>
        </div>
      `;
    }

    case 'video':
      return `
        <div class="news-detail__video news-detail__video--single">
          <iframe
            src="${safeUrl(block.embedUrl)}"
            title="${esc(block.title || articleTitle)}"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
      `;

    case 'videoGrid':
      return `
        <div class="news-detail__video-grid">
          ${block.videos
            .map(
              (v) => `
                <div class="news-detail__video">
                  <iframe
                    src="${safeUrl(v.embedUrl)}"
                    title="${esc(v.title || articleTitle)}"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowfullscreen
                  ></iframe>
                </div>
              `
            )
            .join('')}
        </div>
      `;

    case 'buttons':
      return `
        <div class="news-detail__buttons">
          ${block.items
            .map((btn) => {
              const targetAttrs = btn.external ? ' target="_blank" rel="noopener noreferrer"' : '';
              return `
                <a href="${safeUrl(btn.url)}"${targetAttrs} class="news-btn news-btn--lg">
                  <span>${esc(btn.label)}</span>
                  <span class="news-btn__arrow" aria-hidden="true">&rsaquo;</span>
                </a>
              `;
            })
            .join('')}
        </div>
      `;

    case 'admissionPromo': {
      const firstRule = block.rulesImages[0];
      const encodedRules = encodeURIComponent(JSON.stringify(block.rulesImages));

      return `
        <div class="news-admission">
          <div class="applicant__tracks">
            <div class="track-card track-card--9">
              <div class="track-card__badge">
                <svg aria-hidden="true">
                  <use href="${esc(asset('icons.svg#icon-grade-9'))}"></use>
                </svg>
              </div>
              <div class="track-card__body">
                <h3 class="track-card__title">${esc(block.grade9.title)}</h3>
                <ul class="track-card__list">
                  ${block.grade9.items.map((item) => `<li>${sanitizeRichHtml(item)}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div class="track-card track-card--11">
              <div class="track-card__body">
                <h3 class="track-card__title">${esc(block.grade11.title)}</h3>
                <ul class="track-card__list">
                  ${block.grade11.items.map((item) => `<li>${sanitizeRichHtml(item)}</li>`).join('')}
                </ul>
              </div>
              <div class="track-card__badge">
                <svg aria-hidden="true">
                  <use href="${esc(asset('icons.svg#icon-grade-11'))}"></use>
                </svg>
              </div>
            </div>
          </div>

          <div class="applicant__info-row">
            <div class="info-box">
              <h3 class="info-box__title">Наші контакти:</h3>
              <ul class="info-box__list">
                <li><strong>Number:</strong> <span>${esc(block.contacts.phones.join('; '))}</span></li>
                <li>
                  <strong>Social:</strong>
                  <a href="${safeUrl(block.contacts.socialUrl)}" target="_blank" rel="noopener noreferrer">${esc(block.contacts.socialLabel)}</a>
                </li>
                <li>
                  <strong>E-Mail:</strong>
                  <a href="mailto:${esc(block.contacts.email)}">${esc(block.contacts.email)}</a>
                </li>
              </ul>
            </div>

            <div class="info-box info-box--rules">
              <button
                type="button"
                class="rules-trigger"
                data-news-gallery="${encodedRules}"
                aria-label="Відкрити ${esc(block.rulesTitle)}"
              >
                <span class="rules-trigger__title">${esc(block.rulesTitle)}</span>
                <span class="rules-trigger__preview">
                  <img
                    src="${safeUrl(firstRule?.src || '')}"
                    alt="Обкладинка: ${esc(block.rulesTitle)}"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              </button>
            </div>
          </div>

          <div class="applicant__cta-wrap">
            <a
              href="${safeUrl(block.applyButton.url)}"
              target="_blank"
              rel="noopener noreferrer"
              class="application-banner"
            >
              <span class="application-banner__title">
                <span>${esc(block.applyButton.label)}</span>
                <span aria-hidden="true">&rsaquo;</span>
              </span>
            </a>
          </div>

          <div class="applicant__docs-grid">
            <div class="docs-column">
              <h3 class="docs-column__title">${esc(block.docsGeneral.title)}</h3>
              <ol class="docs-column__list">
                ${block.docsGeneral.items.map((doc) => `<li>${esc(doc)}</li>`).join('')}
              </ol>
            </div>

            <div class="docs-column">
              <h3 class="docs-column__title">${esc(block.docsOrphans.title)}</h3>
              <ol class="docs-column__list">
                ${block.docsOrphans.items.map((doc) => `<li>${esc(doc)}</li>`).join('')}
              </ol>
            </div>
          </div>
        </div>
      `;
    }

    default:
      return '';
  }
}

// Вбудований модальний переглядач для багатосторінкових галерей (27, 10 і 4 фото)
function initNewsGalleryModal(): void {
  const galleryTriggers = document.querySelectorAll<HTMLButtonElement>('[data-news-gallery]');
  if (!galleryTriggers.length) return;

  let modal = document.querySelector<HTMLElement>('.news-gallery-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'news-gallery-modal';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="news-gallery-modal__backdrop" data-gallery-close></div>
      <div class="news-gallery-modal__dialog" role="dialog" aria-modal="true" aria-label="Галерея публікації">
        <button type="button" class="news-gallery-modal__close" data-gallery-close aria-label="Закрити">&times;</button>
        <button type="button" class="news-gallery-modal__nav news-gallery-modal__nav--prev" data-gallery-prev aria-label="Попереднє фото">&#8249;</button>
        <div class="news-gallery-modal__stage">
          <img src="" alt="" data-gallery-img />
          <div class="news-gallery-modal__footer">
            <span data-gallery-caption></span>
            <span class="news-gallery-modal__counter" data-gallery-counter></span>
          </div>
        </div>
        <button type="button" class="news-gallery-modal__nav news-gallery-modal__nav--next" data-gallery-next aria-label="Наступне фото">&#8250;</button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  let currentImages: NewsGalleryImage[] = [];
  let currentIndex = 0;
  let lastTrigger: HTMLElement | null = null;

  const imgEl = modal.querySelector<HTMLImageElement>('[data-gallery-img]')!;
  const captionEl = modal.querySelector<HTMLElement>('[data-gallery-caption]')!;
  const counterEl = modal.querySelector<HTMLElement>('[data-gallery-counter]')!;
  const closeBtn = modal.querySelector<HTMLButtonElement>('.news-gallery-modal__close');

  const updateSlide = () => {
    const item = currentImages[currentIndex];
    if (!item) return;
    imgEl.src = item.src;
    imgEl.alt = item.alt || '';
    captionEl.textContent = item.alt || '';
    counterEl.textContent = `${currentIndex + 1} / ${currentImages.length}`;
  };

  const closeModal = () => {
    modal!.hidden = true;
    document.body.style.overflow = '';
    lastTrigger?.focus();
    lastTrigger = null;
  };

  galleryTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      try {
        currentImages = JSON.parse(decodeURIComponent(btn.dataset.newsGallery || '[]'));
        currentIndex = 0;
        if (!currentImages.length) return;
        lastTrigger = btn;
        updateSlide();
        modal!.hidden = false;
        document.body.style.overflow = 'hidden';
        closeBtn?.focus();
      } catch (e) {
        console.error('Помилка відкриття галереї новин:', e);
      }
    });
  });

  modal.querySelectorAll('[data-gallery-close]').forEach((el) => el.addEventListener('click', closeModal));
  modal.querySelector('[data-gallery-prev]')?.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    updateSlide();
  });
  modal.querySelector('[data-gallery-next]')?.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % currentImages.length;
    updateSlide();
  });

  document.addEventListener('keydown', (e) => {
    if (modal!.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') {
      currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
      updateSlide();
    }
    if (e.key === 'ArrowRight') {
      currentIndex = (currentIndex + 1) % currentImages.length;
      updateSlide();
    }
  });
}

export async function initNews(): Promise<void> {
  const homeNewsContainer = document.querySelector<HTMLElement>('[data-home-news]');
  const allNewsContainer = document.querySelector<HTMLElement>('[data-news-list]');
  const detailContainer = document.querySelector<HTMLElement>('[data-news-detail]');

  if (!homeNewsContainer && !allNewsContainer && !detailContainer) return;

  const newsList = await getAllNews();

  // 1. Головна сторінка: рівно 3 останні публікації
  if (homeNewsContainer) {
    homeNewsContainer.innerHTML = newsList.slice(0, 3).map((item) => createNewsCardHTML(item)).join('');
  }

  // 2. Сторінка "Новини": перші 6 публікацій + плавне підвантаження та автоскрол
  if (allNewsContainer) {
    const INITIAL_COUNT = 6;
    const STEP_COUNT = 6;
    let visibleCount = INITIAL_COUNT;

    const moreWrapper = document.querySelector<HTMLElement>('[data-news-more-wrapper]');
    const moreBtn = document.querySelector<HTMLButtonElement>('[data-news-more-btn]');

    const renderNewsGrid = (prevCount = 0) => {
      allNewsContainer.innerHTML = newsList
        .slice(0, visibleCount)
        .map((item, idx) => {
          const isNew = prevCount > 0 && idx >= prevCount;
          const delayMs = isNew ? Math.min((idx - prevCount) * 70, 350) : undefined;
          return createNewsCardHTML(item, delayMs);
        })
        .join('');

      if (!moreWrapper || !moreBtn) return;

      if (newsList.length <= INITIAL_COUNT) {
        moreWrapper.hidden = true;
        return;
      }

      moreWrapper.hidden = false;
      moreBtn.textContent = visibleCount >= newsList.length ? 'Згорнути' : 'Дивитись більше';
    };

    renderNewsGrid();

    moreBtn?.addEventListener('click', () => {
      if (visibleCount >= newsList.length) {
        visibleCount = INITIAL_COUNT;
        renderNewsGrid();
        allNewsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        const prevCount = visibleCount;
        visibleCount = Math.min(visibleCount + STEP_COUNT, newsList.length);
        renderNewsGrid(prevCount);

        const firstNewCard = allNewsContainer.querySelector<HTMLElement>('.news-card--reveal');
        if (firstNewCard) {
          requestAnimationFrame(() => {
            const headerOffset = 100;
            const targetTop =
              firstNewCard.getBoundingClientRect().top + window.scrollY - headerOffset;

            window.scrollTo({
              top: Math.max(0, targetTop),
              behavior: 'smooth',
            });
          });
        }
      }
    });
  }

  // 3. Детальна сторінка новини (?slug=...)
  if (detailContainer) {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    const article = slug ? newsList.find((n) => n.slug === slug) : undefined;

    if (!article) {
      document.title = 'Новину не знайдено — Львівське ВПУ харчових технологій';
      detailContainer.innerHTML = `
        <div class="news-not-found">
          <h1>Новину не знайдено</h1>
          <p>Можливо, публікацію було переміщено або посилання містить помилку.</p>
          <a href="${esc(pageUrl('src/pages/news/news.html'))}" class="news-btn news-btn--lg">
            <span>Повернутися до всіх новин</span>
            <span class="news-btn__arrow" aria-hidden="true">&rsaquo;</span>
          </a>
        </div>
      `;
      return;
    }

    document.title = `${article.title} — Львівське ВПУ харчових технологій`;

    const titleEl = detailContainer.querySelector('[data-news-title]');
    const dateEl = detailContainer.querySelector('[data-news-date]');
    const authorEl = detailContainer.querySelector('[data-news-author]');
    const heroEl = detailContainer.querySelector('[data-news-hero]');
    const bodyEl = detailContainer.querySelector('[data-news-body]');

    if (titleEl) titleEl.textContent = article.title;
    if (dateEl) dateEl.textContent = article.date;
    if (authorEl) authorEl.textContent = article.author.toLowerCase();

    if (heroEl && article.cover) {
      heroEl.innerHTML = `<img src="${safeUrl(article.cover)}" alt="${esc(article.title)}" fetchpriority="high" decoding="async" />`;
    }

    if (bodyEl) {
      bodyEl.innerHTML = article.blocks.map((block) => renderBlock(block, article.title)).join('');
    }

    initNewsGalleryModal();
  }
}