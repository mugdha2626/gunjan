import { createTale, taleArt, taleDefs } from './tale.js';
/** A cut-paper world for one shloka. Each unit id has one change that shows what the word means. */
const T = Math.PI / 180, many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(108); // same world every time
const petals = (n, r, w, fill) => many(n, (i) => `<ellipse rx="${w}" ry="${r}" cy="${-r}" fill="${fill}" transform="rotate(${(360 / n) * i})"/>`);
const flower = (x, y, s, fill, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="bloom" style="--d:${d}s"><path d="M0 0q-4 26 2 46" class="stem"/><g>${petals(8, 15, 7, fill)}<circle r="8" fill="#ffc93c"/></g></g></g>`;

// Path of boulders: x, y, size, direction it rolls away
const ROCKS = [[905, 585, 0.55, 1], [842, 622, 0.72, -1], [925, 668, 1, 1], [815, 702, 0.8, -1]];
const LAMPS = [[812, 566, 0.45], [905, 552, 0.4], [782, 600, 0.6], [968, 612, 0.62], [752, 742, 0.95], [1010, 700, 0.9]];
const rock = ([x, y, s, way], i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="rock" style="--way:${way};--d:${i * 0.14}s"><path d="M-62 22Q-70-22-34-46Q2-66 38-44Q70-18 60 22Q0 40-62 22Z" fill="#4a4a94"/><path d="M-34-46Q2-66 38-44Q20-28-8-30Q-28-32-34-46Z" fill="#6d6cb8"/><path d="M-20-6l14 12-8 14M26-14l-6 14" fill="none" stroke="#34347a" stroke-width="5" stroke-linecap="round"/></g></g>`;
const lamp = ([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="lamp" style="--d:${i * 0.16}s"><circle class="glow" r="70" cy="-26" fill="url(#glow)"/><path class="flame" d="M0-64Q22-34 0-14Q-22-34 0-64Z" fill="#ffb52e"/><path class="flame" d="M0-46Q10-30 0-18Q-10-30 0-46Z" fill="#fff3c4"/><path d="M-34-14Q0-2 34-14Q26 16 0 18Q-26 16-34-14Z" fill="#c8437c"/><path d="M-34-14Q0-2 34-14Q0-24-34-14Z" fill="#8c2a63"/></g></g>`;
const toy = (x, y, d, art, tail = 210) => `<g transform="translate(${x} ${y})"><g class="toy" style="--d:${d}s"><path d="M0 34q26 ${tail / 3} -6 ${tail / 1.8}t10 ${tail / 2}" fill="none" stroke="#fff6df" stroke-width="2.5" opacity=".75"/>${art}</g></g>`;
const TOYS = [
  toy(640, 205, 0, '<path d="M0-52L42 0L0 46L-42 0Z" fill="#e8497a"/><path d="M0-52L42 0H-42Z" fill="#ffb52e"/><path d="M0-52V46M-42 0H42" stroke="#fff6df" stroke-width="3"/>'),
  toy(1075, 235, 0.25, '<path d="M0-24Q-28-42-56-28V24Q-28 10 0 28Q28 10 56 24V-28Q28-42 0-24Z" fill="#fff6df"/><path d="M0-24V28M-44-14q18-6 32 2M-44 2q18-6 32 2M44-14q-18-6-32 2M44 2q-18-6-32 2" fill="none" stroke="#1f7a5c" stroke-width="4" stroke-linecap="round"/>'),
  toy(1210, 335, 0.5, '<circle r="36" fill="#e8497a"/><path d="M-36 0Q0 22 36 0M0-36Q-24 0 0 36M0-36Q24 0 0 36" fill="none" stroke="#fff6df" stroke-width="4"/>'),
  toy(480, 300, 0.4, '<path d="M-48 2Q-46-34 0-36Q48-34 46 2Q42 22 20 14Q4 8 6 24Q4 38-16 34Q-46 28-48 2Z" fill="#fff6df"/><circle cx="-26" cy="-6" r="8" fill="#e8497a"/><circle cx="-4" cy="-19" r="8" fill="#ffb52e"/><circle cx="21" cy="-12" r="8" fill="#1f9a8a"/><circle cx="-22" cy="15" r="7" fill="#5a55c8"/>'),
];
const stars = many(46, (i) => { const x = 40 + rnd() * 1520, y = 24 + rnd() * 380, s = 0.5 + rnd() * 0.9; return `<g transform="translate(${x | 0} ${y | 0}) scale(${s.toFixed(2)})"><g class="star" style="--d:${(rnd() * 1.4).toFixed(2)}s"><g class="rays">${many(8, (k) => `<path d="M-3-15L0-27L3-15Z" transform="rotate(${k * 45})"/>`)}</g><circle r="4"/></g></g>`; });
const FLOWERS = [[402, 742, 1.2], [470, 770, 0.9], [715, 762, 0.8], [1075, 742, 1.1], [1140, 716, 0.8], [1230, 752, 1.3], [1330, 720, 0.9], [330, 716, 0.9], [240, 756, 1.3], [1430, 760, 1.2], [140, 724, 1], [1010, 772, 0.9]];
const bough = `<path d="M-20-20H330Q250 6 212 60Q190 24 150 40Q138 96 92 118Q92 70 60 74Q40 150-20 190Z" class="leafdark"/>${many(17, (i) => { const x = 14 + (i % 6) * 48 + (i % 2) * 14, y = 14 + ((i / 6) | 0) * 40 + (i % 3) * 7; return x + y * 1.5 < 300 ? `<path d="M0 0Q14-15 34-8Q20 10 0 0Z" class="leaf" transform="translate(${x} ${y}) rotate(${(i * 47) % 100})"/>` : ''; })}${[[208, 52], [146, 42], [90, 112], [40, 142]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="bud" style="--d:${0.3 + i * 0.12}s"><circle r="17" fill="#ffb52e"/><g class="fluff">${petals(16, 12, 2.4, '#ffe39a')}</g><circle r="9" fill="#f28a1c"/></g></g>`).join('')}`;

const WORLD = `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice"><defs>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#15164a"/><stop offset=".62" stop-color="#3b2f86"/></linearGradient>
<linearGradient id="early" x2="0" y2="1"><stop stop-color="#3a2f8f"/><stop offset=".38" stop-color="#c2508f"/><stop offset=".62" stop-color="#ff9a62"/></linearGradient>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#4cb8c4"/><stop offset=".35" stop-color="#a9ddc4"/><stop offset=".6" stop-color="#ffe19a"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffcf5c" stop-opacity=".85"/><stop offset="1" stop-color="#ffcf5c" stop-opacity="0"/></radialGradient>${taleDefs}</defs>
<rect width="1600" height="1000" fill="url(#night)"/><rect class="early" width="1600" height="1000" fill="url(#early)"/><rect class="dawn" width="1600" height="1000" fill="url(#dawn)"/>
<g class="stars">${stars}</g>
<g transform="translate(900 236)"><g class="sun"><g class="spin">${many(24, (i) => `<path d="M-13-150L0-${i % 2 ? 196 : 226}L13-150Z" fill="${i % 2 ? '#ff8f3a' : '#ffc93c'}" transform="rotate(${i * 15})"/>`)}</g><circle r="146" fill="#ffb52e"/><circle r="112" fill="#ffd35e"/><circle r="74" fill="#fff0b8"/></g></g>
<path class="hill far" d="M0 470Q160 380 330 452Q470 372 620 462Q760 420 900 470Q1090 390 1240 456Q1400 380 1600 462V1000H0Z"/>
<g class="mount"><path class="m1" d="M560 640Q540 470 606 418Q560 330 640 300Q716 282 754 346Q790 244 900 226Q1010 244 1046 346Q1084 282 1160 300Q1240 330 1194 418Q1260 470 1240 640Z"/>
<path class="m2" d="M624 346Q650 322 696 340Q738 372 736 452Q690 470 656 436Q618 398 624 346ZM1176 346Q1150 322 1104 340Q1062 372 1064 452Q1110 470 1144 436Q1182 398 1176 346Z"/>
<path class="m2" d="M824 270Q900 206 976 270Q940 292 900 290Q860 292 824 270Z"/><path d="M848 372q22-16 44 2M908 374q22-18 44-2" class="mline"/>
<path class="river" d="M900 398C872 436 862 474 888 494C914 510 944 488 930 464" /></g>
<path class="hill mid" d="M0 560Q210 470 430 546Q600 596 780 548Q960 506 1150 552Q1370 480 1600 552V1000H0Z"/>
${taleArt}
<path class="ground" d="M0 640Q300 572 620 588Q800 540 960 544Q1280 580 1600 636V1000H0Z"/>
<path class="road" d="M842 545Q884 538 906 546Q930 584 900 618Q878 652 950 704Q1040 780 1060 1000H640Q690 800 776 716Q836 660 822 620Q812 580 842 545Z"/>
${LAMPS.map(lamp).join('')}${ROCKS.map(rock).join('')}
<g class="flowers">${FLOWERS.map(([x, y, s], i) => flower(x, y, s, ['#e8497a', '#fff6df', '#ff8f3a'][i % 3], (i % 5) * 0.12)).join('')}</g>
<g class="toys">${TOYS.join('')}</g>
<g transform="translate(452 372)"><g class="gannu">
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
  <g class="eye"><ellipse cx="300" cy="126" rx="8" ry="10" fill="#1b1b58"/><circle cx="303" cy="122" r="3" fill="#fff"/></g><path d="M288 110q12-9 23 1" fill="none" stroke="#4d4794" stroke-width="4" stroke-linecap="round"/>
  <g class="ear"><path class="skin2" d="M232 84Q168 52 140 100Q122 152 158 196Q190 222 214 190Q244 150 240 104Z"/><path d="M224 100Q176 78 156 112Q144 150 168 180Q190 196 206 174Q228 142 224 100Z" fill="#e58fb4"/></g>
 </g></g></g></svg>
<svg class="bough left" viewBox="0 0 330 200">${bough}</svg><svg class="bough right" viewBox="0 0 330 200">${bough}</svg>`;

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

export function createScene(root) {
  root.innerHTML = WORLD;
  const nose = root.querySelector('.trunk'), wrinkles = root.querySelector('.wrinkles'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tale = createTale(root), gannu = root.querySelector('.gannu'), head = root.querySelector('.head'); let lift = 0, lower;
  let t = 0, goal = 0, voice = 0, ears = 0, targetVoice = 0, targetEars = 0;
  const draw = (now) => {
    tale.tick(now); t += (Math.max(goal, lift) - t) * (lift ? 0.09 : 0.045); voice += (targetVoice - voice) * 0.3; ears += (targetEars - ears) * 0.25;
    const [d, w] = trunk(t, calm.matches ? 0 : Math.sin(now / 1100) * 0.35 + voice * 0.7); nose.setAttribute('d', d); wrinkles.setAttribute('d', w);
    root.style.setProperty('--voice', voice.toFixed(3)); root.style.setProperty('--ears', ears.toFixed(3)); requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  return {
    reveal(id) { root.classList.add(`on-${id}`); if (id === 'vakratunda') goal = 1; },
    reset() { root.className = ''; goal = 0; lift = 0; tale.hide(); },
    show(name) { tale.show(name); }, hide() { tale.hide(); },
    /** Small acting moves, timed to what Gannu says. */
    act(move) {
      if (calm.matches || !MOVES[move]) return;
      const [who, frames, duration] = MOVES[move]; (who === 'head' ? head : gannu).animate(frames, { duration, easing: 'ease-in-out' });
      if (move === 'trumpet') { lift = 0.8; clearTimeout(lower); lower = setTimeout(() => { lift = 0; }, 1300); }
    },
    celebrate() { root.classList.add('party'); },
    speak(v) { targetVoice = v; }, hear(v) { targetEars = v; },
  };
}
