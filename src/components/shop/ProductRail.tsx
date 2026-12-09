"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";
import type { Locale } from "@/lib/i18n";
import type { ProductLite } from "@/lib/commerce/types";
import { getDictionary } from "@/i18n/dictionary";
import { gsap, useGSAP, deskMotion, prefersReducedMotion } from "@/lib/gsap";
import { ProductCard } from "./ProductCard";
import { PETAL } from "@/components/brand/Logo";

/**
 * Horizontal rail: native scroll + snap on touch, drag-to-scroll with a little inertia on desktop.
 * Desktop: each bouquet arrives wrapped in kraft paper; as the rail scrolls in, the two halves of the
 * wrap fold back off the photo, once, one card after another. Hovering a card lets a petal fall.
 * Phones and reduced motion: the photos, unwrapped, in a plain swipeable rail.
 */
export function ProductRail({ items, locale, label, className }: { items: ProductLite[]; locale: Locale; label: string; className?: string }) {
  const d = getDictionary(locale);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = 0;
    let v = 0;
    let lastX = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("button")) return;
      down = true;
      moved = 0;
      startX = lastX = e.clientX;
      startLeft = el.scrollLeft;
      el.style.scrollSnapType = "none";
      gsap.killTweensOf(el);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      v = e.clientX - lastX;
      lastX = e.clientX;
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      gsap.to(el, { scrollLeft: el.scrollLeft - v * 18, duration: 0.9, ease: "power3.out", onComplete: () => (el.style.scrollSnapType = "") });
    };
    // swallow the click that ends a drag so cards don't open
    const onClick = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  useGSAP(
    () => {
      const el = track.current;
      if (!el || !deskMotion()) return; // phones: a plain swipeable rail, photos unwrapped
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return; // already in view: no wrap
      const cards = Array.from(el.children) as HTMLElement[];
      const lefts = cards.map((c) => c.querySelector("[data-wrap-l]"));
      const rights = cards.map((c) => c.querySelector("[data-wrap-r]"));
      const wraps = cards.map((c) => c.querySelector("[data-wrap]"));
      gsap.set(wraps, { autoAlpha: 1 });
      gsap.set(lefts, { rotateY: 0 });
      gsap.set(rights, { rotateY: 0 });
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top 78%", once: true } })
        .to(rights, { rotateY: 112, duration: 1.15, ease: "power3.inOut", stagger: 0.13 }, 0)
        .to(lefts, { rotateY: -112, duration: 1.15, ease: "power3.inOut", stagger: 0.13 }, 0.12)
        .to(wraps, { autoAlpha: 0, duration: 0.3, stagger: 0.13 }, 0.95);
    },
    { scope: track },
  );

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const step = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
    el.scrollBy({ left: dir * (step + 24) * 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div className={clsx("relative", className)}>
      <ul
        ref={track}
        className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-5 overflow-x-auto px-[var(--gutter)] pb-4 md:gap-6"
        aria-label={label}
        data-cursor="drag"
        data-cursor-label={d.shop.drag}
      >
        {items.map((p, i) => (
          <li key={p.id} className="rail-card relative w-[68vw] shrink-0 snap-start sm:w-[40vw] md:w-[28vw] xl:w-[21vw]">
            <ProductCard product={p} locale={locale} sizes="(min-width: 1280px) 21vw, (min-width: 768px) 28vw, 68vw" morph={false} />
            <KraftWrap seed={i} />
          </li>
        ))}
      </ul>
      <div className="mt-6 hidden justify-end gap-2 md:flex">
        <button type="button" onClick={() => scrollBy(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-line hover:border-fg" aria-label={d.product.prev}>
          ←
        </button>
        <button type="button" onClick={() => scrollBy(1)} className="grid h-12 w-12 place-items-center rounded-full border border-line hover:border-fg" aria-label={d.product.next}>
          →
        </button>
      </div>
    </div>
  );
}

/**
 * The paper a bouquet is wrapped in, over the photo: two kraft halves meeting on a slanted fold,
 * tied with twine. Hidden unless the rail plays its unwrap (desktop); petals fall from it on hover.
 */
function KraftWrap({ seed }: { seed: number }) {
  const tilt = [6, -5, 4, -6, 5, -4][seed % 6];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[2] aspect-[4/5] overflow-hidden rounded-[1.25rem] [perspective:1100px]">
      <div data-wrap className="invisible absolute inset-0">
        <div data-wrap-l className="kraft absolute inset-y-0 left-0 w-[58%] origin-left [clip-path:polygon(0_0,100%_0,82%_100%,0_100%)]" style={{ ["--tilt" as string]: `${tilt}deg` }}>
          <span className="absolute inset-x-0 top-[61%] h-[3px] bg-[#8a6a43]/70 shadow-[0_1px_0_rgba(255,240,215,0.3)]" />
        </div>
        <div data-wrap-r className="kraft absolute inset-y-0 right-0 w-[60%] origin-right [clip-path:polygon(22%_0,100%_0,100%_100%,0_100%)] [filter:brightness(0.94)]">
          <span className="absolute inset-x-0 top-[61%] h-[3px] bg-[#8a6a43]/70" />
          <span className="absolute left-[18%] top-[58%] grid size-7 place-items-center rounded-full bg-[#8a6a43] text-[0.6rem] text-[#f3e6cf]">✿</span>
        </div>
      </div>
      {/* a petal or two let go when the card is hovered */}
      <svg viewBox="12 2 8 10" className="rail-petal absolute left-[58%] top-[-6%] w-6 opacity-0 drop-shadow-[0_3px_4px_rgba(23,39,31,0.25)]" style={{ ["--dx" as string]: "-38px", ["--rot" as string]: "250deg" }}>
        <path d={PETAL} fill="#f08a70" />
      </svg>
      <svg viewBox="12 2 8 10" className="rail-petal absolute left-[30%] top-[-6%] w-5 opacity-0 drop-shadow-[0_3px_4px_rgba(23,39,31,0.25)]" style={{ ["--dx" as string]: "26px", ["--rot" as string]: "-200deg" }}>
        <path d={PETAL} fill="#f2cdbe" />
      </svg>
    </div>
  );
}
