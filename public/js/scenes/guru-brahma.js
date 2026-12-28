import { gannuArt } from './gannu.js';
import { bough, FALLING, flower, INK, lamp, many, petals } from './parts.js';
import { defs, taleSpace } from './tale.js';
import tale from './tales/aruni.js';
import { teacher } from './tales/people.js';
/** A forest clearing in the rain. One seed becomes a great tree, the way a child grows with a good teacher. */

const cloud = (x, y, s, way) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="storm" style="--way:${way}" d="M-140 26Q-196-16-128-42Q-110-96-52-74Q-14-120 38-80Q96-100 114-50Q182-34 140 26Q100 58 58 34Q10 66-38 36Q-90 60-140 26Z"/></g>`;
const drops = many(70, (i) => `<path d="M${(i * 227) % 1640} ${(i * 131) % 760}l-13 44"/>`);
const trunks = many(9, (i) => { const x = [40, 190, 330, 1130, 1260, 1370, 1470, 1570, 430][i], w = 20 + (i % 3) * 9; return `<path d="M${x - w} 640Q${x - w * 0.5} 300 ${x - w * 0.7}-10H${x + w * 0.7}Q${x + w * 0.4} 300 ${x + w} 640Z"/>`; });
// The tree: a banyan with hanging roots
const leaves = [[-190, -300, 92], [190, -304, 94], [-120, -388, 104], [122, -392, 106], [0, -440, 116], [0, -320, 120], [-250, -236, 58], [252, -240, 60]];
const banyan = `<path class="bark" d="M-46 0Q-24-90-40-170Q-90-220-170-250L-156-270Q-70-246-22-206Q-16-250-20-300H20Q18-250 24-206Q74-246 158-272L172-250Q92-218 42-170Q26-90 48 0Q24-14 0 0Q-24-14-46 0Z"/>${many(6, (i) => `<path class="root" d="M${[-190, -150, -112, 112, 152, 194][i]}-250Q${[-196, -146, -116, 118, 148, 200][i]}-170 ${[-188, -152, -108, 108, 154, 190][i]}-${[70, 110, 90, 100, 64, 116][i]}"/>`)}${leaves.map(([x, y, r], i) => `<circle class="${i % 2 ? 'crown2' : 'crown1'}" cx="${x}" cy="${y}" r="${r}"/>`).join('')}${many(22, (i) => `<path class="crown3" d="M0 0Q14-15 34-8Q20 10 0 0Z" transform="translate(${-230 + ((i * 89) % 450)} ${-440 + ((i * 53) % 190)}) rotate(${(i * 47) % 160})"/>`)}<g class="figs">${many(11, (i) => `<circle cx="${-210 + i * 42}" cy="${-276 - ((i * 67) % 150)}" r="10" style="--d:${i * 0.08}s"/>`)}</g>`;
const flies = many(34, (i) => `<g transform="translate(${60 + ((i * 317) % 1480)} ${50 + ((i * 173) % 640)})"><g class="fly" style="--d:${(i % 9) * 0.17}s"><circle r="20" fill="url(#glow)"/><circle r="4.5" fill="#fff6c8"/></g></g>`);
const threads = `<path class="thread" d="${many(33, (i) => `M${60 + ((i * 317) % 1480)} ${50 + ((i * 173) % 640)}L905 420`)}"/>`;
const garland = `<g class="garland">${many(19, (i) => { const x = 640 + i * 24, y = 722 + Math.sin((i / 18) * Math.PI) * 26; return `<g transform="translate(${x} ${y.toFixed(0)})"><g class="bead" style="--d:${i * 0.05}s">${petals(8, 14, 6, i % 2 ? '#ffb52e' : '#ff8f3a')}<circle r="6" fill="#ffe39a"/></g></g>`; })}</g>`;
const FLOWERS = [[330, 750, 1.1], [240, 720, 0.8], [410, 776, 0.9], [1190, 740, 1], [1290, 766, 1.2], [1390, 726, 0.9], [1480, 770, 1.1], [130, 770, 1.2]];

const art = `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice"><defs>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#0c2b36"/><stop offset=".62" stop-color="#1f5a58"/></linearGradient>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#58bfae"/><stop offset=".34" stop-color="#c9e59a"/><stop offset=".62" stop-color="#fff0a8"/></linearGradient>${defs}</defs>
<rect width="1600" height="1000" fill="url(#night)"/><rect class="dawn" width="1600" height="1000" fill="url(#dawn)"/>
<path class="hill far" d="M0 420Q200 330 420 408Q640 330 860 412Q1100 330 1320 404Q1480 350 1600 392V1000H0Z"/>
<g class="woods">${trunks}</g>
<path class="hill mid" d="M0 560Q240 500 480 552Q760 500 1040 548Q1320 496 1600 552V1000H0Z"/>
<g transform="translate(905 300)"><g class="godlight"><circle r="420" fill="url(#glow)"/><g class="spin">${many(18, (i) => `<path d="M-16-150L0-${i % 2 ? 330 : 390}L16-150Z" fill="#ffe39a" opacity=".5" transform="rotate(${i * 20})"/>`)}</g></g></g>
${threads}
<path class="ground" d="M0 640Q300 590 620 606Q900 580 1160 600Q1400 590 1600 630V1000H0Z"/>
<g transform="translate(905 660)"><ellipse class="soil" cy="4" rx="86" ry="17"/><g class="sprout"><path d="M0 0Q-4-30 2-56" fill="none" stroke="#7fd06a" stroke-width="8" stroke-linecap="round"/><path d="M1-40Q-40-46-44-74Q-6-76 1-40ZM2-52Q38-60 44-88Q6-90 2-52Z" fill="#a4e07a"/></g><g class="banyan">${banyan}</g>
<g class="fence">${many(7, (i) => `<path d="M${-84 + i * 28} 14V-34l7-9 7 9V14Z"/>`)}<path d="M-92-18H106M-92 2H106" /></g></g>
<g transform="translate(980 704)"><g class="seat"><ellipse cy="2" rx="60" ry="11" fill="${INK}" opacity=".25"/><g transform="scale(-1.2 1.2)">${teacher}</g></g></g>
${lamp([1066, 706, 0.7], 0)}${lamp([866, 712, 0.6], 1)}${lamp([790, 700, 0.5], 2)}
${cloud(420, 110, 1.3, -1)}${cloud(760, 70, 1.5, -1)}${cloud(1130, 100, 1.5, 1)}${cloud(1450, 150, 1.3, 1)}
<g class="showers">${drops}</g>
<g class="flies">${flies}</g>
${taleSpace}
<g class="flowers">${FLOWERS.map(([x, y, s], i) => flower(x, y, s, ['#ffb52e', '#fff6df', '#e8497a'][i % 3], (i % 5) * 0.12)).join('')}</g>
${gannuArt}${garland}
<g class="blessing" transform="translate(820 40) scale(2 1.5)">${FALLING}</g></svg>
<svg class="bough left" viewBox="0 0 330 200">${bough}</svg><svg class="bough right" viewBox="0 0 330 200">${bough}</svg>`;

const badge = `<circle r="100" fill="#c9e59a"/><path d="M-97 24Q0 4 97 24A100 100 0 0 1-97 24Z" fill="#1f7a5c"/><g transform="translate(0 52) scale(.3)">${banyan.replace('class="figs"', 'class="figs" style="--shown:1"')}</g><g transform="translate(34 74) scale(-.42 .42)">${teacher}</g>`;
export default { art, tale, badge };
