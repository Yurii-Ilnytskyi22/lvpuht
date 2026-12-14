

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

import { fetchSanity } from '../services/sanityClient';
// Заготовка для інтеграції із Sanity CMS
export async function getAllTourPanoramas(): Promise<TourPanorama[]> {
  const result = await fetchSanity<TourPanorama[]>(`
    *[_type == "tourPanorama"] | order(order asc, _createdAt asc) {
      "id": _id,
      title,
      embedUrl
    }
  `);

  if (Array.isArray(result) && result.length > 0) {
    return result;
  }

  return STATIC_TOUR_PANORAMAS;
}