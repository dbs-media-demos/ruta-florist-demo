import { cache } from "react";
import { bizFromCrm, type Biz } from "./biz-core";
import { defaultBiz } from "./biz";

/** The Scale by Noon CRM API, which knows the business behind a preview token. */
const CRM_API = (process.env.CRM_API_URL ?? "https://dbs-media-crm.vercel.app/api").replace(/\/$/, "");

/**
 * A reload in a meeting shouldn't wait on the CRM again: answers are kept for 20 s in this server's
 * memory (an edit in the CRM shows within 20 s). Unknown tokens are not kept.
 */
const FRESH_MS = 20_000;
const recent = new Map<string, { at: number; biz: Biz }>();

/**
 * The business for /for/<token>, or null when the token is unknown or removed. Layout and page
 * share one lookup per request via cache().
 */
export const previewBiz = cache(async (token: string): Promise<Biz | null> => {
  if (!/^[a-z0-9-]{12,80}$/i.test(token)) return null;
  const hit = recent.get(token);
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.biz;
  try {
    const res = await fetch(`${CRM_API}/demos/public/${encodeURIComponent(token)}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      recent.delete(token);
      return null;
    }
    const biz = bizFromCrm(await res.json(), defaultBiz.timezone);
    if (recent.size > 200) recent.clear();
    recent.set(token, { at: Date.now(), biz });
    return biz;
  } catch {
    // the CRM didn't answer: a page seen a moment ago still shows rather than a 404 mid-meeting
    return hit?.biz ?? null;
  }
});
