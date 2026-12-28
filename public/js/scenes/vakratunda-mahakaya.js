import { gannuArt } from './gannu.js';
import { bough, flower, lamp, many, petals, stars } from './parts.js';
import { defs, taleSpace } from './tale.js';
import tale from './tales/race.js';
/** A cut-paper world for one shloka. Each unit id has one change that shows what the word means. */

// Path of boulders: x, y, size, direction it rolls away
const ROCKS = [[905, 585, 0.55, 1], [842, 622, 0.72, -1], [925, 668, 1, 1], [815, 702, 0.8, -1]];
const LAMPS = [[812, 566, 0.45], [905, 552, 0.4], [782, 600, 0.6], [968, 612, 0.62], [752, 742, 0.95], [1010, 700, 0.9]];
const rock = ([x, y, s, way], i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="rock" style="--way:${way};--d:${i * 0.14}s"><path d="M-62 22Q-70-22-34-46Q2-66 38-44Q70-18 60 22Q0 40-62 22Z" fill="#4a4a94"/><path d="M-34-46Q2-66 38-44Q20-28-8-30Q-28-32-34-46Z" fill="#6d6cb8"/><path d="M-20-6l14 12-8 14M26-14l-6 14" fill="none" stroke="#34347a" stroke-width="5" stroke-linecap="round"/></g></g>`;
const toy = (x, y, d, art, tail = 210) => `<g transform="translate(${x} ${y})"><g class="toy" style="--d:${d}s"><path d="M0 34q26 ${tail / 3} -6 ${tail / 1.8}t10 ${tail / 2}" fill="none" stroke="#fff6df" stroke-width="2.5" opacity=".75"/>${art}</g></g>`;
const TOYS = [
  toy(640, 205, 0, '<path d="M0-52L42 0L0 46L-42 0Z" fill="#e8497a"/><path d="M0-52L42 0H-42Z" fill="#ffb52e"/><path d="M0-52V46M-42 0H42" stroke="#fff6df" stroke-width="3"/>'),
  toy(1075, 235, 0.25, '<path d="M0-24Q-28-42-56-28V24Q-28 10 0 28Q28 10 56 24V-28Q28-42 0-24Z" fill="#fff6df"/><path d="M0-24V28M-44-14q18-6 32 2M-44 2q18-6 32 2M44-14q-18-6-32 2M44 2q-18-6-32 2" fill="none" stroke="#1f7a5c" stroke-width="4" stroke-linecap="round"/>'),
  toy(1210, 335, 0.5, '<circle r="36" fill="#e8497a"/><path d="M-36 0Q0 22 36 0M0-36Q-24 0 0 36M0-36Q24 0 0 36" fill="none" stroke="#fff6df" stroke-width="4"/>'),
  toy(480, 300, 0.4, '<path d="M-48 2Q-46-34 0-36Q48-34 46 2Q42 22 20 14Q4 8 6 24Q4 38-16 34Q-46 28-48 2Z" fill="#fff6df"/><circle cx="-26" cy="-6" r="8" fill="#e8497a"/><circle cx="-4" cy="-19" r="8" fill="#ffb52e"/><circle cx="21" cy="-12" r="8" fill="#1f9a8a"/><circle cx="-22" cy="15" r="7" fill="#5a55c8"/>'),
];
const FLOWERS = [[402, 742, 1.2], [470, 770, 0.9], [715, 762, 0.8], [1075, 742, 1.1], [1140, 716, 0.8], [1230, 752, 1.3], [1330, 720, 0.9], [330, 716, 0.9], [240, 756, 1.3], [1430, 760, 1.2], [140, 724, 1], [1010, 772, 0.9]];

const art = `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice"><defs>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#15164a"/><stop offset=".62" stop-color="#3b2f86"/></linearGradient>
<linearGradient id="early" x2="0" y2="1"><stop stop-color="#3a2f8f"/><stop offset=".38" stop-color="#c2508f"/><stop offset=".62" stop-color="#ff9a62"/></linearGradient>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#4cb8c4"/><stop offset=".35" stop-color="#a9ddc4"/><stop offset=".6" stop-color="#ffe19a"/></linearGradient>
${defs}</defs>
<rect width="1600" height="1000" fill="url(#night)"/><rect class="early" width="1600" height="1000" fill="url(#early)"/><rect class="dawn" width="1600" height="1000" fill="url(#dawn)"/>
<g class="stars">${stars}</g>
<g transform="translate(900 236)"><g class="sun"><g class="spin">${many(24, (i) => `<path d="M-13-150L0-${i % 2 ? 196 : 226}L13-150Z" fill="${i % 2 ? '#ff8f3a' : '#ffc93c'}" transform="rotate(${i * 15})"/>`)}</g><circle r="146" fill="#ffb52e"/><circle r="112" fill="#ffd35e"/><circle r="74" fill="#fff0b8"/></g></g>
<path class="hill far" d="M0 470Q160 380 330 452Q470 372 620 462Q760 420 900 470Q1090 390 1240 456Q1400 380 1600 462V1000H0Z"/>
<g class="mount"><path class="m1" d="M560 640Q540 470 606 418Q560 330 640 300Q716 282 754 346Q790 244 900 226Q1010 244 1046 346Q1084 282 1160 300Q1240 330 1194 418Q1260 470 1240 640Z"/>
<path class="m2" d="M624 346Q650 322 696 340Q738 372 736 452Q690 470 656 436Q618 398 624 346ZM1176 346Q1150 322 1104 340Q1062 372 1064 452Q1110 470 1144 436Q1182 398 1176 346Z"/>
<path class="m2" d="M824 270Q900 206 976 270Q940 292 900 290Q860 292 824 270Z"/><path d="M848 372q22-16 44 2M908 374q22-18 44-2" class="mline"/>
<path class="river" d="M900 398C872 436 862 474 888 494C914 510 944 488 930 464" /></g>
<path class="hill mid" d="M0 560Q210 470 430 546Q600 596 780 548Q960 506 1150 552Q1370 480 1600 552V1000H0Z"/>
${taleSpace}
<path class="ground" d="M0 640Q300 572 620 588Q800 540 960 544Q1280 580 1600 636V1000H0Z"/>
<path class="road" d="M842 545Q884 538 906 546Q930 584 900 618Q878 652 950 704Q1040 780 1060 1000H640Q690 800 776 716Q836 660 822 620Q812 580 842 545Z"/>
${LAMPS.map(lamp).join('')}${ROCKS.map(rock).join('')}
<g class="flowers">${FLOWERS.map(([x, y, s], i) => flower(x, y, s, ['#e8497a', '#fff6df', '#ff8f3a'][i % 3], (i % 5) * 0.12)).join('')}</g>
<g class="toys">${TOYS.join('')}</g>
${gannuArt}</svg>
<svg class="bough left" viewBox="0 0 330 200">${bough}</svg><svg class="bough right" viewBox="0 0 330 200">${bough}</svg>`;

/** A small picture of this world for the first screen, drawn on a circle of radius 100. */
const badge = `<circle r="100" fill="#ff9a62"/><circle cy="4" r="52" fill="#ffd35e"/>${many(14, (i) => `<path d="M-5-60L0-${i % 2 ? 82 : 94}L5-60Z" fill="#ffc93c" transform="translate(0 4) rotate(${i * 25.7})"/>`)}<path d="M-92 40Q-62 6-38 22Q-32-22 0-22Q32-22 38 22Q62 6 92 40A100 100 0 0 1-92 40Z" fill="#5450ae"/><path d="M-8 6Q8 6 10 24Q14 52-6 56Q-26 58-24 40" fill="none" stroke="#a7a3ea" stroke-width="15" stroke-linecap="round"/><circle cx="-1" cy="-2" r="25" fill="#a7a3ea"/><path d="M-22-12Q-54-22-50 12Q-42 32-22 14ZM20-12Q52-22 48 12Q40 32 20 14Z" fill="#8d88d6"/><circle cx="-9" cy="-3" r="3.5" fill="#1b1b58"/><circle cx="8" cy="-3" r="3.5" fill="#1b1b58"/><path d="M-17-24L-13-42L-6-32L0-50L6-32L13-42L17-24Z" fill="#ffb52e"/>`;
export default { art, tale, badge, trunkUp: 'vakratunda' };
