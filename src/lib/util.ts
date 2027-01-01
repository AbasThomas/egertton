import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of t between a and b, clamped and eased at both ends. */
export const span = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(pointer: coarse)').matches;
export const phone = () => innerWidth < 760 && innerHeight > innerWidth;
/** Any upright screen, tablets included. */
export const tall = () => innerHeight > innerWidth;
/** A phone on its side: plenty of width, hardly any height. */
export const low = () => innerHeight <= 520 && innerWidth > innerHeight;
export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: (Node | string)[]) => {
  const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n;
};
/** Viewport as the stage sees it (100svh), not the shifting mobile innerHeight. */
export const view = () => { const s = $('.stage'); return { w: document.documentElement.clientWidth, h: s?.offsetHeight || innerHeight }; };

const onSize: (() => void)[] = [];
export const sized = (f: () => void) => { onSize.push(f); f(); };
let last = '';
new ResizeObserver(() => { const v = view(), k = v.w + 'x' + v.h; if (k !== last) { last = k; onSize.forEach(f => f()); ScrollTrigger.refresh(); } }).observe(document.documentElement);

/** Hang a photograph so that its focal point (u,v) lands on a point of the viewport. */
export function hang(id: string, f: (v: { w: number; h: number }) => { w: number; u: number; v: number; x: number; y: number }, ar = 0.8) {
  const main = document.getElementById(id)!, all = [main, ...$$(`[data-twin="${id}"]`)];
  sized(() => {
    const vp = view(), p = f(vp), h = p.w / ar;
    for (const e of all) Object.assign(e.style, { width: p.w + 'px', height: h + 'px', left: vp.w * p.x - p.w * p.u + 'px', top: vp.h * p.y - h * p.v + 'px' });
  });
  return all;
}

/** Set a line to an exact width: the knit stretches first (wdth axis), then the size gives. */
export function fit(e: HTMLElement, width: number, maxH: number) {
  e.style.fontSize = '100px'; e.style.setProperty('--wd', '100');
  const w0 = e.offsetWidth; if (!w0) return;
  const size = Math.min(maxH, (width / w0) * 100 * 1.9);
  e.style.fontSize = size + 'px';
  const at = (wd: number) => { e.style.setProperty('--wd', wd + ''); return e.offsetWidth; };
  let lo = 50, hi = 150;
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; at(m) > width ? (hi = m) : (lo = m); }
  const w = at(lo); if (w > width) e.style.fontSize = (size * width) / w + 'px';
}

/** Scroll progress of a scene while it is the one on stage (0..1), not counting its exit. */
export function scene(id: string, fn: (p: number) => void, enter?: (p: number) => void) {
  const s = document.getElementById(id)!;
  ScrollTrigger.create({ trigger: s, start: 'top top', end: () => `+=${Math.max(1, s.offsetHeight - 2 * view().h)}`, onUpdate: t => fn(t.progress), onRefresh: t => fn(t.progress) });
  if (enter) ScrollTrigger.create({ trigger: s, start: 'top bottom', end: 'top top', onUpdate: t => enter(t.progress), onRefresh: t => enter(t.progress) });
}
export const visible = (e: Element, f: (on: boolean) => void) => new IntersectionObserver(x => f(x[x.length - 1].isIntersecting)).observe(e);
export { gsap, ScrollTrigger };
