import { many, petals } from './parts.js';
/** Gannu, the same friend in every world: his drawing, his trunk and his small acting moves. */
const T = Math.PI / 180;
export const gannuArt = `<g transform="translate(452 372)"><g class="gannu">
 <ellipse cx="150" cy="338" rx="170" ry="16" fill="#0d0e36" opacity=".35"/>
 <path class="tail" d="M22 150Q-14 190 4 240" /><path d="M-4 236q8 26 16 0z" fill="#3c3777"/>
 <path class="skin2" d="M52 230h54v98q-27 14-54 0zM182 230h52v98q-26 14-52 0z"/>
 <path class="skin" d="M12 168Q8 66 122 56Q236 50 250 160Q252 232 214 262V326q-28 15-56 0V268Q112 278 78 266V326q-28 15-56 0Q26 240 12 168Z"/>
 <path d="M46 84Q120 38 206 76Q214 142 196 206Q124 226 52 204Q34 140 46 84Z" fill="#e8497a"/><path d="M56 92Q122 52 196 84Q203 142 188 194Q124 210 62 192Q46 140 56 92Z" fill="none" stroke="#ffc93c" stroke-width="7" stroke-dasharray="2 13" stroke-linecap="round"/>
 <g transform="translate(124 138)">${petals(8, 19, 8, '#ffc93c')}<circle r="10" fill="#fff6df"/></g>${many(9, (i) => `<circle cx="${56 + i * 17}" cy="${211 + Math.sin((i / 8) * Math.PI) * 11}" r="6" fill="#ffb52e"/>`)}
 <g class="nails">${[36, 50, 64, 172, 186, 200].map((x) => `<ellipse cx="${x}" cy="327" rx="6" ry="5"/>`).join('')}</g>
 <g class="head"><path class="skin2 jaw" d="M262 172Q300 176 304 200Q288 220 262 206Z"/><path class="trunk skin"/><path class="wrinkles"/>
  <path class="skin" d="M196 116Q192 42 256 36Q322 36 330 106Q332 164 298 184Q252 200 220 178Q198 156 196 116Z"/>
  <path d="M284 172Q312 186 338 172Q322 204 286 194Z" fill="#fff6df"/>
  <path d="M226 48Q262 20 306 54Q312 78 300 96Q286 74 262 76Q240 76 226 48Z" fill="#ffb52e"/><path d="M234 50Q264 32 298 58" fill="none" stroke="#e8497a" stroke-width="7" stroke-dasharray="1 12" stroke-linecap="round"/><path d="M286 96q8 12 0 24q-8-12 0-24z" fill="#e8497a"/>
  <g class="eye"><ellipse cx="300" cy="126" rx="8" ry="10" fill="#1b1b58"/><circle cx="303" cy="122" r="3" fill="#fff"/></g><path class="lid" d="M291 125q9 8 18 0" fill="none" stroke="#1b1b58" stroke-width="5" stroke-linecap="round"/><path d="M288 110q12-9 23 1" fill="none" stroke="#4d4794" stroke-width="4" stroke-linecap="round"/>
  <g class="ear"><path class="skin2" d="M232 84Q168 52 140 100Q122 152 158 196Q190 222 214 190Q244 150 240 104Z"/><path d="M224 100Q176 78 156 112Q144 150 168 180Q190 196 206 174Q228 142 224 100Z" fill="#e58fb4"/></g>
 </g></g></g>`;

// Trunk: a line of bending angles, drawn as a tapering ribbon. 0 = hanging, 1 = curled up like "vakratunda".
const JOINTS = 18;
const hang = (i) => (i < 11 ? 72 + i * 3 : 102 - (i - 10) * 17), curl = (i) => 52 - i * 7 - (i > 7 ? (i - 7) * 15 : 0);
function trunk(t, sway) {
  let x = 316, y = 142; const L = [], R = [], lines = [];
  for (let i = 0; i <= JOINTS; i++) {
    const a = (hang(i) + (curl(i) - hang(i)) * t + sway * i) * T, w = 27 - i * 0.98;
    L.push([x + Math.sin(a) * w, y - Math.cos(a) * w]); R.unshift([x - Math.sin(a) * w, y + Math.cos(a) * w]);
    if (i > 2 && i < 15 && i % 2) lines.push(`M${(x + Math.sin(a) * w * 0.9).toFixed(1)} ${(y - Math.cos(a) * w * 0.9).toFixed(1)}L${(x + Math.sin(a) * w * 0.25).toFixed(1)} ${(y - Math.cos(a) * w * 0.25).toFixed(1)}`);
    x += Math.cos(a) * 11.5; y += Math.sin(a) * 11.5;
  }
  const pts = (p) => p.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L');
  return [`M${pts(L)}Q${x.toFixed(1)} ${y.toFixed(1)} ${R[0].map((n) => n.toFixed(1)).join(' ')}L${pts(R)}Z`, lines.join('')];
}

const MOVES = {
  nod: ['head', [{ rotate: '0deg' }, { rotate: '7deg' }, { rotate: '-2deg' }, { rotate: '5deg' }, { rotate: '0deg' }], 1100],
  tilt: ['head', [{ rotate: '0deg' }, { rotate: '-9deg', offset: 0.25 }, { rotate: '-9deg', offset: 0.75 }, { rotate: '0deg' }], 2000],
  lean: ['body', [{ transform: 'none' }, { transform: 'translate(10px, 6px) rotate(3deg) scale(1.05)', offset: 0.3 }, { transform: 'translate(10px, 6px) rotate(3deg) scale(1.05)', offset: 0.75 }, { transform: 'none' }], 2600],
  hop: ['body', [{ transform: 'none' }, { transform: 'scale(1.05, .93)' }, { transform: 'translateY(-34px) scale(.97, 1.04)' }, { transform: 'scale(1.05, .94)' }, { transform: 'none' }], 850],
  trumpet: ['head', [{ rotate: '0deg' }, { rotate: '-11deg', offset: 0.3 }, { rotate: '-9deg', offset: 0.75 }, { rotate: '0deg' }], 1500],
};

/** Brings the Gannu inside `root` to life. `trunk(now, voice)` runs every frame. */
export function createGannu(root) {
  const nose = root.querySelector('.trunk'), wrinkles = root.querySelector('.wrinkles'), body = root.querySelector('.gannu'), head = root.querySelector('.head');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 0, goal = 0, lift = 0, lower;
  return {
    trunkUp() { goal = 1; },
    tick(now, voice) {
      t += (Math.max(goal, lift) - t) * (lift ? 0.09 : 0.045);
      const [d, w] = trunk(t, calm.matches ? 0 : Math.sin(now / 1100) * 0.35 + voice * 0.7); nose.setAttribute('d', d); wrinkles.setAttribute('d', w);
    },
    act(move) {
      if (calm.matches || !MOVES[move]) return;
      const [who, frames, duration] = MOVES[move]; (who === 'head' ? head : body).animate(frames, { duration, easing: 'ease-in-out' });
      if (move === 'trumpet') { lift = 0.8; clearTimeout(lower); lower = setTimeout(() => { lift = 0; }, 1300); }
    },
  };
}
