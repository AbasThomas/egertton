import { sfx } from '../lib/sfx';
import { floors, notes, releases } from '../data';
import { player, pulse } from '../lib/player';
import { $, calm, clamp, el, fit, gsap, hang, lerp, low, phone, scene, sized, view, visible } from '../lib/util';

/** T. Every sleeve he has put out circles him. Scroll or drag to turn the ring; play the one in front. */
export function records(glide: (id: string, p: number) => void) {
  const N = releases.length, ring = $('#ring'), sect = $('#records'), name = $('#rel-name'), when = $('#rel-when'), note = $('#rel-note'), link = $<HTMLAnchorElement>('#rel-link'), play = $<HTMLButtonElement>('#rel-play'), day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const [photo] = hang('yellow', v => phone() ? { w: v.h * .6, u: .515, v: .2, x: .5, y: .235 } : { w: v.h * 1.02, u: .515, v: .19, x: .5, y: .17 }, .75);
  const cards = releases.map((r, i) => {
    const art = el('img', { alt: '', loading: 'lazy', decoding: 'async', draggable: false }), lab = el('img', { alt: '', loading: 'lazy' }); art.onerror = () => art.remove(); lab.onerror = () => lab.remove(); art.src = r.cover; lab.src = r.cover.replace('600x600', '200x200');
    const b = el('button', { type: 'button', className: 'rec', ariaLabel: `${r.title}, ${r.date.slice(0, 4)}` }, el('i', { className: 'disc' }, lab), el('span', { className: 'art' }, el('b', { textContent: r.title }), art));
    b.style.setProperty('--f', floors[i]); b.onclick = () => { if (moved) return; if (i === cur) { sfx.play('needle'); player.toggle(r.lead); } else to(i); }; b.onfocus = () => { if (b.matches(':focus-visible') && i !== cur) to(i); }; ring.append(b); return b;
  });
  const to = (i: number) => glide('records', clamp(i, 0, N - 1) / (N - 1));
  let cur = -1, want = 0, a = 0, on = false, moved = false, spin = 0, size = 200, R = 500, cy = 0;
  sized(() => { const v = view(); size = phone() ? v.w * .47 : Math.min(v.h * .34, v.w * .22); R = phone() ? v.w * .78 : Math.min(v.w * .4, v.h * .74); cy = v.h * (phone() ? .53 : .705); ring.style.setProperty('--z', size + 'px'); if (cur >= 0) name_(); });
  const name_ = () => fit(name, view().w * .955, view().h * (phone() ? .13 : low() ? .24 : .27));
  function set(i: number) {
    if (on) sfx.play('flip'); cur = i; const r = releases[i], who = [...r.by.split(/, | & /).filter(n => n !== 'Egertton'), ...(r.feat ? [r.feat] : [])];
    const c = floors[i], L = [1, 3, 5].reduce((s, k, j) => s + parseInt(c.slice(k, k + 2), 16) * [.3, .59, .11][j], 0); sect.style.setProperty('--floor', c); sect.classList.toggle('pale', L > 118);
    name.textContent = r.title; name_(); if (!calm) gsap.fromTo(name, { yPercent: 26, scaleY: .4 }, { yPercent: 0, scaleY: 1, duration: .55, ease: 'back.out(1.6)', overwrite: true });
    when.textContent = day.format(new Date(r.date)) + (who.length ? ', with ' + who.join(', ') : '') + (r.songs > 1 ? `, ${r.songs} songs` : ''); note.textContent = notes[r.title] || ''; link.href = r.url; cards.forEach((b, j) => b.classList.toggle('cur', j === i)); label();
  }
  const label = () => { const r = releases[cur], m = player.track?.id === r.lead.id && player.playing; play.classList.toggle('on', m); $('span', play).textContent = m ? 'Pause' : r.lead.title === r.title ? 'Play' : 'Play ' + r.lead.title; };
  let was = ''; player.on(s => { const k = `${s.track?.id}${s.playing}`; if (k !== was && cur >= 0) { was = k; label(); } });
  play.onclick = () => { sfx.play('needle'); player.toggle(releases[cur].lead); }; $('#rel-prev').onclick = () => to(cur - 1); $('#rel-next').onclick = () => to(cur + 1);
  let x0 = 0, y0 = 0, s0 = 0, drag = false; const stage = $('#records .stage');
  stage.addEventListener('pointerdown', e => { if ((e.target as Element).closest('.slip')) return; x0 = e.clientX; y0 = e.clientY; s0 = want; drag = true; moved = false; });
  addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - x0; if (Math.abs(d) > 8 && Math.abs(d) > Math.abs(e.clientY - y0)) { moved = true; glide('records', clamp(s0 - d / (size * .8), 0, N - 1) / (N - 1)); } }, { passive: true });
  const up = () => { if (drag && moved) { to(Math.round(want)); setTimeout(() => (moved = false), 60); } drag = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  scene('records', p => { want = p * (N - 1); const i = Math.round(want); if (i !== cur) set(i); }); set(0); visible(ring, v => (on = v));
  gsap.ticker.add(t => {
    if (!on) return; const v = want - a; a = lerp(a, want, calm ? 1 : .12); const step = Math.PI * 2 / N, playing = player.track?.id === releases[cur].lead.id && player.playing; spin += playing ? 3.2 : .15;
    cards.forEach((b, i) => {
      const o = i - a, th = Math.atan2(Math.sin(o * step), Math.cos(o * step)), near = clamp(1 - Math.abs(o)), e = near * near * (3 - 2 * near), z = Math.cos(th), back = z < 0;
      const x = Math.sin(th) * R * (1 + .24 * Math.min(1, Math.abs(o))), y = cy - z * R * .15 + Math.sin(t * .9 + i) * 5 - e * size * .1, s = .62 + .2 * z + e * .36 + (i === cur ? pulse.hit * .05 : 0), ry = (back ? th - Math.sign(th) * Math.PI : th) * 57.3 * (1 - e) * .82;
      b.style.transform = `translate3d(calc(50vw + ${x.toFixed(1)}px - 50%),calc(${y.toFixed(1)}px - 50%),0) perspective(900px) rotateY(${ry.toFixed(2)}deg) rotateZ(${clamp(v * 3, -9, 9).toFixed(2)}deg) scale(${s.toFixed(3)})`;
      b.style.zIndex = back ? (z * 40 + 50 | 0) + '' : 200 + (z * 90 + e * 40 | 0) + ''; b.style.setProperty('--dim', (.42 + .58 * (z * .5 + .5) + e * .2).toFixed(3)); b.style.setProperty('--out', (e * 47).toFixed(1) + '%'); if (i === cur) b.style.setProperty('--spin', spin.toFixed(1) + 'deg');
    });
    photo.style.transform = `rotate(${(clamp(v, -2, 2) * 1.4 + Math.sin(t * 4) * pulse.bass * 1.2).toFixed(3)}deg)`; photo.style.transformOrigin = '50% 97%';
  });
}
