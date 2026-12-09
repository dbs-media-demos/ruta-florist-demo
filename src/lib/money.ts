import { formatRsd } from "./format";
import type { Market } from "./biz-core";

/** Dinars → whole dollars for an English (US) preview; the same rate everywhere, so totals add up. */
export const usdOf = (rsd: number) => Math.round(rsd / 85);

/** $58 / $1,240 */
export const formatUsd = (rsd: number) => {
  const n = usdOf(rsd);
  return `${n < 0 ? "−" : ""}$${String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
};

/** The price formatter for a market: dinars on the concept site and Serbian previews, dollars on English previews. */
export const moneyFor = (market: Market) => (market === "us" ? formatUsd : formatRsd);
