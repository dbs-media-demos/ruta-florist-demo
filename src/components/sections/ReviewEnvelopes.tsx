"use client";

import { useRef, type CSSProperties } from "react";
import { PETAL } from "@/components/brand/Logo";
import { gsap, useGSAP, deskMotion } from "@/lib/gsap";

export type EnvelopeReview = { id: string; text: string; name: string; place: string; date: string; tag: string; rating: number };

/** How each envelope lies on the table (desktop): a small turn and a drop, so the six never line up like a grid. */
const LIE = [
  { r: -2.2, y: 0, card: 1.6 },
  { r: 1.4, y: 4.5, card: -2.4 },
  { r: -0.8, y: 1.5, card: 2 },
  { r: 1.8, y: -1, card: -1.4 },
  { r: -1.4, y: 3.5, card: 2.6 },
  { r: 0.9, y: 0.5, card: -1.8 },
];

/** Rue flower sticker that seals the envelope (Ruta's mark, in the shop's poppy). */
function Seal({ className }: { className?: string }) {
  return (
    <span aria-hidden className={`grid size-9 place-items-center rounded-full bg-poppy-ink shadow-[0_2px_0_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.25)] ${className ?? ""}`}>
      <svg viewBox="8 0 16 16" className="size-5 text-paper" fill="currentColor">
        {[0, 90, 180, 270].map((r) => (
          <path key={r} d={PETAL} transform={`rotate(${r} 16 12) translate(0 2) scale(0.9) translate(1.7 -1)`} />
        ))}
      </svg>
    </span>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${n}/5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={13} height={13} viewBox="0 0 20 20" aria-hidden>
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 15l-5.2 2.7 1-5.9L1.5 7.7l5.9-.8Z" fill={i < n ? "#e0a400" : "var(--sand)"} />
        </svg>
      ))}
    </span>
  );
}

/**
 * The reviews as florist's cards in kraft envelopes. Desktop (motion allowed): as each envelope
 * scrolls in, its flap folds open and the handwritten card slides up out of it, scrubbed with the
 * scroll, ending a little turned, fully readable. Phones and reduced motion: the envelopes already
 * open with the cards out, in a swipeable strip (the next one peeking in). Every review shows once.
 */
export function ReviewEnvelopes({ reviews, from, label }: { reviews: EnvelopeReview[]; from: string; label: string }) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const list = root.current;
      if (!list || !deskMotion()) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-env]", list);
      items.forEach((item) => {
        // only envelopes still below the screen play (sealed until then, never invisible); anything already in view stays open
        if (item.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        const slot = item.querySelector<HTMLElement>("[data-slot]")!;
        const card = item.querySelector<HTMLElement>("[data-card]")!;
        const pocket = item.querySelector<HTMLElement>("[data-pocket]")!;
        const shut = item.querySelector<HTMLElement>("[data-flap-shut]")!;
        const open = item.querySelector<HTMLElement>("[data-flap-open]")!;
        // the card starts tucked inside, straight (its CSS turn is undone), its top just under the pocket's edge
        const inside = () => slot.offsetHeight - pocket.offsetHeight + 14;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: item, start: "top 96%", end: "top 38%", scrub: 0.7, invalidateOnRefresh: true },
          })
          .fromTo(item, { y: 56 }, { y: 0, duration: 0.24, ease: "power2.out", immediateRender: true }, 0)
          .fromTo(shut, { scaleY: 1 }, { scaleY: 0, duration: 0.16, ease: "power1.in", immediateRender: true }, 0.16)
          .fromTo(open, { scaleY: 0 }, { scaleY: 1, duration: 0.12, ease: "power1.out", immediateRender: true }, 0.32)
          .fromTo(card, { y: inside, rotate: () => -Number(card.dataset.turn) }, { y: 0, rotate: 0, duration: 0.58, ease: "power2.out", immediateRender: true }, 0.38);
      });
    },
    { scope: root },
  );

  return (
    <ul
      ref={root}
      aria-label={label}
      className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-6 pt-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16 lg:overflow-visible lg:px-0 lg:pb-16 xl:gap-x-14"
    >
      {reviews.map((r, i) => {
        const lie = LIE[i % LIE.length];
        return (
          <li
            key={r.id}
            data-env
            className="relative w-[80vw] max-w-[24rem] shrink-0 snap-center lg:w-auto lg:max-w-none lg:[rotate:var(--r)] lg:[translate:0_var(--y)]"
            style={{ "--r": `${lie.r}deg`, "--y": `${lie.y}rem` } as CSSProperties}
          >
            {/* back of the envelope, its flap opened up behind the card */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-[7.5rem] rounded-b-[0.6rem] rounded-t-[0.2rem] bg-[#b8976a] shadow-[0_30px_50px_-28px_rgba(23,39,31,0.55),0_8px_18px_-10px_rgba(23,39,31,0.3)]" />
            <div
              data-flap-open
              aria-hidden
              className="absolute inset-x-0 bottom-[7.5rem] h-[4.5rem] origin-bottom bg-[#c4a375] [clip-path:polygon(0_100%,50%_0,100%_100%)]"
            />

            {/* the card: in the flow, so the envelope fits however long the review is; clipped at the envelope's foot */}
            <div data-slot className="relative z-[1] overflow-hidden px-3.5 pb-[4.5rem] pt-4">
              <figure
                data-card
                data-turn={lie.card}
                className="relative rounded-[0.35rem] bg-[#fffcf6] px-6 pb-14 pt-5 text-ink shadow-[0_1px_0_rgba(23,39,31,0.06),0_14px_30px_-18px_rgba(23,39,31,0.45)] lg:[rotate:calc(var(--turn)*1deg)]"
                style={{ "--turn": lie.card } as CSSProperties}
              >
                <div className="flex items-center justify-between gap-3 border-b border-dashed border-ink/15 pb-3">
                  <Stars n={r.rating} />
                  <span className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-poppy-ink">{r.tag}</span>
                </div>
                <blockquote className="t-hand mt-4 text-[1.42rem] leading-[1.28] text-[#1f2f27] lg:text-[1.55rem]">{r.text}</blockquote>
                <figcaption className="mt-4">
                  <span className="t-hand block text-[1.5rem] leading-none text-poppy-ink lg:text-[1.65rem]">
                    {from} {r.name}
                  </span>
                  <span className="mt-1.5 block text-[0.78rem] text-muted">
                    {r.place} · {r.date}
                  </span>
                </figcaption>
              </figure>
            </div>

            {/* front pocket with its folds, and the flap still shut (desktop, before it opens) */}
            <div data-pocket aria-hidden className="absolute inset-x-0 bottom-0 z-[2] h-[7.5rem] overflow-hidden rounded-b-[0.6rem]">
              <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <path d="M0 0 L50 34 L100 0 L100 60 L0 60 Z" fill="#d6b88d" />
                <path d="M0 60 L50 30 L100 60 Z" fill="#cfb084" />
                <path d="M0 0 L50 34 L100 0" fill="none" stroke="rgba(90,62,30,0.18)" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
                <path d="M0 60 L50 30 L100 60" fill="none" stroke="rgba(255,240,215,0.35)" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
              </svg>
              <Seal className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div
              data-flap-shut
              aria-hidden
              className="absolute inset-x-0 bottom-[3.2rem] z-[3] hidden h-[4.3rem] origin-top bg-[#c9aa7d] shadow-[0_6px_10px_-6px_rgba(60,40,15,0.45)] [clip-path:polygon(0_0,100%_0,50%_100%)] [transform:scaleY(0)] desk:block"
            />
          </li>
        );
      })}
    </ul>
  );
}
