import { sfx } from '../lib/sfx';
import { album } from '../data';
import { burst } from '../lib/bats';
import { player, pulse } from '../lib/player';
import { Raffia } from '../lib/raffia';
import { $, calm, clamp, fit, gsap, low, phone, scene, sized, span, touch, view, visible } from '../lib/util';

/** Between the hands: the masquerade from the Obokhian set. Drag it, drum it, scroll it apart. */
export function masquerade() {
  const sect = $('#masquerade'), cv = $<HTMLCanvasElement>('#raffia'), big = $('.real'), lines = [...big.children] as HTMLElement[], btn = $<HTMLButtonElement>('#drum'), song = album[1];
  sized(() => { const v = view(); lines.forEach(l => fit(l, v.w * .955, phone() ? v.h * .2 : low() ? v.h * .3 : Math.min(v.h * .31, (v.h - 88 - 86 - 250) / 1.66))); });
  const r = new Raffia(cv, phone() ? 5200 : 9500); if (!r.ok) cv.remove();
  const d = { t: 0, spin: .6, rot: 0, hit: 0, bass: 0, gone: 0, px: 9, py: 9, fit: 1 }; let on = false, grab = false, lx = 0, p = 0, y0 = scrollY;
  visible(cv, v => { on = v; if (!v) sfx.straw(0); });
  btn.onclick = () => player.toggle(song); player.on(s => { const m = s.track === song && s.playing; btn.classList.toggle('on', m); const t = m ? 'Stop the drums' : 'Make it dance'; const k = $('span', btn); if (k.textContent !== t) k.textContent = t; });
  cv.onpointerdown = e => { grab = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { const b = cv.getBoundingClientRect(); d.px = ((e.clientX - b.left) / b.width * 2 - 1) * b.width / b.height; d.py = 1 - (e.clientY - b.top) / b.height * 2; if (grab) { const q = e.clientX - lx; lx = e.clientX; d.rot -= q * .008; d.spin += -q * .035; } };
  cv.onpointerup = cv.onpointercancel = () => { grab = false; if (touch) d.px = 9; }; cv.onpointerleave = () => { d.px = 9; };
  let flew = false;
  scene('masquerade', q => { p = q; d.gone = span(q, .62, 1); lines.forEach((l, i) => (l.style.transform = `translate3d(${(i % 2 ? 1 : -1) * span(q, .55, .95) * 105}vw,0,0)`)); if (q > .66 && !flew) { flew = true; burst(70, innerWidth / 2, innerHeight * .5, 1.3); } if (q < .4) flew = false; });
  gsap.ticker.add((_t, ms) => {
    const v = scrollY - y0; y0 = scrollY; if (!on) return; const k = Math.min(ms, 40) / 1000;
    d.spin += clamp(v * .012, -.9, .9) + pulse.hit * .22; d.spin = d.spin * (grab ? .9 : .965) + .018; d.spin = clamp(d.spin, -9, 9);
    d.t += k * (calm ? 0 : 1 + pulse.level * 1.3); d.rot += d.spin * k; d.hit = pulse.hit; d.bass = pulse.bass; d.fit = phone() ? .56 : .76; r.draw(d); sfx.straw(d.gone > .95 ? 0 : Math.max(0, Math.abs(d.spin) - .7) * .03);
    sect.style.setProperty('--hit', pulse.hit.toFixed(3));
  });
  void p;
}
