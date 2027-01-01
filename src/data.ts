import cat from './catalogue.json';

/** Everything factual lives here or in catalogue.json (pulled from Apple's public catalogue). */
export interface Track { n: number; title: string; with_: string; ms: number; id: number; preview: string; url: string }
export interface Release { date: string; title: string; by: string; feat: string; songs: number; url: string; cover: string; lead: Track }

export const album: Track[] = cat.album;
export const party: Track[] = cat.party;
export const releases: Release[] = cat.releases;

export const videos = [
  { id: 'cSlAcbexDlI', title: 'Obokhian', note: 'Directed by Cruel Santino, with a real masquerade' },
  { id: '2g5PMtCUg10', title: 'Iyeme', note: 'Official video' },
  { id: 'CVZ8UCRKCMQ', title: 'Mapami', note: 'Official video' },
  { id: 'u4DkEmv-vzo', title: 'Jo Kin Jo', note: 'Visualizer, with Lil Kesh' },
  { id: '3El0FQTkhUY', title: '16 Missed Calls', note: 'Visualizer' },
  { id: 'vg5HRYhbcuo', title: 'Mapami, again', note: 'Visualizer' },
];

/** Three candles, three songs: how his sound got here. Titles match releases in the catalogue. */
export const sessions = [
  { release: 'Dawn', line: 'Where it starts. Punk and hip-hop over the sounds he grew up on in Benin.' },
  { release: 'KARNAGE', line: 'Louder and faster, off his first project. Made for the mosh pit.' },
  { release: 'EGER', line: 'Sung mostly in Bini. He has a name for it now: incantation music.' },
];

/** Notes that sit beside a release. Keyed by title. */
export const notes: Record<string, string> = {
  'Dawn (Interlude)': 'Two songs a day on his phone, alone in his room. Then this came out.',
  'Dawn': 'His first proper single. He had only seen the inside of a studio a few months before.',
  'KARNAGE': 'The hard drive with these songs on it was lost and never found. He started recording again the same night.',
  'Oh Benita': 'Freestyled at school in about five minutes, after the rumours that followed KARNAGE.',
  'EGER': 'Two songs. One of them is Obokhian.',
  'EGERTTON': 'Ten songs. One for every finger.',
  'Eger Party': 'Six songs for December in Lagos.',
};

/** Nail positions measured on the 3276 x 4096 photograph, left thumb to right thumb. */
export const nails: [x: number, y: number, rx: number, ry: number, deg: number][] = [
  [300, 2202, 50, 20, 20], [698, 1622, 33, 53, 2], [1092, 1560, 43, 56, 14], [1248, 1672, 39, 49, 12], [1452, 1938, 33, 40, 26],
  [1832, 2082, 31, 47, -6], [2084, 1896, 36, 54, -3], [2210, 1810, 39, 58, -2], [2526, 1922, 36, 55, 3], [2876, 2544, 60, 20, -10],
];

/** Floor colour behind each release, taken from its cover. Same order as the catalogue. */
export const floors = ['#c42a17', '#e0481c', '#a50f12', '#77777c', '#c4131a', '#6a25c4', '#e6e2dd', '#9a9a9a', '#8fa6f2', '#ff3a4a', '#27a37c', '#b27c4c', '#d8d4cf', '#eda613', '#d8231f', '#b02bb0', '#9ccbf2', '#2f8f57', '#c6ccd6'];
