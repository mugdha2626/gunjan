import { crown, GOLD, INK, ink, many, PINK } from '../parts.js';
/** Shadow-puppet people, animals and homes shared by the stories. Each stands on its own 0,0 and faces right. */
const PALE = '#fff6df', BARK = '#6d4326';
/** Someone standing. `arm` is the front arm; `more` is anything worn or held. */
export const standing = (cloth, { arm = 'M10-86Q26-74 34-84', more = '' } = {}) => `<path d="M-19 0Q-20-34-17-56H17Q22-30 20 0H7L1-30L-6 0Z" fill="${cloth}"/><path d="M-17-50Q-21-92 0-97Q21-92 17-50Z" fill="${INK}"/><path d="M-15-88Q4-74 15-54" fill="none" stroke="${cloth}" stroke-width="8" stroke-linecap="round"/><circle cy="-114" r="17" fill="${INK}"/><circle cx="8" cy="-117" r="2.8" fill="${PALE}"/>${ink(arm, 8)}${more}`;
/** Someone seated cross-legged, thinking. */
export const seated = (cloth, more = '') => `<path d="M-48 0Q-46-26 0-32Q46-26 48 0Z" fill="${cloth}"/><path d="M-21-24Q-27-74 0-80Q27-74 21-24Z" fill="${INK}"/><path d="M-20-70Q4-54 21-30" fill="none" stroke="${cloth}" stroke-width="9" stroke-linecap="round"/>${ink('M-19-64Q-40-44-34-20M19-64Q40-44 34-20', 8)}<circle cy="-99" r="19" fill="${INK}"/><path d="M-9-101q4 4 8 0M5-101q4 4 8 0" fill="none" stroke="${PALE}" stroke-width="2.6" stroke-linecap="round"/>${more}`;
const topknot = (y) => `<circle cx="-3" cy="${y}" r="9" fill="${INK}"/><path d="M-11 ${y + 7}h16" stroke="${GOLD}" stroke-width="4"/>`;
const beard = (y, fill) => `<path d="M2 ${y - 4}Q20 ${y - 2} 17 ${y + 8}Q14 ${y + 34} 5 ${y + 42}Q-8 ${y + 24}-4 ${y + 6}Z" fill="${fill}"/>`;
export const king = standing(PINK, { more: `<path d="M-14-92Q-40-50-36-4L-18-10Z" fill="${GOLD}"/>` });
export const kingCrown = crown(0, 0, 1);
export const sageSeated = seated('#f28a1c', beard(-94, PALE) + topknot(-122));
export const youngSage = seated('#f28a1c', beard(-94, '#8a5aa8') + topknot(-122));
export const teacher = standing('#f28a1c', { arm: 'M10-86Q30-80 40-94', more: beard(-110, PALE) + topknot(-136) });
export const child = (cloth) => `<g transform="scale(.72)">${standing(cloth, { more: topknot(-136) })}</g>`;
/** Nandini: white all over, like the swan or the moon in the Mahabharata. */
export const cow = `<g class="chew"><path d="M-70-24Q-84-52-74-78" fill="none" stroke="${PALE}" stroke-width="6" stroke-linecap="round"/><path stroke="${INK}" stroke-width="3" d="M-62-90Q0-106 46-92Q62-84 56-46L52 0H36L32-34H-34L-38 0H-54L-60-42Q-72-70-62-90Z" fill="${PALE}"/><path stroke="${INK}" stroke-width="3" d="M44-92Q48-122 72-120Q96-116 104-92Q100-80 84-84Q66-72 50-72Z" fill="${PALE}"/><path d="M60-118Q54-140 70-146Q66-132 74-120ZM52-110Q36-116 34-104Q44-98 56-102Z" fill="${INK}"/><circle cx="78" cy="-102" r="4" fill="${INK}"/><path d="M42-90Q48-58 64-74" fill="none" stroke="${PINK}" stroke-width="8" stroke-linecap="round"/><circle cx="54" cy="-62" r="7" fill="${GOLD}"/></g>`;
export const army = many(7, (i) => `<g transform="translate(${-108 + i * 36} ${(i % 2) * -10}) scale(.6)">${ink('M30 0V-190', 5)}<path d="M30-188L62-174L30-160Z" fill="${i % 2 ? PINK : GOLD}"/>${standing(i % 2 ? '#1f8f86' : '#6b4a9c')}</g>`);
export const palace = `<path d="M-190 0V-96H-150V-130Q-150-160-124-172Q-98-160-98-130V-110H-54V-160Q-54-206 0-228Q54-206 54-160V-110H98V-130Q98-160 124-172Q150-160 150-130V-96H190V0Z" fill="#6b4a9c"/><path d="M-26 0V-56Q-26-84 0-96Q26-84 26-56V0ZM-134 0V-46Q-134-66-120-72Q-106-66-106-46V0ZM106 0V-46Q106-66 120-72Q134-66 134-46V0Z" fill="${GOLD}"/>${ink('M0-228V-262M-124-172V-196M124-172V-196', 4)}<path d="M0-262L34-250L0-238Z" fill="${PINK}"/>`;
export const hut = `<path d="M-74 0V-70H74V0Z" fill="#a8683a"/><path d="M-104-62Q-40-88 0-142Q40-88 104-62Q0-40-104-62Z" fill="${BARK}"/><path d="M-20 0V-40Q-20-56 0-60Q20-56 20-40V0Z" fill="${INK}"/>${ink('M-62-74L-10-124M62-74L10-124M0-68V-128', 3)}`;
export const tree = `<path d="M-14 0Q-6-70-22-120H22Q8-70 18 0Z" fill="${BARK}"/><circle cx="-54" cy="-140" r="46" fill="#1f7a5c"/><circle cx="54" cy="-144" r="48" fill="#1f7a5c"/><circle cy="-176" r="58" fill="#2f9a6a"/>`;
export const food = `${[[-96, 0], [-32, 8], [34, 0], [98, 8]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${[[-14, -20], [14, -20], [0, -20], [-7, -33], [7, -33], [0, -45]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="10" fill="${i % 2 ? PALE : GOLD}"/>`).join('')}<path d="M-32-18H32Q26 4 0 4Q-26 4-32-18Z" fill="${i % 2 ? PINK : BARK}"/></g>`).join('')}`;
export const rain = `<g class="pour">${many(48, (i) => `<path d="M${-230 + ((i * 67) % 460)} ${-230 + ((i * 97) % 480)}l-9 28" stroke="#3f7fae" stroke-width="4" stroke-linecap="round"/>`)}</g>`;
export const sun = `<g class="turning">${many(16, (i) => `<path d="M-8-62L0-${i % 2 ? 84 : 98}L8-62Z" fill="${GOLD}" transform="rotate(${i * 22.5})"/>`)}</g><circle r="54" fill="#ff8f3a"/>`;
