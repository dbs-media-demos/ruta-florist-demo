import { hours, site } from "./site";
import type { Biz, DayHours, Lang } from "./biz-core";
import { summarizeHours } from "./biz-core";

export type { Biz } from "./biz-core";

function conceptBiz(lang: Lang): Biz {
  const week: DayHours[] = Array.from({ length: 7 }, (_, day) => {
    const h = hours.find((x) => x.day === day);
    return { day, open: h?.open ?? null, close: h?.close ?? null };
  });
  return {
    lang,
    name: site.name,
    shortName: site.name,
    tagline: null,
    area: site.city,
    phone: site.phone,
    phoneDisplay: site.phoneDisplay,
    address: { street: site.street, city: site.city, region: site.district, postal: site.postalCode, full: `${site.street}, ${site.postalCode} ${site.city}` },
    timezone: site.timezone,
    hours: week,
    hoursSummary: summarizeHours(week, lang),
    rating: { ...site.rating },
    preview: false,
    logo: null,
    areas: [],
  };
}

/** The fictional florist as a Biz: what the concept site shows (previews swap in a real one). */
export const defaultBiz = conceptBiz("sr");
/** The same business in English, for the English switch (/en). */
export const defaultBizEn = conceptBiz("en");
export const conceptBizFor = (lang: Lang) => (lang === "sr" ? defaultBiz : defaultBizEn);
