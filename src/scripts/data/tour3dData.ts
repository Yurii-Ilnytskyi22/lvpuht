export interface TourPanorama {
  id: string;
  title: string;
  embedUrl: string;
}

export const STATIC_TOUR_PANORAMAS: TourPanorama[] = [
  {
    id: 'tour-1',
    title: 'Головний фасад училища (пл. Данила Галицького, 8)',
    embedUrl: '', // Встав сюди src першого iframe
  },
  {
    id: 'tour-2',
    title: 'Вхід та прилегла територія училища',
    embedUrl: '',
  },
  {
    id: 'tour-3',
    title: 'Коридор першого поверху та центральні сходи',
    embedUrl: '',
  },
  {
    id: 'tour-4',
    title: 'Навчальна аудиторія',
    embedUrl: '',
  },
  {
    id: 'tour-5',
    title: 'Коридор із виставковими вітринами',
    embedUrl: '',
  },
  {
    id: 'tour-6',
    title: 'Центральний вестибюль та дерев’яні двері',
    embedUrl: '',
  },
  {
    id: 'tour-7',
    title: 'Навчально-виробнича пекарська майстерня',
    embedUrl: '',
  },
  {
    id: 'tour-8',
    title: 'Виробничий цех та лабораторний зал',
    embedUrl: '',
  },
  {
    id: 'tour-9',
    title: 'Кабінет української літератури та народознавства',
    embedUrl: '',
  },
  {
    id: 'tour-10',
    title: 'Хол та зона очікування',
    embedUrl: '',
  },
  {
    id: 'tour-11',
    title: 'Інтерактивний навчальний клас',
    embedUrl: '',
  },
  {
    id: 'tour-12',
    title: 'Лекційна аудиторія',
    embedUrl: '',
  },
  {
    id: 'tour-13',
    title: 'Музей історії та традицій училища',
    embedUrl: '',
  },
  {
    id: 'tour-14',
    title: 'Панорама Львова та Високого Замку з висоти',
    embedUrl: '',
  },
  {
    id: 'tour-15',
    title: 'Адміністративний кабінет / приймальня',
    embedUrl: '',
  },
  {
    id: 'tour-16',
    title: 'Центральний вхід до корпусу',
    embedUrl: '',
  },
];

// Заготовка для інтеграції із Sanity CMS
const SANITY_PROJECT_ID = '';
const SANITY_DATASET = 'production';

export async function getAllTourPanoramas(): Promise<TourPanorama[]> {
  if (!SANITY_PROJECT_ID) {
    return STATIC_TOUR_PANORAMAS;
  }

  try {
    const query = encodeURIComponent(`
      *[_type == "tourPanorama"] | order(order asc, _createdAt asc) {
        "id": _id,
        title,
        embedUrl
      }
    `);
    const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}?query=${query}`;
    const res = await fetch(url);
    const data = await res.json();

    if (Array.isArray(data.result) && data.result.length > 0) {
      return data.result;
    }
  } catch (err) {
    console.error('Помилка завантаження 3D-туру з Sanity:', err);
  }

  return STATIC_TOUR_PANORAMAS;
}