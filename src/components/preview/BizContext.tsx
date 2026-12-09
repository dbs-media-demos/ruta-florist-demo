"use client";

import { createContext, useContext, type ReactNode } from "react";
import { marketOf, type Biz } from "@/lib/biz-core";
import { defaultBiz } from "@/lib/biz";
import { moneyFor } from "@/lib/money";

const BizContext = createContext<Biz>(defaultBiz);

/** Client components read the business from here; without a provider it's the concept business. */
export function BizProvider({ biz, children }: { biz: Biz; children: ReactNode }) {
  return <BizContext.Provider value={biz}>{children}</BizContext.Provider>;
}

export const useBiz = () => useContext(BizContext);

/** "rs" on the concept site and Serbian previews, "us" on English previews. */
export const useMarket = () => marketOf(useContext(BizContext));

/** Formats a dinar amount for this page's market (4.900 RSD, or $58 on an English preview). */
export const useMoney = () => moneyFor(marketOf(useContext(BizContext)));
