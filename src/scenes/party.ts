import { party as tracks } from '../data';
import stones from '../stones.json';
import { lit, shot, toPhoto } from '../lib/film';
import { light } from '../lib/light';
import { player, pulse } from '../lib/player';
import { songSleeve } from '../lib/sleeve';
import { $, calm, el, gsap, hang, lerp, low, phone, scene, sized, span, view, visible } from '../lib/util';

/** O. The pink room. The track list hangs in the arch; the studs on his jacket catch your light. */
export function party() {
  const [photo] = hang('partyphoto', v => phone() ? { w: Math.max(v.h * .76, v.w * 1.5), u: .285, v: .46, x: .46, y: .455 } : low() ? { w: v.w * 1.01, u: .5, v: .435, x: .5, y: .6 } : v.h > v.w ? { w: v.h * .94, u: .42, v: .435, x: .5, y: .42 } : { w: Math.max(v.w * 1.01, v.h * .8), u: .5, v: .435, x: .5, y: .5 }, .75);
  const s0 = shot({ amb: .92, z: .2 }), HUE: [number, number, number][] = [[1, .35, .8], [.45, .55, 1], [1, .6, .25], [.55, 1, .8]]; let hue = 0, lock = 0;
  lit('partyphoto', s0, r => { if (pulse.hit > .95 && gsap.ticker.time - lock > .28) { lock = gsap.ticker.time; hue = (hue + 1) % 4; } [s0.lx, s0.ly] = toPhoto(r, light.x, light.y); s0.ox = light.px * .02; s0.oy = light.py * .012; s0.dolly = pulse.hit * .045; s0.amb = .92 - pulse.level * .75; s0.power = .35 + pulse.bass * 2.6 + pulse.hit * .8; HUE[hue].forEach((v, i) => (s0.c[i] += (v - s0.c[i]) * .25)); });
  const list = $('#partylist'), cv = $<HTMLCanvasElement>('#stones'), c = cv.getContext('2d')!;
  const rows = tracks.map(t => { const b = el('button', { type: 'button', ariaLabel: 'Play ' + t.title }, songSleeve(t, 200), el('span', { textContent: t.title })); if (t.with_) b.append(el('small', { textContent: 'with ' + t.with_ })); b.onclick = () => player.toggle(t); b.append(el('i', { className: 'pp' })); list.append(el('li', {}, b)); return b; });
  let beat = 0; player.on(s => { beat = s.playing ? 1 : 0; rows.forEach((b, i) => { const mine = s.track === tracks[i]; b.classList.toggle('cur', mine); b.classList.toggle('on', mine && s.playing); }); });
  scene('party', p => { const v = view(); photo.style.transform = phone() ? `translate3d(${-span(p, .35, .9) * photo.offsetWidth * .345}px,0,0)` : `translate3d(0,${lerp(3, -5, p)}svh,0)`; });
  let w = 0, h = 0; sized(() => { const d = Math.min(devicePixelRatio, 1.5); w = cv.width = photo.offsetWidth * d; h = cv.height = photo.offsetHeight * d; });
  const star = el('canvas', { width: 96, height: 96 }), k = star.getContext('2d')!; k.translate(48, 48); k.fillStyle = '#fff';
  for (const r of [46, 20]) { k.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (r < 30 ? Math.PI / 4 : 0), q = i % 2 ? r * .07 : r; k.lineTo(Math.cos(a) * q, Math.sin(a) * q); } k.fill(); }
  const m = { x: .7, y: .5 }; photo.parentElement!.addEventListener('pointermove', e => { const r = photo.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width; m.y = (e.clientY - r.top) / r.height; }, { passive: true });
  let on = false; visible(photo, v => (on = v));
  gsap.ticker.add(t => {
    if (!on) return; c.clearRect(0, 0, w, h); const T = calm ? 0 : t + scrollY * .004;
    stones.forEach(([u, v], i) => { const near = Math.max(0, 1 - Math.hypot(u - m.x, (v - m.y) * 1.3) * 4.2), f = Math.max(0, Math.sin(T * (.6 + i % 7 * .13) + i * 2.4 + m.x * 9)) ** 14, g = f * (.35 + near * 1.5 + beat * .3 + pulse.hit * 1.1) + near * .22; if (g < .03) return; const s = w * .034 * Math.min(1.35, g + .15); c.globalAlpha = Math.min(1, g); c.drawImage(star, u * w - s / 2, v * h - s / 2, s, s); });
  });
}
