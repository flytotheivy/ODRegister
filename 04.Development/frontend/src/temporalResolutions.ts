import type {Locale} from './i18n';

const labels={
  unknown: ["Unknown", "Nepoznato", "Непознато"],
  punctual: ["Punctual", "Jednokratno", "Једнократно"],
  continuous: ["Continuous", "Kontinuirano", "Континуирано"],
  hourly: ["Hourly", "Svaki sat", "Сваки сат"],
  four_times_a_day: ["Four times a day", "Četiri puta dnevno", "Четири пута дневно"],
  three_times_a_day: ["Three times a day", "Tri puta dnevno", "Три пута дневно"],
  semidaily: ["Semidaily", "Dva puta dnevno", "Два пута дневно"],
  daily: ["Daily", "Dnevno", "Дневно"],
  four_times_a_week: ["Four times a week", "Četiri puta nedeljno", "Четири пута недељно"],
  three_times_a_week: ["Three times a week", "Tri puta nedeljno", "Три пута недељно"],
  semiweekly: ["Semiweekly", "Dva puta nedeljno", "Два пута недељно"],
  weekly: ["Weekly", "Nedeljno", "Недељно"],
  biweekly: ["Biweekly", "Svake dve nedelje", "Сваке две недеље"],
  three_times_a_month: ["Three times a month", "Tri puta mesečno", "Три пута месечно"],
  semimonthly: ["Semimonthly", "Dva puta mesečno", "Два пута месечно"],
  monthly: ["Monthly", "Mesečno", "Месечно"],
  bimonthly: ["Bimonthly", "Svaka dva meseca", "Свака два месеца"],
  quarterly: ["Quarterly", "Kvartalno", "Квартално"],
  three_times_a_year: ["Three times a year", "Tri puta godišnje", "Три пута годишње"],
  semiannual: ["Semiannual", "Dva puta godišnje", "Два пута годишње"],
  annual: ["Annual", "Godišnje", "Годишње"],
  biennial: ["Biennial", "Svake dve godine", "Сваке две године"],
  triennial: ["Triennial", "Svake tri godine", "Сваке три године"],
  quadrennial: ["Quadrennial", "Svake četiri godine", "Сваке четири године"],
  quinquennial: ["Quinquennial", "Svakih pet godina", "Сваких пет година"],
  decennial: ["Decennial", "Svakih deset godina", "Сваких десет година"],
  irregular: ["Irregular", "Neredovno", "Нередовно"],
} as const;

export const resolutionCodes=Object.keys(labels) as (keyof typeof labels)[];
const localeIndex:Record<Locale,0|1|2>={en:0,'sr-Latn':1,'sr-Cyrl':2};

export function resolutionLabel(code:string,locale:Locale){
  return labels[code as keyof typeof labels]?.[localeIndex[locale]]??code;
}
