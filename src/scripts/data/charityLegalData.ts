const BASE = import.meta.env.BASE_URL || '/';
const asset = (path: string) => `${BASE}${path.replace(/^\//, '')}`;

export interface LegalPoster {
  src: string;
  caption: string;
}

export interface CharityLegalPageData {
  title: string;
  intro: string;
  posters: LegalPoster[];
  outroParagraphs: string[];
}

export const STATIC_CHARITY_LEGAL_DATA: CharityLegalPageData = {
  title: 'Роз’яснення щодо правових аспектів благодійної та волонтерської діяльності',
  intro: 'З метою запобігання шахрайству та іншим зловживанням у сфері благодійної та волонтерської діяльності Міністерство внутрішніх справ України спільно з Національною поліцією України та Міністерством соціальної політики України підготувало відповідні роз’яснення щодо правових аспектів благодійної та волонтерської діяльності.', // Встав вступний абзац зі свого макета
  posters: [
    {
      src: asset('images/legal/charity-poster-1.jpg'),
      caption: 'Гуманітарна допомога — це адресна безоплатна допомога (питання 1–3)',
    },
    {
      src: asset('images/legal/charity-poster-2.jpg'),
      caption: 'Гуманітарна допомога — це адресна безоплатна допомога (питання 4–6)',
    },
    {
      src: asset('images/legal/charity-poster-3.jpg'),
      caption: 'Гуманітарна допомога — це адресна безоплатна допомога (питання 7–9)',
    },
    {
      src: asset('images/legal/charity-poster-4.jpg'),
      caption: 'Гуманітарна допомога — це адресна безоплатна допомога (питання 10–12)',
    },
    {
      src: asset('images/legal/charity-poster-5.jpg'),
      caption: 'Гуманітарна допомога — це адресна безоплатна допомога (питання 13–15)',
    },
    {
      src: asset('images/legal/charity-poster-6.jpg'),
      caption: 'Гуманітарна допомога — це адресна безоплатна допомога (питання 16)',
    },
  ],
  outroParagraphs: [
    'Підтримка благодійної та волонтерської діяльності є одним із пріоритетів, окреслених Національною стратегією сприяння розвитку громадянського суспільства в Україні на 2021-2026 роки, що затверджена Указом Президента України від 07 вересня 2021 року № 487/2021. Адже рівень розвитку такої діяльності є свідченням сильного громадянського суспільства й ознакою демократичної держави. Проте в умовах війни благодійні ініціативи та волонтерський рух стали ще й дієвою зброєю у боротьбі українського народу з російськими окупантами. Відтак поточним урядовим планом заходів з реалізації Нацстратегії визначено цілу низку заходів, спрямованих на посилення цієї сфери, її розвиток у межах правового поля. Зокрема й шляхом проведення відповідної роз’яснювальної роботи.', // Встав перший підсумковий абзац
    'У межах міжсекторальної співпраці, спрямованої на запобігання та протидію шахрайству та іншим зловживанням у благодійній та волонтерській діяльності, надання послуг та пільг у цій сфері, що визначено одним із завдань згадуваного урядового плану заходів, МВС, Національна поліція та Мінсоцполітики розробили низку роз’яснень стосовно запобігання виникненню передумов для вчинення правопорушень у цій сфері.', // Встав другий підсумковий абзац
    'Роз’яснення розміщені у зручному для перегляду форматі на офіційному вебсайті МВС. Також матеріали доступні для завантаження і подальшого поширення.', // Встав третій підсумковий абзац
  ],
};

// Заготовка під Sanity Headless CMS
const SANITY_PROJECT_ID = '';
const SANITY_DATASET = 'production';

export async function getCharityLegalData(): Promise<CharityLegalPageData> {
  if (!SANITY_PROJECT_ID) {
    return STATIC_CHARITY_LEGAL_DATA;
  }

  try {
    const query = encodeURIComponent(`
      *[_type == "charityLegalPage"][0] {
        title,
        intro,
        "posters": posters[]{
          "src": asset->url,
          caption
        },
        outroParagraphs
      }
    `);
    const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}?query=${query}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.result) {
      return data.result;
    }
  } catch (err) {
    console.error('Помилка завантаження сторінки правових роз’яснень із Sanity:', err);
  }

  return STATIC_CHARITY_LEGAL_DATA;
}