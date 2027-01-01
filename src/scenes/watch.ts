import { sfx } from '../lib/sfx';
import { videos } from '../data';
import { burst } from '../lib/bats';
import { player } from '../lib/player';
import { $, calm, clamp, el, gsap, hang, phone, scene, visible } from '../lib/util';

/** R. He points, and whatever he points at opens. */
export function watch() {
  const [photo] = hang('point', v => phone() ? { w: v.h * .41, u: .5, v: .06, x: .46, y: .08 } : v.h > v.w ? { w: v.w * .82, u: 0, v: .37, x: -.22, y: .57 } : { w: Math.min(v.w * .56, v.h * .9), u: 0, v: 1, x: -.03, y: 1.17 });
  const reel = $('#reel'), cine = $<HTMLDialogElement>('#cinema'), screen = $('.screen', cine); let cur = -1, kick = 0, a = 0, on = false;
  const rows = videos.map((v, i) => {
    const b = el('button', { type: 'button' }, el('span', { className: 'still' }, el('img', { src: `./img/yt-${v.id}.webp`, alt: '', loading: 'lazy' })), v.title, el('small', { textContent: v.note }));
    b.onpointerenter = e => { if (e.pointerType === 'mouse') aim(i); }; b.onfocus = () => aim(i); b.onclick = () => { aim(i); show(i); }; reel.append(el('li', {}, b)); return b;
  });
  function aim(i: number) { if (i === cur) return; cur = i; kick = -3.2; if (on) { sfx.play('point'); const r = photo.getBoundingClientRect(); burst(3, r.left + r.width * .9, r.top + r.height * .38, .9); } rows.forEach((r, j) => r.classList.toggle('cur', j === i)); }
  function show(i: number) {
    const v = videos[i]; player.pause(); $('#cinema-title').textContent = v.title; $<HTMLAnchorElement>('#cinema-link').href = 'https://www.youtube.com/watch?v=' + v.id;
    screen.style.backgroundImage = `url(./img/yt-${v.id}.webp)`;
    screen.replaceChildren(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1`, title: v.title, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowFullscreen: true }));
    cine.showModal(); if (!calm) gsap.from(cine, { clipPath: 'inset(48% 0 48% 0)', duration: .7, ease: 'expo.out', clearProps: 'clipPath' });
  }
  $('#cinema-close').onclick = () => cine.close(); cine.onclick = e => { if (e.target === cine) cine.close(); }; cine.onclose = () => screen.replaceChildren();
  aim(0); visible(reel, v => (on = v));
  let step = -1; scene('watch', p => { const i = clamp(Math.floor(p * videos.length), 0, videos.length - 1); if (i !== step) { step = i; aim(i); } });
  gsap.ticker.add(() => {
    if (!on) return;
    const s = photo.parentElement!.getBoundingClientRect(), r = rows[cur].getBoundingClientRect(), X = photo.offsetLeft + photo.offsetWidth * .62, Y = photo.offsetTop + photo.offsetHeight * .37;
    const ty = r.top - s.top + r.height / 2 - Y, tx = phone() ? photo.offsetWidth * .5 : r.left - s.left - X;
    const want = clamp(Math.atan2(ty, tx) * 57.3 - 1, -13, phone() ? 20 : 13); a += (want - a) * (calm ? 1 : .11); kick *= .88;
    photo.style.transform = `rotate(${(a + kick).toFixed(3)}deg)`;
  });
}
