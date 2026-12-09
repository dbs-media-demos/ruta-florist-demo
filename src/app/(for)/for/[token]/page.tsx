import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeView } from "@/views/HomeView";
import { previewBiz } from "@/lib/preview";
import { L, townOf } from "@/lib/biz-core";

// Always the CRM's current data: an edit there shows on the next reload
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const biz = await previewBiz((await params).token);
  const robots = { index: false, follow: false, googleBot: { index: false, follow: false } };
  if (!biz) return { title: "Preview not found", robots };
  const town = townOf(biz);
  const title = L(biz, `${biz.name} | Florist${town ? `, ${town}` : ""} · same-day flower delivery`, `${biz.name} | Cvećara${town ? `, ${town}` : ""} · dostava cveća danas`);
  const description = L(
    biz,
    `Hand-tied bouquets, roses, plants and subscriptions${town ? ` in ${town}` : ""}. Order by 2 pm for delivery today. Call ${biz.phoneDisplay || "us"}.`,
    `Buketi vezani rukom, ruže, biljke i pretplate${town ? ` · ${town}` : ""}. Poručite do 14:00 i stiže danas. Pozovite ${biz.phoneDisplay || "nas"}.`,
  );
  return {
    title: { absolute: title },
    description,
    robots,
    alternates: { canonical: null },
    openGraph: { type: "website", siteName: biz.name, title, description, images: [] },
    twitter: { card: "summary", title, description },
  };
}

export default async function PreviewPage({ params }: Props) {
  const biz = await previewBiz((await params).token);
  if (!biz) notFound();
  return <HomeView locale={biz.lang} biz={biz} />;
}
