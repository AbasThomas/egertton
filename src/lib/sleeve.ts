import { album, floors, releases, type Release, type Track } from '../data';
import { el } from './util';

/** The cover a song came out with: its own single if it had one, otherwise the record it sits on. */
export function home(t: Track): { r: Release; floor: string } {
  const name = t.title.toLowerCase(), own = releases.findIndex(r => r.songs <= 2 && r.lead.title.toLowerCase() === name);
  const i = own >= 0 ? own : releases.findIndex(r => r.title === (album.some(a => a.id === t.id) ? 'EGERTTON' : 'Eger Party'));
  return { r: releases[i], floor: floors[i] };
}
/** A square sleeve. Artwork comes from Apple; if it cannot load, the sleeve is still printed, in its own colour. */
export function sleeve(title: string, src: string, floor: string, px = 600) {
  const s = el('span', { className: 'slv' }, el('b', { textContent: title }));
  s.style.setProperty('--f', floor);
  const i = el('img', { alt: '', decoding: 'async', draggable: false }); i.onerror = () => i.remove(); i.src = src.replace('600x600', `${px}x${px}`); s.append(i); return s;
}
export const songSleeve = (t: Track, px?: number) => { const h = home(t); return sleeve(t.title, h.r.cover, h.floor, px); };
