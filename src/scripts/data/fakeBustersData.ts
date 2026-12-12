export interface SimpleTextPageData {
  title: string;
  paragraphs: string[];
}

export const STATIC_FAKE_BUSTERS_DATA: SimpleTextPageData = {
  title: 'Fake.Busters /Мисливці за фейками',
  paragraphs: [
    'З грудня 2024 року працює розважально-просвітницький канал «Fake.Busters /Мисливці за фейками», який створено Благодійною організацією «Smart Angel» за підтримки ПРООН в Україні та фінансування уряду Японії.',
    'На каналі розміщено відеосерії з актуальних питань протидії дезінформації в соціальних мережах.',
    'Наразі контент каналу зібрав близько 2 мільйонів переглядів і понад 115 тисяч реакцій аудиторії.',
    'Канал доступний за посиланням: <a href="https://www.tiktok.com/@fake.busters" target="_blank" rel="noopener noreferrer" class="simple-text-content__link">https://www.tiktok.com/@fake.busters</a>.',
  ],
};

// Заготовка під Sanity Headless CMS
const SANITY_PROJECT_ID = '';
const SANITY_DATASET = 'production';

export async function getFakeBustersData(): Promise<SimpleTextPageData> {
  if (!SANITY_PROJECT_ID) {
    return STATIC_FAKE_BUSTERS_DATA;
  }

  try {
    const query = encodeURIComponent(`
      *[_type == "simpleInfoPage" && slug.current == "fake-busters"][0] {
        title,
        paragraphs
      }
    `);
    const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}?query=${query}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.result) {
      return data.result;
    }
  } catch (err) {
    console.error('Помилка завантаження сторінки Fake.Busters із Sanity:', err);
  }

  return STATIC_FAKE_BUSTERS_DATA;
}