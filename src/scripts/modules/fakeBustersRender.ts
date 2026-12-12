import { getFakeBustersData } from '../data/fakeBustersData';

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
          const textNode = document.createTextNode(el.textContent || '');
          node.replaceChild(textNode, el);
          continue;
        }

        const attrs = Array.from(el.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          if (el.tagName === 'A' && name === 'href') {
            const val = attr.value.trim();
            if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(val)) {
              el.setAttribute('href', '#');
            }
          } else if (el.tagName === 'A' && (name === 'target' || name === 'rel' || name === 'class')) {
            // Дозволені атрибути посилання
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

export async function initFakeBustersPage(): Promise<void> {
  const container = document.querySelector<HTMLElement>('[data-fake-busters]');
  if (!container) return;

  const data = await getFakeBustersData();

  const paragraphsHTML = (data.paragraphs || [])
    .filter((html) => html.trim().length > 0)
    .map((html) => `<p class="simple-text-content__paragraph">${sanitizeRichHtml(html)}</p>`)
    .join('');

  container.innerHTML = `
    <h1 class="simple-text-content__title">${esc(data.title)}</h1>
    <div class="simple-text-content__body">
      ${paragraphsHTML}
    </div>
  `;
}