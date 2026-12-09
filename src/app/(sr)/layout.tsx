import "../globals.css";
import { RootDocument } from "@/components/layout/RootDocument";
import { rootMetadata, rootViewport } from "@/lib/layout-meta";
import { LogoLoader } from "@/components/preview/LogoLoader";
import { floristLogo } from "@/lib/logo";

export const metadata = rootMetadata("sr");
export const viewport = rootViewport;

export default function SerbianLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument locale="sr">
      {/* Ruta's logo draws itself on the first page of the visit */}
      <LogoLoader svg={floristLogo("Ruta").svg} token="ruta" exit="fade" />
      {children}
    </RootDocument>
  );
}
