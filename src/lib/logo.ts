/**
 * The lead's own logo (Forge draws it before the meeting; the CRM sanitises it): an `<svg viewBox>`
 * with `<g data-part="mark">` (stroked shapes) and `<g data-part="word">` (the name). Main ink is
 * currentColor, so it takes the colour of wherever it sits. Pure string work: runs on the server and
 * in the browser.
 */
export type BizLogo = { svg: string };

const SHAPE = /<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)(\/?)>/gi;

/** The root `<svg …>` sized by CSS (no width/height), hidden from screen readers (the name is the label). */
function rootTag(svg: string, style: string) {
  return svg.replace(/^<svg\b([^>]*)>/i, (_m, attrs: string) => {
    const own = /\sstyle\s*=\s*"([^"]*)"/i.exec(attrs)?.[1] ?? "";
    const clean = attrs.replace(/\s(width|height|class|aria-hidden|focusable|role|style)\s*=\s*("[^"]*"|'[^']*')/gi, "");
    const css = [style, own].filter(Boolean).join(";");
    return `<svg${clean} class="biz-logo__svg" aria-hidden="true" focusable="false"${css ? ` style="${css}"` : ""}>`;
  });
}

/** For the header and footer: as drawn. */
export const inlineLogo = (svg: string) => rootTag(svg.trim(), "");

/**
 * For the page loader: every shape in the mark gets `pathLength="1"` (so one dash draws its whole
 * outline) and its place in the stagger (`--i`); the root gets the count (`--n`).
 */
export function loaderLogo(svg: string) {
  const s = svg.trim();
  const markAt = s.search(/<g\b[^>]*data-part\s*=\s*["']mark["']/i);
  if (markAt < 0) return rootTag(s, "--n:1");
  const wordAt = s.search(/<g\b[^>]*data-part\s*=\s*["']word["']/i);
  const end = wordAt > markAt ? wordAt : s.length;
  let i = 0;
  const mark = s.slice(markAt, end).replace(SHAPE, (_m, tag: string, attrs: string, close: string) => {
    const n = i++;
    let a = attrs.replace(/\spathLength\s*=\s*("[^"]*"|'[^']*')/gi, "");
    a = /\sstyle\s*=\s*"/i.test(a) ? a.replace(/\sstyle\s*=\s*"/i, ` style="--i:${n};`) : `${a} style="--i:${n}"`;
    return `<${tag}${a} pathLength="1"${close}>`;
  });
  return rootTag(s.slice(0, markAt) + mark + s.slice(end), `--n:${Math.max(i, 1)}`);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * A florist's logo for a lead the CRM has no logo for (and for the concept site): the rue flower
 * (four petals, a stem that ends at a door) beside their name, in the shape the loader draws.
 */
export function floristLogo(name: string): BizLogo {
  const petal = "M16 12 C 12.6 9.4, 12.4 4.2, 16 2.2 C 19.6 4.2, 19.4 9.4, 16 12 Z";
  const petals = [0, 90, 180, 270]
    .map((r) => `<path d="${petal}" transform="rotate(${r} 16 12)" fill="currentColor" stroke="currentColor" stroke-width="0.7" stroke-linejoin="round"/>`)
    .join("");
  const width = Math.round(46 + name.length * 16.5);
  return {
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 44">` +
      `<g data-part="mark" transform="translate(0 2)">${petals}` +
      `<path d="M16 15.5 C 16 22, 10.5 25, 12 30.5 S 20 34.5, 23 37.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>` +
      `<circle cx="16" cy="12" r="1.9" fill="#e0533a" stroke="#e0533a" stroke-width="0.5"/>` +
      `<circle cx="23.4" cy="37.8" r="1.7" fill="#e0533a" stroke="#e0533a" stroke-width="0.5"/></g>` +
      `<g data-part="word"><text x="40" y="32" font-size="31" letter-spacing="-0.9" fill="currentColor">${esc(name)}</text></g>` +
      `</svg>`,
  };
}
