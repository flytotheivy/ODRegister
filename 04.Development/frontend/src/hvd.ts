import type {Locale} from './i18n';

const categories = {
  geospatial: ['Geospatial', 'Geoprostorni podaci', 'Геопросторни подаци'],
  earth_observation_environment: ['Earth observation and environment', 'Posmatranje Zemlje i životna sredina', 'Посматрање Земље и животна средина'],
  meteorological: ['Meteorological', 'Meteorološki podaci', 'Метеоролошки подаци'],
  statistics: ['Statistics', 'Statistika', 'Статистика'],
  companies_company_ownership: ['Companies and company ownership', 'Preduzeća i vlasništvo nad preduzećima', 'Предузећа и власништво над предузећима'],
  mobility: ['Mobility', 'Mobilnost', 'Мобилност'],
} as const;
export type HvdCategory = keyof typeof categories;
export const hvdCategories = Object.keys(categories) as HvdCategory[];
const localeIndex: Record<Locale, 0|1|2> = {en: 0, 'sr-Latn': 1, 'sr-Cyrl': 2};
export function categoryLabel(value: HvdCategory, locale: Locale) {
  return categories[value][localeIndex[locale]];
}

export type HvdData = {is_hvd?: boolean|null; hvd_category?: HvdCategory|null; hvd_portal_url?: string|null};
export type HvdKey = keyof HvdData;
export function isPortalLink(value: string) {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && url.host === 'data.gov.rs' && !url.username && !url.password
      && /^\/(?:(?:sr|sl|en)\/)?datasets\/[a-zA-Z0-9-]{1,250}\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}
export function hvdPayload(item: HvdData) {
  return {
    is_hvd: item.is_hvd ?? null,
    hvd_category: item.is_hvd ? item.hvd_category ?? null : null,
    hvd_portal_url: item.is_hvd ? item.hvd_portal_url?.trim() || null : null,
  };
}
export function validHvdData(item: HvdData) {
  return (item.is_hvd == null || typeof item.is_hvd === 'boolean')
    && (item.hvd_category == null || item.is_hvd === true && hvdCategories.includes(item.hvd_category))
    && (item.hvd_portal_url == null || item.is_hvd === true && typeof item.hvd_portal_url === 'string' && isPortalLink(item.hvd_portal_url));
}
export function hvdIssues(item: HvdData): HvdKey[] {
  if (item.is_hvd == null) return ['is_hvd'];
  if (!item.is_hvd) return [];
  const issues: HvdKey[] = [];
  if (!item.hvd_category) issues.push('hvd_category');
  if (item.hvd_portal_url?.trim() && !isPortalLink(item.hvd_portal_url)) issues.push('hvd_portal_url');
  return issues;
}
