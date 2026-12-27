/** Stories told by shadow puppets inside a glowing moon. A story beat names a picture; the puppets move to it. */
const INK = '#2b1452', GOLD = '#ffb52e', PINK = '#e8497a', TEAL = '#1f8f86';
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const ink = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const crown = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 0L-13-15L-6-9L0-32L6-9L13-15L17 0Z" fill="${GOLD}"/><circle cy="-34" r="4" fill="${PINK}"/></g>`;

// Every puppet stands on its own 0,0 and faces right.
const PUPPETS = {
  mountain: `<path d="M-300 300V120L-150-30L-104 26L0-128L112 34L160-22L300 120V300Z" fill="#6b4a9c"/><path d="M0-128L-42-66L-20-74L-4-54L16-76L42-68ZM-150-30L-176 6L-154 0L-138 8L-128-3ZM160-22L138 4L156 0L172 10L184 6Z" fill="#fff6df"/>`,
  waves: `<g class="swell">${many(3, (r) => `<path d="M-420 ${r * 26}${many(14, () => 'q30-26 60 0')}V${r * 26 + 90}H-420Z" fill="${['#3f9fae', '#2b7f9c', '#24577f'][r]}"/>`)}</g>`,
  globe: `<circle r="62" fill="#3f9fae"/><path d="M-40-46Q-8-62 6-40Q-2-18-24-16Q-50-14-40-46ZM10-8Q40-22 56-2Q50 34 26 42Q2 26 10-8ZM-46 14Q-24 8-18 28Q-22 50-34 50Q-52 36-46 14Z" fill="#7fb069"/><circle r="62" fill="none" stroke="${INK}" stroke-width="5"/><ellipse class="orbit" rx="92" ry="26" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round" transform="rotate(-16)"/>`,
  parents: `<g><g transform="translate(-34 0)">${ink('M-46 0V-150', 5)}${ink('M-60-150Q-60-128-46-128Q-32-128-32-150M-46-128V-160', 5)}<path d="M-42 0Q-40-26 0-28Q40-26 42 0Z" fill="${INK}"/><path d="M-24-20Q-30-78 0-84Q30-78 24-20Z" fill="${INK}"/><circle cy="-104" r="20" fill="${INK}"/><path d="M-12-120Q-14-146 0-150Q14-146 12-120Z" fill="${INK}"/><path d="M8-140a11 11 0 1 0 9-14a9 9 0 0 1-9 14z" fill="#fff6df"/>${ink('M22-66Q38-50 30-30', 9)}<path d="M-20-66Q0-50 20-66" fill="none" stroke="${TEAL}" stroke-width="6"/></g>
   <g transform="translate(40 0)"><path d="M-40 0Q-34-30 0-32Q36-30 40 0Z" fill="${PINK}"/><path d="M-20-22Q-26-68 0-74Q26-68 20-22Z" fill="${INK}"/><path d="M-22-60Q8-44 22-20" fill="none" stroke="${PINK}" stroke-width="9"/><circle cy="-93" r="18" fill="${INK}"/><circle cx="-17" cy="-100" r="10" fill="${INK}"/>${crown(2, -106, 0.9)}<circle cx="13" cy="-82" r="3.5" fill="${GOLD}"/></g></g>`,
  peacock: `<g class="flap"><g transform="translate(-22 -34)">${many(9, (i) => `<g transform="rotate(${-150 + i * 15})"><path d="M0-7L88-13Q104 0 88 13L0 7Z" fill="${i % 2 ? TEAL : '#2b7f9c'}"/><circle cx="86" r="9" fill="${GOLD}"/><circle cx="87" r="4.5" fill="${INK}"/></g>`)}</g></g>
   <path d="M-34-30Q-20-58 16-50Q34-46 38-74Q40-96 56-98Q68-96 66-86L80-80L64-78Q58-24 14-14Q-20-10-34-30Z" fill="${INK}"/>${ink('M54-100l-4-14M58-100v-16M62-99l6-13M0-14v14M14-14v14', 3.5)}<circle cx="59" cy="-88" r="3" fill="${GOLD}"/>
   <path d="M-16-48Q-18-92 2-96Q20-92 18-50Q8-36-16-48Z" fill="${PINK}"/><circle cx="4" cy="-113" r="17" fill="${INK}"/>${crown(4, -126, 0.85)}${ink('M12-84L34-88', 8)}${ink('M34-50L36-156', 4.5)}<path d="M36-184Q50-168 36-150Q22-168 36-184Z" fill="${GOLD}"/>`,
  ganesh: `<g class="step"><path d="M-46-16Q-78-10-84-36" fill="none" stroke="#7a5a86" stroke-width="5" stroke-linecap="round"/><path d="M-48-6Q-50-34 0-34Q44-36 70-12Q66-2 48-2H-40Q-48-2-48-6Z" fill="#7a5a86"/><circle cx="42" cy="-32" r="10" fill="#7a5a86"/><circle cx="55" cy="-17" r="3" fill="#fff6df"/>
   <ellipse cx="0" cy="-38" rx="42" ry="13" fill="${PINK}"/><ellipse cx="-2" cy="-66" rx="32" ry="30" fill="${INK}"/><path d="M-30-66Q0-44 28-72" fill="none" stroke="${GOLD}" stroke-width="5"/><ellipse cx="-20" cy="-112" rx="18" ry="22" fill="${INK}"/><ellipse cx="-20" cy="-111" rx="10" ry="14" fill="#8a5aa8"/><circle cx="6" cy="-112" r="25" fill="${INK}"/>${ink('M24-106Q46-94 38-72Q34-58 48-56', 13)}<path d="M20-98l16 8-15 3z" fill="#fff6df"/>
   <g class="open"><circle cx="14" cy="-117" r="4" fill="#fff6df"/></g><path class="shut" d="M8-116q6 6 12 0" fill="none" stroke="#fff6df" stroke-width="3" stroke-linecap="round"/>${crown(4, -132, 1.05)}${ink('M20-70Q34-58 46-56', 9)}<circle cx="50" cy="-60" r="8" fill="${GOLD}"/></g>`,
  thought: `<circle cx="-52" cy="50" r="6" fill="#fff6df"/><circle cx="-36" cy="32" r="10" fill="#fff6df"/><path d="M-46 0Q-52-36-14-38Q12-60 38-36Q66-32 58-2Q54 22 24 18Q0 34-18 18Q-44 20-46 0Z" fill="#fff6df"/><circle cx="8" cy="-10" r="19" fill="#3f9fae"/><path d="M-4-20q12-8 14 4q-10 10-14-4zM10-6q12-4 14 4q-8 10-14-4z" fill="#7fb069"/>`,
  halo: `<g class="turning">${many(20, (i) => `<path d="M-6-116L0-${i % 2 ? 140 : 160}L6-116Z" fill="${GOLD}" transform="rotate(${i * 18})"/>`)}</g><circle r="108" fill="#fff6df" opacity=".75"/>`,
  petals: many(16, (i) => `<g class="fall" style="--d:${-(i * 0.37).toFixed(2)}s"><path d="M0 0q9-13 20-3q-7 13-20 3z" transform="translate(${-190 + i * 25} 0) rotate(${i * 50})" fill="${i % 3 ? PINK : GOLD}"/></g>`),
};
const ORDER = ['mountain', 'halo', 'globe', 'waves', 'parents', 'peacock', 'ganesh', 'thought', 'petals'];
const GROUND = 118;
// Each picture lists who is there: [x, y, size]. Anyone not listed fades away.
const PICTURES = {
  moon: {},
  mountain: { mountain: [0, 30, 1] },
  brothers: { mountain: [0, 30, 1], peacock: [-84, GROUND, 0.9], ganesh: [88, GROUND, 0.9] },
  parents: { mountain: [0, 0, 1.1], parents: [0, GROUND, 1.15] },
  race: { globe: [0, -40, 1.35], peacock: [-104, GROUND + 14, 0.72], ganesh: [100, GROUND + 14, 0.72] },
  fly: { mountain: [-60, 130, 1], peacock: [30, 40, 1.15] },
  seas: { waves: [0, 96, 1], peacock: [10, 20, 1] },
  mouse: { ganesh: [0, GROUND, 1.45] },
  worry: { ganesh: [-96, GROUND, 0.8], peacock: [130, -40, 0.4] },
  think: { ganesh: [-40, GROUND, 1.25], thought: [94, -66, 1.2] },
  circle: { parents: [0, 84, 0.95], ganesh: [0, GROUND, 0.7] },
  world: { halo: [0, 10, 1.15], parents: [0, 96, 1], ganesh: [-134, GROUND + 14, 0.62] },
  won: { halo: [0, -10, 1.15], ganesh: [0, GROUND, 1.35], petals: [0, -230, 1] },
  first: { halo: [0, -10, 1.15], ganesh: [0, 96, 1.1], petals: [0, -230, 1] },
};
export const taleArt = `<g class="tale" transform="translate(905 262)"><g class="moon"><circle r="300" fill="url(#glow)" opacity=".7"/><circle r="222" fill="#ffb95c"/><circle r="212" fill="url(#lantern)"/><g clip-path="url(#moonclip)">${ORDER.map((n) => `<g class="puppet" data-puppet="${n}">${PUPPETS[n]}</g>`).join('')}</g><circle r="215" fill="none" stroke="#fff0c0" stroke-width="7" stroke-dasharray="1 17" stroke-linecap="round"/></g></g>`;
export const taleDefs = `<radialGradient id="lantern"><stop stop-color="#fff3c9"/><stop offset=".65" stop-color="#ffd98a"/><stop offset="1" stop-color="#f79a4b"/></radialGradient><clipPath id="moonclip"><circle r="212"/></clipPath>`;

export function createTale(root) {
  const tale = root.querySelector('.tale'), clip = tale.querySelector('[clip-path]');
  const puppets = Object.fromEntries(ORDER.map((n) => [n, tale.querySelector(`[data-puppet=${n}]`)]));
  let began = 0;
  const place = (n, [x, y, s]) => { puppets[n].style.transform = `translate(${x}px, ${y}px) scale(${s})`; };
  const settle = () => { if (puppets.ganesh.nextElementSibling !== puppets.thought) clip.insertBefore(puppets.ganesh, puppets.thought); };
  return {
    show(name) {
      const picture = PICTURES[name]; tale.dataset.show = name; tale.classList.toggle('up', Boolean(picture)); settle();
      began = name === 'circle' ? performance.now() : 0;
      for (const n of ORDER) { const at = picture?.[n]; puppets[n].classList.toggle('here', Boolean(at)); if (at) place(n, at); }
    },
    hide() { tale.classList.remove('up'); tale.dataset.show = ''; began = 0; settle(); },
    /** Ganesha walks once around his parents: nearer in front, smaller and hidden behind. */
    tick(now) {
      if (!began) return;
      const a = Math.PI / 2 + Math.min(1, (now - began) / 5200) * Math.PI * 2, near = Math.sin(a), left = Math.cos(a + Math.PI / 2) > 0;
      const s = 0.62 + near * 0.1; puppets.ganesh.style.transform = `translate(${Math.cos(a) * 128}px, ${88 + near * 34}px) scale(${left ? s : -s}, ${s})`;
      clip.insertBefore(puppets.ganesh, near < 0 ? puppets.parents : puppets.thought);
    },
  };
}
