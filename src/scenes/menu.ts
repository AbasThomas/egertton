import { sfx } from '../lib/sfx';
import { Chenille } from '../lib/chenille';
import { $, $$, calm, el, gsap } from '../lib/util';

/** The menu: eight panels, one per letter of his name, each holding the photograph it opens. */
const ART: Record<string, [img: string, ground: string, pos: string]> = {
  welcome: ['palms-s', '#070a11', '50% 12%'], sound: ['hush-s', '#070a11', '52% 16%'], ten: ['nails-s', '#070a11', '30% 42%'], watch: ['point-cut-s', '#1b43cf', '40% 14%'],
  wall: ['wall-s', '#070a11', '52% 34%'], records: ['yellow-cut-s', '#eda613', '52% 30%'], party: ['party-s', '#a32f97', '66% 44%'], book: ['brim-cut', '#b3aaa1', '56% 10%'],
};
export function menu(jump: (id: string) => void, stop: () => void, start: () => void) {
  const d = $<HTMLDialogElement>('#menu'), open = $<HTMLButtonElement>('#menu-open'), shut = $<HTMLButtonElement>('#menu-close'), box = $('#panels'), gigs = $('#menu-shows'); let busy = false, patches: Chenille[] = [];
  const panels = $$('.scene[data-letter]').map(s => {
    const [img, ground, pos] = ART[s.id], cv = el('canvas', { ariaHidden: 'true' }), pic = el('img', { alt: '', loading: 'lazy' }); pic.dataset.src = `./img/${img}.webp`; pic.style.objectPosition = pos;
    const a = el('a', { href: '#' + s.id, className: 'panel' }, pic, el('span', {}, cv, el('b', { textContent: s.dataset.name! }))); a.style.background = ground; a.dataset.l = s.dataset.letter!;
    a.onclick = e => { e.preventDefault(); e.stopPropagation(); close(() => jump(s.id)); }; a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !busy) sfx.play('note', box.children.length && [...box.children].indexOf(a) / 7); }); box.append(a); return a;
  });
  const here = () => { const t = $('#nav [aria-current]') as HTMLAnchorElement | null; panels.forEach(p => (p.hash === t?.hash ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'))); };
  open.onclick = () => {
    if (busy) return; busy = true; sfx.play('panels', 1); stop(); here(); d.showModal(); open.ariaExpanded = 'true';
    panels.forEach(p => { const i = $<HTMLImageElement>('img', p); if (i.dataset.src) { i.src = i.dataset.src; delete i.dataset.src; } });
    if (!patches.length) patches = panels.map(p => { const c = new Chenille($<HTMLCanvasElement>('canvas', p), [p.dataset.l!], { yarn: ['#f3ecdc'], felt: '#0b0b0d', edge: '#b00f16', pile: 3 }); c.listen(p); return c; });
    gsap.fromTo(panels, { yPercent: i => (i % 2 ? 101 : -101) }, { yPercent: 0, duration: calm ? 0 : .75, ease: 'expo.out', stagger: .045, onComplete: () => (busy = false) }); gsap.fromTo([shut, gigs], { opacity: 0 }, { opacity: 1, delay: .5, duration: .3 });
  };
  function close(then?: () => void) {
    if (busy) return; busy = true; sfx.play('panels', 0); then?.(); gsap.to([shut, gigs], { opacity: 0, duration: .15 });
    gsap.to(panels, { yPercent: i => (i % 2 ? -101 : 101), duration: calm ? 0 : .6, ease: 'expo.in', stagger: .03, delay: then ? .12 : 0, onComplete() { busy = false; d.close(); } });
  }
  gigs.onclick = e => { e.preventDefault(); e.stopPropagation(); close(() => jump('shows')); };
  shut.onclick = () => close(); d.oncancel = e => { e.preventDefault(); close(); }; d.onclose = () => { open.ariaExpanded = 'false'; start(); open.focus({ preventScroll: true }); };
}
