import "../../../globals.css";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RootDocument } from "@/components/layout/RootDocument";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { BizProvider } from "@/components/preview/BizContext";
import { PreviewGuard } from "@/components/preview/PreviewGuard";
import { LogoLoader } from "@/components/preview/LogoLoader";
import { rootViewport } from "@/lib/layout-meta";
import { floristLogo } from "@/lib/logo";
import { previewBiz } from "@/lib/preview";
import { siteUrl } from "@/lib/site";

export const viewport = rootViewport;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  formatDetection: { telephone: false, email: false, address: false },
};

/**
 * A personalised preview made in the Scale by Noon CRM: this demo's homepage with a real business's
 * name, phone, address, hours and rating, in its language (the CRM's `lang`: Serbian leads get the
 * Serbian page, English leads the English one). Its own root layout, so <html lang> is theirs from the
 * first byte. The token is the key; removing the demo in the CRM makes the page 404.
 */
export default async function PreviewLayout({ children, params }: { children: ReactNode; params: Promise<{ token: string }> }) {
  const { token } = await params;
  const biz = await previewBiz(token);
  if (!biz) notFound();
  const logo = biz.logo ?? floristLogo(biz.shortName);
  return (
    <RootDocument locale={biz.lang}>
      <BizProvider biz={biz}>
        {/* their logo draws itself before the homepage shows (first view in the tab) */}
        <LogoLoader svg={logo.svg} token={token} exit="fade" />
        <SiteChrome locale={biz.lang} biz={biz}>
          {children}
        </SiteChrome>
        <PreviewGuard />
      </BizProvider>
    </RootDocument>
  );
}
