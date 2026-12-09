"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import type { Locale } from "@/lib/i18n";
import { zones, rivers, studioPin, type Zone } from "@/content/zones";
import { areasOf, marketOf, townOf, type Biz } from "@/lib/biz-core";
import { useBiz, useMoney } from "@/components/preview/BizContext";
import { gsap, useGSAP, deskMotion } from "@/lib/gsap";

/**
 * Stylised map of Belgrade's delivery zones (not to scale). Hover, focus or tap a zone to see
 * its price and delivery time; the zones ink in one by one when the map scrolls into view.
 */
export function ZoneMap({ locale, value, onSelect, className }: { locale: Locale; value?: string; onSelect?: (id: string) => void; className?: string }) {
  const biz = useBiz();
  const formatRsd = useMoney();
  const list = biz.preview ? ringZones(biz) : zones;
  const [active, setActive] = useState<string>(value ?? list[0].id);
  const root = useRef<HTMLDivElement>(null);
  const z = list.find((x) => x.id === (value ?? active)) ?? list[0];
  const sr = locale === "sr";
  const us = marketOf(biz) === "us";
  const town = townOf(biz);

  useGSAP(
    () => {
      if (!deskMotion() || !root.current) return; // phones: the map, drawn
      const q = gsap.utils.selector(root);
      const paths = q("[data-zone-path]") as unknown as SVGPathElement[];
      (q("[data-river]") as unknown as SVGPathElement[]).forEach((r) => {
        const len = r.getTotalLength();
        gsap.set(r, { strokeDasharray: len, strokeDashoffset: len });
      });
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
      tl.to(q("[data-river]"), { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" })
        .to(paths, { strokeDashoffset: 0, duration: 1.1, stagger: 0.08, ease: "power2.out" }, 0.2)
        .fromTo(q("[data-zone-fill]"), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.08 }, 0.6)
        .fromTo(q("[data-label]"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05 }, 0.9)
        .fromTo(q("[data-pin]"), { scale: 0, transformOrigin: "50% 100%" }, { scale: 1, duration: 0.8, ease: "back.out(2.4)" }, 1.2);
    },
    { scope: root },
  );

  const pick = (id: string) => {
    setActive(id);
    onSelect?.(id);
  };

  return (
    <div ref={root} className={clsx("grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center", className)}>
      <svg viewBox="0 0 600 460" className="w-full overflow-visible" role="group" aria-label={biz.preview ? (sr ? `Mapa zona dostave: ${town}` : `Delivery zones: ${town}`) : sr ? "Mapa zona dostave u Beogradu" : "Map of Belgrade delivery zones"}>
        <defs>
          <pattern id="zm-dots" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="currentColor" opacity="0.12" />
          </pattern>
        </defs>
        <rect width="600" height="460" fill="url(#zm-dots)" rx="24" />
        {biz.preview ? (
          // their town: rings around the studio, with the eight compass ticks of a delivery radius
          <g aria-hidden className="text-current">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return <path key={i} data-river d={`M${300 + Math.cos(a) * 210} ${230 + Math.sin(a) * 210} L${300 + Math.cos(a) * 222} ${230 + Math.sin(a) * 222}`} stroke="currentColor" strokeWidth="1.4" opacity="0.35" />;
            })}
            <text x="560" y="452" textAnchor="end" className="fill-current text-[11px] italic opacity-50">{sr ? "nije u razmeri" : "not to scale"}</text>
          </g>
        ) : (
          <>
            <path data-river d={rivers.danube} fill="none" stroke="#9cb7c8" strokeWidth="16" strokeLinecap="round" opacity="0.55" />
            <path data-river d={rivers.sava} fill="none" stroke="#9cb7c8" strokeWidth="13" strokeLinecap="round" opacity="0.55" />
            <text x="520" y="52" className="fill-current text-[11px] italic opacity-50">Dunav</text>
            <text x="30" y="318" className="fill-current text-[11px] italic opacity-50">Sava</text>
          </>
        )}
        {list.map((zone) => {
          const on = zone.id === z.id;
          return (
            <g
              key={zone.id}
              role="button"
              tabIndex={0}
              aria-pressed={on}
              aria-label={`${zone.name}: ${zone.price === 0 ? (sr ? "besplatna dostava" : "free delivery") : formatRsd(zone.price)}, ${zone.eta[locale]}`}
              onMouseEnter={() => !onSelect && setActive(zone.id)}
              onFocus={() => !onSelect && setActive(zone.id)}
              onClick={() => pick(zone.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  pick(zone.id);
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible>path:last-of-type]:stroke-[var(--poppy)] [&:focus-visible>path:last-of-type]:stroke-[3]"
            >
              <path
                data-zone-fill
                d={zone.path}
                fillRule="evenodd"
                className="transition-[fill] duration-500"
                fill={on ? "var(--poppy)" : zone.central ? "color-mix(in oklab, var(--moss) 22%, var(--surface))" : "color-mix(in oklab, var(--moss) 10%, var(--surface))"}
              />
              <path data-zone-path d={zone.path} fill="none" stroke={on ? "var(--poppy-ink)" : "currentColor"} strokeOpacity={on ? 1 : 0.35} strokeWidth={on ? 2 : 1.2} strokeLinejoin="round" />
              <text data-label x={zone.label[0]} y={zone.label[1]} textAnchor="middle" className={clsx("pointer-events-none select-none text-[11.5px] font-semibold transition-[fill]", on ? "fill-white" : "fill-current")}>
                {zone.name}
              </text>
            </g>
          );
        })}
        <g data-pin transform={biz.preview ? "translate(300 230)" : `translate(${studioPin[0]} ${studioPin[1]})`} className="pointer-events-none">
          <circle r="16" fill="var(--poppy)" opacity="0.18" className="animate-ping [transform-box:fill-box] [transform-origin:center]" />
          <circle r="6.5" fill="var(--ink)" stroke="#fff" strokeWidth="2" />
          <text y="-14" textAnchor="middle" className="fill-current text-[10px] font-bold uppercase tracking-[0.12em]">
            {biz.preview ? (biz.shortName.length > 16 ? (sr ? "Atelje" : "Studio") : biz.shortName) : "Ruta"}
          </text>
        </g>
      </svg>

      <div className="rounded-[1.5rem] border border-line bg-surface p-6" aria-live="polite">
        <p className="t-eyebrow text-muted">{sr ? "Zona dostave" : "Delivery zone"}</p>
        <p className="t-h3 mt-2">{z.name}</p>
        <p className="mt-1 text-sm text-muted">{z.hoods[locale]}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5">
          <div>
            <dt className="text-xs text-muted">{sr ? "Cena dostave" : "Delivery"}</dt>
            <dd className="t-price mt-1 text-xl">{z.price === 0 ? (sr ? "Besplatno" : "Free") : formatRsd(z.price)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{sr ? "Hitna isporuka" : "Express"}</dt>
            <dd className="mt-1 text-xl font-semibold">{z.eta[locale]}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-muted">
          {z.central ? (sr ? `Besplatno preko ${formatRsd(6000)}.` : `Free over ${formatRsd(6000)}.`) : biz.preview ? (sr ? "Termini od 9 do 21h." : us ? "Delivery windows 9 am – 9 pm." : "Windows 9:00–21:00.") : sr ? "Termini 9–21h, i nedeljom do 15h." : "Windows 9:00–21:00, Sundays until 15:00."}
        </p>
      </div>
    </div>
  );
}

/** A donut between two radii around the studio (600×460 map, centre 300,230). */
const ring = (r0: number, r1: number) => {
  const c = (r: number) => `M${300 - r} 230 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  return r0 ? `${c(r1)} ${c(r0)}` : c(r1);
};

/** A preview's delivery zones: three rings around their studio, named after their town and areas. */
function ringZones(biz: Biz): Zone[] {
  const town = townOf(biz);
  const areas = areasOf(biz).filter((a) => a !== town);
  const rest = areas.slice(2).join(", ");
  return [
    {
      id: "z1", name: areas[0] ?? (biz.lang === "sr" ? "Centar" : "Downtown"), central: true, price: 0,
      hoods: { sr: town ? `${town}, centar` : "Centar grada", en: town ? `Central ${town}` : "The town centre" },
      eta: { sr: "za 90 min", en: "within 90 min" }, path: ring(0, 70), label: [300, 262],
    },
    {
      id: "z2", name: areas[1] ?? (town || (biz.lang === "sr" ? "Grad" : "Town")), central: true, price: 350,
      hoods: { sr: town ? `Ostali delovi: ${town}` : "Ostali delovi grada", en: town ? `The rest of ${town}` : "The rest of town" },
      eta: { sr: "za 2 h", en: "within 2 h" }, path: ring(70, 138), label: [300, 128],
    },
    {
      id: "z3", name: biz.lang === "sr" ? "Okolina" : "Nearby towns", central: false, price: 650,
      hoods: { sr: rest || "Do 20 km od ateljea", en: rest || (biz.lang === "en" ? "Up to 12 miles from the studio" : "Up to 20 km from the studio") },
      eta: { sr: "za 3 h", en: "within 3 h" }, path: ring(138, 204), label: [300, 61],
    },
  ];
}
