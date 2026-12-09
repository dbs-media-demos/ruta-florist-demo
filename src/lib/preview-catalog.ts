import type { Localized } from "./i18n";
import type { ProductLite } from "./commerce/types";

/**
 * A lead's preview sells the same flowers, but a few names and lines point at the concept's Belgrade
 * (a basket named after its street, a bouquet named after Ada). On a preview they read as any florist's.
 */
const RENAME: Record<string, Localized<string>> = {
  "strahinjica-basket": { sr: "Korpa iz ateljea", en: "The Studio Basket" },
  "august-at-ada": { sr: "Avgust na reci", en: "August by the River" },
};

const PHRASES: [RegExp, string][] = [
  [/u Ateljeu na Dorćolu/g, "u našem ateljeu"],
  [/u ateljeu na Dorćolu/g, "u našem ateljeu"],
  [/at the Dorćol studio/g, "at our studio"],
  [/at our Dorćol studio/g, "at our studio"],
  [/u kafiću na Dorćolu/g, "u kafiću"],
  [/at a Dorćol café/g, "at a café"],
  [/Korpe Strahinjića/g, "Korpe iz ateljea"],
  [/Korpa Strahinjića/g, "Korpa iz ateljea"],
  [/Strahinjića Basket/g, "Studio Basket"],
  [/Avgust na Adi/g, "Avgust na reci"],
  [/August at Ada/g, "August by the River"],
  [/nad Zemunom/g, "nad rekom"],
  [/over Zemun/g, "over the river"],
  [/,? ?ručno rađena u Beogradu/g, ", ručno rađena"],
  [/handmade in Belgrade/g, "handmade locally"],
  [/na Zvezdari/g, "iz komšiluka"],
  [/in Zvezdara/g, "nearby"],
  [/beogradske/g, "lokalne"],
  [/Belgrade/g, "local"],
  [/Dorćol/g, ""],
];

const clean = (s: string) => PHRASES.reduce((t, [re, to]) => t.replace(re, to), s).replace(/\s{2,}/g, " ");
const cleanL = (l: Localized<string>): Localized<string> => ({ sr: clean(l.sr), en: clean(l.en) });

export const previewName = (id: string, name: Localized<string>) => RENAME[id] ?? name;

export function previewLite<T extends ProductLite>(p: T): T {
  return { ...p, name: previewName(p.id, p.name), short: cleanL(p.short), alt: cleanL(p.alt), meaning: cleanL(p.meaning), care: cleanL(p.care) };
}
