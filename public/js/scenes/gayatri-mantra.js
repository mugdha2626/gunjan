import { gannuArt } from './gannu.js';
import { lamp, many, petals, stars } from './parts.js';
import { defs, taleSpace } from './tale.js';
import tale from './tales/vishvamitra.js';
/** A river before sunrise. Each unit id brings the morning a little closer. */

// Rings of sound on the water, spreading from the middle of the river
const rings = many(4, (i) => `<ellipse class="ring-om" rx="430" ry="104" style="--d:${i * 1.1}s"/>`);
const ripples = many(26, (i) => { const y = 520 + (i * 53) % 330, w = 34 + (i % 5) * 22; return `<path class="ripple" style="--d:${-(i % 7) * 0.6}s" d="M${(i * 397) % 1560} ${y}q${w / 2}-9 ${w} 0"/>`; });
const house = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0V-40H34V0Z" class="wall"/><path d="M-44-38L0-74L44-38Z" class="roof"/><path d="M-9 0V-24H9V0Z" class="window"/></g>`;
const temple = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0V-48H-34Q-30-124 0-158Q30-124 34-48H46V0Z" class="wall"/><path d="M-13 0V-28Q0-46 13-28V0Z" class="window"/><path d="M0-158V-194" stroke="#ffb52e" stroke-width="4"/><path d="M0-194L30-182L0-172Z" fill="#e8497a"/></g>`;
const cloud = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="wisp" style="--d:${i * 0.18}s" d="M-110 20Q-134-14-92-26Q-78-60-38-46Q-8-76 30-46Q72-58 82-24Q124-16 106 20Z"/></g>`;
const skyFlower = `<g class="heaven">${many(12, (i) => { const a = (i * 30 * Math.PI) / 180, x = 905 + Math.cos(a) * 330, y = 250 + Math.sin(a) * 190; return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${petals(6, 17, 6, i % 2 ? '#ffe39a' : '#ffb7cf')}<circle r="6" fill="#fff"/></g>`; })}</g>`;
const lotus = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="12" rx="62" ry="13" class="pad"/><path d="M-15 8Q-20-30 0-42Q20-30 15 8Z" fill="#e8497a"/><g class="lotus" style="--d:${d}s">${[-74, 74, -50, 50, -26, 26, 0].map((r, i) => `<path d="M0 10Q-19-20 0-54Q19-20 0 10Z" fill="${['#e8497a', '#e8497a', '#f27a9f', '#f27a9f', '#ffa9c4', '#ffa9c4', '#ffd6e3'][i]}" transform="rotate(${r} 0 8)"/>`).join('')}</g></g>`;
const LOTUSES = [[860, 770, 0.9], [1010, 700, 0.72], [1180, 760, 1.05], [1340, 690, 0.8], [1480, 780, 1.1], [820, 640, 0.5], [1130, 610, 0.42], [1430, 600, 0.42]];
// Paper birds are thoughts: they wake by the bank, then fly towards the light
const bird = (x, y, s, fill, i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="bird" style="--d:${i * 0.16}s;--x:${130 + i * 45}px;--y:${-230 - (i % 3) * 70}px"><g class="soar"><path d="M-44 0L6-10L52-4L14 12Z" fill="${fill}"/><path class="wing" d="M-12-4L-34-54L22-8Z" fill="#fff6df"/><path d="M52-4l14 3-12 5z" fill="#ff8f3a"/><circle cx="42" cy="-4" r="2.6" fill="#1b1b58"/></g></g></g>`;
const BIRDS = [[880, 600, 1.15, '#ffc93c'], [990, 540, 1, '#e8497a'], [850, 500, 0.9, '#5a55c8'], [1100, 610, 1.1, '#ff8f3a'], [1130, 500, 0.85, '#1f9a8a']];
const boat = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="boat" style="--d:${i * 0.3}s"><circle cy="-30" r="56" fill="url(#glow)"/><path d="M0-52Q14-34 0-20Q-14-34 0-52Z" fill="#fff3c4"/><path d="M-52-14Q0 2 52-14Q38 18 0 20Q-38 18-52-14Z" fill="#1f7a5c"/><path d="M-20-10Q0-22 20-10Q0-2-20-10Z" fill="#ffb52e"/></g></g>`;

const art = `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice"><defs>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#0d1c46"/><stop offset=".55" stop-color="#34548c"/></linearGradient>
<linearGradient id="early" x2="0" y2="1"><stop stop-color="#3c4a96"/><stop offset=".28" stop-color="#d9708f"/><stop offset=".5" stop-color="#ffb07a"/></linearGradient>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#6cc5dc"/><stop offset=".3" stop-color="#ffd9b0"/><stop offset=".5" stop-color="#ffe9a8"/></linearGradient>
<linearGradient id="water" x2="0" y2="1"><stop stop-color="#2f5e94"/><stop offset="1" stop-color="#12305f"/></linearGradient>
<linearGradient id="warm" x2="0" y2="1"><stop stop-color="#ffc890"/><stop offset=".3" stop-color="#6fb9c4"/><stop offset="1" stop-color="#1f7f96"/></linearGradient>${defs}</defs>
<rect width="1600" height="1000" fill="url(#night)"/><rect class="early" width="1600" height="1000" fill="url(#early)"/><rect class="dawn" width="1600" height="1000" fill="url(#dawn)"/>
<g class="stars">${stars}</g>${skyFlower}
<g transform="translate(905 330)"><g class="sun"><circle class="aura" r="330" fill="url(#glow)"/><g class="beams"><g class="spin">${many(20, (i) => `<path d="M-15-132L0-${i % 2 ? 210 : 268}L15-132Z" fill="${i % 2 ? '#ff9a4a' : '#ffd35e'}" transform="rotate(${i * 18})"/>`)}</g></g><circle r="122" fill="#ff8f3a"/><circle r="98" fill="#ffb52e"/><circle r="66" fill="#ffe08a"/></g></g>
${cloud(610, 190, 1.05, 0)}${cloud(1240, 160, 1.2, 1)}${cloud(1450, 270, 0.8, 2)}${cloud(330, 250, 0.9, 3)}
<path class="hill far" d="M0 470Q180 400 380 462Q560 410 760 476Q980 440 1160 470Q1360 396 1600 458V560H0Z"/>
<g class="village">${house(700, 500, 0.6)}${house(1120, 502, 0.7)}${temple(1240, 504, 0.74)}${house(1340, 502, 0.62)}${house(1420, 504, 0.76)}${house(180, 502, 0.7)}${temple(330, 502, 0.62)}</g>
<path class="hill mid" d="M0 500Q400 484 800 500T1600 498V540H0Z"/>
<rect y="512" width="1600" height="488" fill="url(#water)"/><rect class="warm" y="512" width="1600" height="488" fill="url(#warm)"/>
<g class="glitter">${many(9, (i) => `<ellipse cx="${905 + (i % 2 ? 10 : -10)}" cy="${530 + i * 33}" rx="${120 - i * 5}" ry="7" style="--d:${i * 0.12}s"/>`)}</g>
<g class="ripples">${ripples}</g><g transform="translate(1000 690)">${rings}</g>
${LOTUSES.map(([x, y, s], i) => lotus(x, y, s, i * 0.12)).join('')}
${boat(980, 630, 0.6, 0)}${boat(1090, 740, 0.95, 1)}${boat(1290, 650, 0.7, 2)}
${taleSpace}
<path class="bank" d="M0 650Q240 616 470 650H700Q770 652 776 690H812Q828 694 828 726H862Q884 734 884 770Q930 860 1100 1000H0Z"/><path class="stair" d="M0 676Q240 650 470 676H770M120 706H822M80 746H872"/>
${lamp([366, 690, 0.8], 0)}${lamp([800, 712, 0.55], 1)}
${gannuArt}
<g transform="translate(576 510)"><g class="inner"><circle r="92" fill="url(#glow)"/>${many(12, (i) => `<path d="M-4-26L0-46L4-26Z" fill="#ffc93c" transform="rotate(${i * 30})"/>`)}<circle r="23" fill="#fff0b8"/></g></g>
${BIRDS.map(([x, y, s, f], i) => bird(x, y, s, f, i)).join('')}</svg>`;

const badge = `<circle r="100" fill="#ffb07a"/><circle cy="8" r="40" fill="#fff0b8"/>${many(18, (i) => `<path d="M-5-46L0-${i % 2 ? 64 : 78}L5-46Z" fill="#fff0b8" transform="translate(0 8) rotate(${i * 20})"/>`)}<path d="M-99 14H99A100 100 0 0 1-99 14Z" fill="#2f7f9c"/><path d="M-26 28H26M-40 42H18M-12 56H34" stroke="#ffe9a8" stroke-width="6" stroke-linecap="round"/><g transform="translate(0 84) scale(.9)">${[-70, 70, -36, 36, 0].map((r, i) => `<path d="M0 10Q-19-20 0-54Q19-20 0 10Z" fill="${['#e8497a', '#e8497a', '#f27a9f', '#f27a9f', '#ffd6e3'][i]}" transform="rotate(${r} 0 8)"/>`).join('')}</g>`;
export default { art, tale, badge, trunkUp: 'prachodayat' };
