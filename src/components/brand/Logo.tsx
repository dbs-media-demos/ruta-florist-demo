import clsx from "clsx";
import { inlineLogo } from "@/lib/logo";

/**
 * Ruta's mark: a four-petal rue flower whose stem becomes a dotted delivery route that ends
 * at a door (the dot). "Ruta" is rue in Serbian and reads as "route" in English.
 */
export const PETAL = "M16 12 C 12.6 9.4, 12.4 4.2, 16 2.2 C 19.6 4.2, 19.4 9.4, 16 12 Z";

export function Mark({ className, accent = "var(--poppy)", title }: { className?: string; accent?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 40" className={className} aria-hidden={title ? undefined : true} role={title ? "img" : undefined} fill="none">
      {title && <title>{title}</title>}
      <g fill="currentColor">
        {[0, 90, 180, 270].map((r) => (
          <path key={r} d={PETAL} transform={`rotate(${r} 16 12)`} />
        ))}
      </g>
      <circle cx="16" cy="12" r="1.9" fill={accent} />
      <path d="M16 15.5 C 16 22, 10.5 25, 12 30.5 S 20 34.5, 23 37.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0.01 3.2" />
      <circle cx="23.4" cy="37.8" r="1.7" fill={accent} />
    </svg>
  );
}

/** Ruta's mark and name; on a preview the lead's name (or their own logo, drawn for the meeting). */
export function Logo({ className, markClass = "h-[1.55em] w-auto", name = "Ruta", svg }: { className?: string; markClass?: string; name?: string; svg?: string }) {
  if (svg) return <span className={clsx("biz-logo inline-flex h-[2em] items-center [&_svg]:h-full [&_svg]:w-auto", className)} dangerouslySetInnerHTML={{ __html: inlineLogo(svg) }} />;
  const long = name.length > 10;
  return (
    <span className={clsx("inline-flex min-w-0 items-center gap-[0.35em] leading-none", className)}>
      <Mark className={clsx(markClass, "shrink-0")} />
      <span className={clsx("truncate font-serif tracking-[-0.03em]", long ? clsx("max-w-[52vw] sm:max-w-[22rem] md:text-[1.2em]", name.length > 14 ? "text-[0.92em]" : "text-[1.05em]") : "text-[1.5em]")}>{name}</span>
    </span>
  );
}
