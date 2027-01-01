import { sfx } from '../lib/sfx';
import { floors, releases, sessions } from '../data';
import { Candles } from '../lib/candles';
import { lit, shot, toPhoto } from '../lib/film';
import { light } from '../lib/light';
import { player, pulse } from '../lib/player';
import { sleeve } from '../lib/sleeve';
import { $, calm, clamp, el, fit, gsap, hang, scene, sized, span, tall, view, visible } from '../lib/util';

/**
 * G. The listening room. He records with the lights off and candles on the desk.
 * Scroll strikes three candles; each one is a song, and its flame moves with it. Then he hushes the room.
 */
const AT = [.27, .5, .73], END = .955;
export function sound(goTo: (id: string, p: number) => void) {
  const [photo] = hang('hush', v => tall() ? { w: Math.max(v.w * 1.16, v.h * .52), u: .54, v: 0, x: .5, y: 0 } : { w: Math.max(v.w * .64, v.h * 1.02), u: .2, v: .34, x: .05, y: .42 });
  const red = $('.lens-red'), box = $('#says'), cv = $<HTMLCanvasElement>('#candles');
  const songs = sessions.map(x => { const i = releases.findIndex(r => r.title === x.release); return { ...x, r: releases[i], floor: floors[i], t: releases[i].lead }; });
  const panels = songs.map(x => {
    const name = el('h3', {}, el('span', { textContent: x.t.title })), play = el('button', { type: 'button', className: 'play' }, el('i', { className: 'pp' }), el('span', { textContent: 'Play' })); play.onclick = () => player.toggle(x.t);
    return box.appendChild(el('div', {}, el('p', { className: 'yr', textContent: x.r.date.slice(0, 4) }), name, el('section', {}, sleeve(x.t.title, x.r.cover, x.floor, 400), el('div', { className: 'about' }, el('p', { textContent: x.line }), play))));
  });
  const names = panels.map(d => $('h3 span', d)), buttons = panels.map(d => $('.play', d)); let sounding = -1;
  player.on(st => { const i = st.playing ? songs.findIndex(x => x.t.id === st.track?.id) : -1; if (i === sounding) return; sounding = i; buttons.forEach((b, j) => { b.classList.toggle('on', j === i); $('span', b).textContent = j === i ? 'Pause' : 'Play'; }); });
  const list = AT.map(() => ({ x: 0, y: 0, w: .03, lit: 0, smoke: 0 })), wax = new Candles(cv, list), want = [0, 0, 0], was = [0, 0, 0];
  const hits = list.map((_, i) => { const b = el('button', { type: 'button', className: 'wick', ariaLabel: `Light the candle and play ${songs[i].t.title}` }); b.onclick = () => { goTo('sound', AT[i] + .13); player.toggle(songs[i].t); }; box.before(b); return b; });
  sized(() => { const v = view(), P = tall(); names.forEach(n => fit(n, P ? v.w - 48 : Math.min(v.w * .46, 1200), v.h * (P ? .13 : .25))); const set = P ? [[.15, .485, .03], [.5, .525, .037], [.86, .465, .026]] : [[.085, .7, .03], [.325, .765, .039], [.475, .655, .026]]; set.forEach(([x, y, w], i) => { Object.assign(list[i], { x, y, w }); Object.assign(hits[i].style, { left: x * 100 + '%', top: y * 100 + '%' }); }); });
  const s0 = shot({ c: [1, .6, .29], z: .2, warm: 1 }); s0.extra = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let dark = calm ? .5 : 0, p = 0, on = false;
  lit('hush', s0, r => {
    const t = gsap.ticker.time; s0.amb = 1 - dark * .93; s0.warm = dark; s0.ox = light.px * .012 * dark; s0.dolly = span(p, .28, 1) * .09;
    list.forEach((c, i) => { const [x, y] = toPhoto(r, c.x * innerWidth, (c.y - .05) * innerHeight), f = .9 + .07 * Math.sin(t * (9 + i * 2.3) + i) * Math.sin(t * 5.1 + i * 4) + .03 * Math.sin(t * 21 + i); s0.extra![i] = [x, y, c.lit * f * (i === sounding ? 1 + pulse.bass * .7 : 1) * (tall() ? 1.9 : 2.7)]; });
  });
  visible(cv, v => (on = v));
  photo.style.transformOrigin = '50.5% 21.3%';
  scene('sound', q => {
    p = q; const z = calm ? 1 : span(p, 0, .24), s = calm ? 1 : Math.exp((1 - z) * Math.log(26));
    photo.style.transform = `scale(${s})`; red.style.opacity = (calm ? 0 : clamp((s - 9) / 9)) + ''; if (!calm) dark = span(p, .12, .245); cv.style.opacity = calm ? '1' : span(p, .17, .25) + '';
    AT.forEach((a, i) => { want[i] = p > a && p < END ? 1 : 0; hits[i].style.visibility = p > .24 ? 'visible' : 'hidden';
      const next = AT[i + 1] ?? END, o = clamp((p - a - .01) / .035) * (1 - clamp((p - next + .035) / .03)); panels[i].style.opacity = o + ''; panels[i].style.visibility = o > .01 ? 'visible' : 'hidden';
      names[i].style.transform = calm ? '' : `translateY(${((1 - span(p, a, a + .05)) * 105).toFixed(1)}%)`; });
  });
  gsap.ticker.add((t, ms) => {
    if (!on) return; const k = Math.min(ms, 50) / 1000;
    list.forEach((c, i) => { if (was[i] > want[i]) { c.smoke = .001; sfx.play('blow'); } else if (was[i] < want[i]) sfx.play('match'); was[i] = want[i]; if (c.lit > .5 && Math.random() < k * 2.2) sfx.play('crackle'); c.lit += (want[i] - c.lit) * Math.min(1, k * (want[i] ? 3.6 : 11)); if (c.smoke > 0) c.smoke = c.smoke >= 1 ? 0 : c.smoke + k * .42; }); const keep = list.map(c => c.lit); if (sounding >= 0) list[sounding].lit *= 1 + pulse.bass * .9 + pulse.hit * .5; wax.draw(calm ? 1 : t); list.forEach((c, i) => (c.lit = keep[i]));
  });
}
