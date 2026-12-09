"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import type { Locale } from "@/lib/i18n";
import { openStatus } from "@/lib/biz-core";
import { getDictionary } from "@/i18n/dictionary";
import { useBiz } from "@/components/preview/BizContext";

/** Live "Open · until 20:00" badge, in the business's own timezone and hours (the lead's on a preview). */
export function OpenStatus({ locale, className }: { locale: Locale; className?: string }) {
  const d = getDictionary(locale);
  const biz = useBiz();
  const [label, setLabel] = useState<{ open: boolean; text: string } | null>(null);

  useEffect(() => {
    const compute = () => setLabel(openStatus({ hours: biz.hours, timezone: biz.timezone, lang: locale }));
    compute();
    const id = window.setInterval(compute, 60000);
    return () => window.clearInterval(id);
  }, [biz.hours, biz.timezone, locale]);

  if (!biz.hours) return null;
  return (
    <span className={clsx("inline-flex min-h-5 items-center gap-2 text-sm", className)}>
      <span className={clsx("h-2 w-2 rounded-full", label?.open ? "bg-[#4f9a62]" : label ? "bg-poppy" : "bg-sage")} aria-hidden />
      <span>{label?.text ?? d.footer.hours}</span>
    </span>
  );
}
