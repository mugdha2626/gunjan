import { FALLING, GOLD, GROUND, HALO, INK, many, PINK, TEAL } from '../parts.js';
import { child, hut, seated, teacher, tree } from './people.js';
/** Aruni, who kept his teacher's field from washing away. */
const boy = child(GOLD);
const puppets = {
  halo: HALO, tree, hut, teacher, boy,
  friends: many(3, (i) => `<g transform="translate(${-52 + i * 50} ${i === 1 ? 8 : 0})">${child([PINK, TEAL, '#6b4a9c'][i])}</g>`),
  // The field: water held behind a mud wall, with a gap in the middle.
  field: `<path d="M-240-34H240V60H-240Z" fill="#3f8fae"/><path d="M-240-14q30-12 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0" fill="none" stroke="#8fd0e0" stroke-width="5"/><path d="M-240 50H240V200H-240Z" fill="#7fa04f"/><path d="M-240-8Q-140-22-62-8L-50 62H-240ZM240-8Q140-22 62-8L50 62H240Z" fill="#8a5a34"/><path d="M-220 6h30M-160 22h34M-110 4h26M100 8h34M150 26h30M200 6h24" stroke="#6d4326" stroke-width="6" stroke-linecap="round"/>${many(7, (i) => `<path d="M${-210 + i * 70} 116q-4-24-14-30M${-210 + i * 70} 116q4-26 14-32M${-210 + i * 70} 116v-36" stroke="#3f7a3a" stroke-width="5" fill="none" stroke-linecap="round"/>`)}`,
  gush: `<path d="M-60-10H60Q58 60 96 170H-96Q-58 60-60-10Z" fill="#3f8fae"/><g class="rush"><path d="M-36-60Q-34 40-60 200M0-60V200M36-60Q34 40 60 200" fill="none" stroke="#c4ecf2" stroke-width="8" stroke-dasharray="26 34" stroke-linecap="round"/></g>`,
  mudpile: `<path d="M-52 34Q-46-4-16-2Q6-22 26-2Q52 2 52 34Z" fill="#6d4326"/><circle cx="-30" cy="58" r="10" fill="#6d4326"/><circle cx="24" cy="70" r="13" fill="#6d4326"/>`,
  lying: `<g transform="translate(-66 30) rotate(90) scale(1.12)">${boy}</g>`,
  grown: seated('#f28a1c', `<circle cx="-3" cy="-122" r="9" fill="${INK}"/><path d="M-26-30H26V-14H-26Z" fill="#fff6df" stroke="${INK}" stroke-width="3"/><path d="M0-30V-14" stroke="${INK}" stroke-width="3"/>`),
  pupils: many(4, (i) => `<g transform="translate(${[-128, -76, 76, 128][i]} ${i % 3 ? 6 : 0}) scale(.52)">${seated([PINK, TEAL, GOLD, '#6b4a9c'][i])}</g>`),
  petals: FALLING,
};
const order = ['halo', 'tree', 'hut', 'field', 'gush', 'mudpile', 'lying', 'teacher', 'friends', 'boy', 'grown', 'pupils', 'petals'];
const G = GROUND;
const pictures = {
  moon: {},
  ashram: { tree: [-108, G - 10, 1.15], hut: [100, G - 10, 1], teacher: [-20, G + 10, 0.95], friends: [84, G + 18, 0.9] },
  boy: { tree: [-120, G - 10, 1.15], hut: [128, G - 14, 0.8], boy: [0, G + 14, 1.7] },
  field: { field: [0, 40, 1], mudpile: [0, 40, 1], teacher: [-122, 52, 0.95] },
  broken: { field: [0, 40, 1], gush: [0, 40, 1] },
  send: { hut: [-120, G - 10, 0.95], teacher: [-44, G + 14, 1.15], boy: [70, G + 14, 1.15] },
  mud: { field: [0, 40, 1], gush: [0, 40, 1], mudpile: [0, 40, 1], boy: [-104, 50, 1.1] },
  again: { field: [0, 40, 1], gush: [0, 40, 1], mudpile: [0, 62, 0.8], boy: [104, 50, 1.1] },
  lie: { field: [0, 40, 1], lying: [0, 40, 1] },
  missing: { hut: [110, G - 10, 1], teacher: [-60, G + 10, 1.25], friends: [96, G + 18, 0.85] },
  search: { tree: [-140, G - 10, 1], teacher: [-10, G + 10, 1.3], friends: [-108, G + 18, 0.8] },
  found: { field: [0, 40, 1], lying: [0, 40, 1], teacher: [-122, 52, 0.95] },
  bless: { halo: [0, 10, 1.2], teacher: [-34, G + 10, 1.3], boy: [44, G + 10, 1.3], petals: [0, -230, 1] },
  teacher: { halo: [0, -20, 1.1], tree: [0, G - 30, 1.5], grown: [0, G - 14, 1.05], pupils: [0, G + 34, 1] },
};
export default { puppets, order, pictures };
