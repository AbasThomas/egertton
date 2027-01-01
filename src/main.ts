import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/schibsted-grotesk';
import './styles/main.css';
import Lenis from 'lenis';
import { $, $$, calm, el, gsap, phone, ScrollTrigger, view } from './lib/util';
import { Chenille } from './lib/chenille';
import * as jacket from './scenes/jacket';
import { film } from './scenes/opening';
import { cam, settled, welcome } from './scenes/welcome';
import { sound } from './scenes/sound';
import { ten } from './scenes/ten';
import { watch } from './scenes/watch';
import { wall } from './scenes/wall';
import { masquerade } from './scenes/masquerade';
import { bat, burst } from './lib/bats';
import { roll } from './lib/film';
import { player } from './lib/player';
import { listen, sfx } from './lib/sfx';
import { menu as panels } from './scenes/menu';
import { records } from './scenes/records';
import { party } from './scenes/party';
import { book } from './scenes/book';
import { shows } from './scenes/shows';

history.scrollRestoration = 'manual';
const lenis = new Lenis({ smoothWheel: !calm, lerp: .11 });
lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); lenis.stop();

/* ---------- photographs ---------- */
const size = phone() ? 's' : 'l';
function load(img: HTMLImageElement) {
  const n = img.dataset.img!, src = (s: string) => `./img/${n}${n === 'brim-cut' ? '' : '-' + s}.webp`;
  return new Promise<void>(ok => { img.onload = () => { img.decode().catch(() => {}).finally(() => ok()); }; img.onerror = () => { if (img.dataset.retry) { ok(); return; } img.dataset.retry = '1'; img.src = src('s'); }; img.src = src(size); });
}

/* ---------- moving between letters: a sleeve is pulled across ---------- */
const sleeve = $('#sleeve'); let moving = false;
const top = (id: string) => { const s = document.getElementById(id)!; return s.getBoundingClientRect().top + scrollY; };
function go(id: string, p = 0) {
  const s = document.getElementById(id); if (!s || moving) return;
  const y = top(id) + p * Math.max(0, s.offsetHeight - 2 * view().h) + 2, land = () => { lenis.scrollTo(y, { immediate: true, force: true }); ScrollTrigger.update(); };
  history.replaceState(null, '', '#' + id);
  if (calm) { land(); return; }
  moving = true; lenis.stop(); sfx.play('sleeve');
  gsap.timeline({ onComplete() { moving = false; lenis.start(); sleeve.style.visibility = 'hidden'; } })
    .set(sleeve, { visibility: 'visible', yPercent: 0, y: '100lvh' }).to(sleeve, { y: '-18lvh', duration: .62, ease: 'power3.in' }).call(() => burst(36, innerWidth / 2, innerHeight * .6, 1.2), [], '<.5').call(land).to(sleeve, { y: '-140lvh', duration: .75, ease: 'power3.out' }, '+=.08');
}
/** Glide within a scene (used by the ten nails). */
const glide = (id: string, p: number) => lenis.scrollTo(top(id) + p * (document.getElementById(id)!.offsetHeight - 2 * view().h), { duration: .7 });

/* ---------- his name is the menu ---------- */
function menu() {
  const dyes: Chenille[] = [], nav = $('#nav'), scenes = $$('.scene[data-letter]'), links = scenes.map(s => {
    const cv = el('canvas', { ariaHidden: 'true' }), a = el('a', { href: '#' + s.id, ariaLabel: s.dataset.name! }, cv, el('span', { textContent: s.dataset.name! })); nav.append(a);
    const c = new Chenille(cv, [s.dataset.letter!], { yarn: ['#f3ecdc'], felt: '#0b0b0d', edge: '#b00f16', pile: 2.1 }); c.listen(a); dyes.push(c); a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sfx.play('tick', scenes.indexOf(s) / 7); }); return a;
  });
  document.addEventListener('click', e => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]'); if (!a) return; e.preventDefault(); const id = a.hash.slice(1); if (document.body.classList.contains('closed')) enter(id); else go(id); });
  let cur = -1, told = 0; const mark = () => { let i = 0; scenes.forEach((s, j) => { if (s.getBoundingClientRect().top < innerHeight * .5) i = j; }); if (i !== cur) { links[cur]?.removeAttribute('aria-current'); links[i].setAttribute('aria-current', 'true'); nav.classList.toggle('tell', scenes[i].getBoundingClientRect().bottom > innerHeight * 1.5); clearTimeout(told); told = window.setTimeout(() => nav.classList.remove('tell'), 1900); dyes[cur]?.dye('#f3ecdc'); dyes[i].dye('#f0aa1c'); cur = i; } };
  lenis.on('scroll', mark); mark();
}

/* ---------- Red Night: put his glasses on ---------- */
function glasses() {
  const b = $('#glasses'), night = $('.night'), frames = $('.frames'), f = $('svg', frames); let on = false, busy = false;
  b.onclick = () => {
    if (busy) return; on = !on; sfx.play('lens', +on); b.ariaPressed = on + '';
    if (calm) { gsap.set(night, { autoAlpha: +on }); return; } busy = true;
    const t = gsap.timeline({ onComplete() { busy = false; frames.style.visibility = 'hidden'; } }).set(frames, { visibility: 'visible' });
    on ? t.fromTo(f, { yPercent: -260, scale: 1, rotate: -9 }, { yPercent: 0, rotate: 0, duration: .5, ease: 'power3.out' }).to(f, { scale: 16, duration: .8, ease: 'power3.in', transformOrigin: '25% 50%' }).to(night, { autoAlpha: 1, duration: .45 }, .75)
      : t.fromTo(f, { scale: 16, yPercent: 0, rotate: 0, transformOrigin: '25% 50%' }, { scale: 1, duration: .7, ease: 'power3.out' }).to(night, { autoAlpha: 0, duration: .4 }, .2).to(f, { yPercent: -260, rotate: -9, duration: .5, ease: 'power3.in' });
  };
}

/* ---------- film grain ---------- */
function grain() { const c = el('canvas', { width: 160, height: 160 }), x = c.getContext('2d')!, d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); $('.grain').style.backgroundImage = `url(${c.toDataURL()})`; }

/* ---------- start ---------- */
let entered = false, rest = () => {};
function enter(id = location.hash.slice(1), replay = false) {
  if (entered) return; entered = true; const body = document.body, at = id && id !== 'welcome' && document.getElementById(id);
  if (at) { rest(); body.classList.remove('closed'); body.classList.add('ui'); settled(); ScrollTrigger.refresh(); lenis.start(); lenis.scrollTo(top(id) + 2, { immediate: true, force: true }); return; }
  film(() => { body.classList.remove('closed'); ScrollTrigger.refresh(); lenis.start(); rest(); }, () => {}, replay);
}
function again() { sfx.play('tear'); jacket.tear(); entered = false; lenis.stop(); document.body.classList.add('closed'); document.body.classList.remove('ui'); lenis.scrollTo(0, { immediate: true, force: true }); history.replaceState(null, '', location.pathname + location.search); ScrollTrigger.update(); Object.assign(cam, { amb: 0, up: 0, eye: 0 }); gsap.delayedCall(calm ? 0 : .7, () => enter('', true)); }

/* ---------- each scene is pushed back and darkened by the next ---------- */
function depth() {
  const all = $$('.scene'); all.slice(1).forEach((s, i) => { const prev = $('.stage', all[i]); const set = (e: number) => { const on = e > 0 && e < 1 && !calm; prev.style.transform = on ? `translate3d(0,${(-e * 12).toFixed(2)}svh,0) scale(${(1 - e * .07).toFixed(4)})` : ''; prev.style.setProperty('--sh', on ? (e * .72).toFixed(3) : '0'); }; ScrollTrigger.create({ trigger: s, start: 'top bottom', end: 'top top', onUpdate: t => set(t.progress), onRefresh: t => set(t.progress) });  });
}

async function start() {
  const imgs = $$<HTMLImageElement>('img[data-img]'), first = Promise.all(imgs.slice(0, 2).map(load));
  await Promise.race([Promise.all([document.fonts.load("800 40px 'Anybody Variable'"), document.fonts.load("500 17px 'Schibsted Grotesk Variable'")]), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
  jacket.dress(); menu(); glasses(); bat(); roll(); grain();
  const all = $$('.scene'); listen($('#sound-toggle'), () => { let id = 'welcome'; for (const s of all) if (s.getBoundingClientRect().top < innerHeight * .5) id = s.id; return id; }); player.on(s => sfx.duck(s.playing));
  welcome(); sound(glide); ten(glide); masquerade(); watch(); wall(); records(glide); party(); shows(glide); book(again); depth();
  panels(id => { const y = top(id) + 2; history.replaceState(null, '', '#' + id); setTimeout(() => { lenis.scrollTo(y, { immediate: true, force: true }); ScrollTrigger.update(); }, 60); }, () => lenis.stop(), () => lenis.start());
  await Promise.race([first, new Promise(r => setTimeout(r, 5000))]);
  rest = () => { imgs.slice(2).forEach(load); rest = () => {}; }; ScrollTrigger.refresh(); document.documentElement.classList.add('rolling'); enter();
}
start();
