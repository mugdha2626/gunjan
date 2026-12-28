/** Small cut-paper pieces that every world and story can use. */
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(108); // same world every time
export const petals = (n, r, w, fill) => many(n, (i) => `<ellipse rx="${w}" ry="${r}" cy="${-r}" fill="${fill}" transform="rotate(${(360 / n) * i})"/>`);
export const flower = (x, y, s, fill, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="bloom" style="--d:${d}s"><path d="M0 0q-4 26 2 46" class="stem"/><g>${petals(8, 15, 7, fill)}<circle r="8" fill="#ffc93c"/></g></g></g>`;
export const lamp = ([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="lamp" style="--d:${i * 0.16}s"><circle class="glow" r="70" cy="-26" fill="url(#glow)"/><path class="flame" d="M0-64Q22-34 0-14Q-22-34 0-64Z" fill="#ffb52e"/><path class="flame" d="M0-46Q10-30 0-18Q-10-30 0-46Z" fill="#fff3c4"/><path d="M-34-14Q0-2 34-14Q26 16 0 18Q-26 16-34-14Z" fill="#c8437c"/><path d="M-34-14Q0-2 34-14Q0-24-34-14Z" fill="#8c2a63"/></g></g>`;
export const stars = many(46, (i) => { const x = 40 + rnd() * 1520, y = 24 + rnd() * 380, s = 0.5 + rnd() * 0.9; return `<g transform="translate(${x | 0} ${y | 0}) scale(${s.toFixed(2)})"><g class="star" style="--d:${(rnd() * 1.4).toFixed(2)}s"><g class="rays">${many(8, (k) => `<path d="M-3-15L0-27L3-15Z" transform="rotate(${k * 45})"/>`)}</g><circle r="4"/></g></g>`; });
export const bough = `<path d="M-20-20H330Q250 6 212 60Q190 24 150 40Q138 96 92 118Q92 70 60 74Q40 150-20 190Z" class="leafdark"/>${many(17, (i) => { const x = 14 + (i % 6) * 48 + (i % 2) * 14, y = 14 + ((i / 6) | 0) * 40 + (i % 3) * 7; return x + y * 1.5 < 300 ? `<path d="M0 0Q14-15 34-8Q20 10 0 0Z" class="leaf" transform="translate(${x} ${y}) rotate(${(i * 47) % 100})"/>` : ''; })}${[[208, 52], [146, 42], [90, 112], [40, 142]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="bud" style="--d:${0.3 + i * 0.12}s"><circle r="17" fill="#ffb52e"/><g class="fluff">${petals(16, 12, 2.4, '#ffe39a')}</g><circle r="9" fill="#f28a1c"/></g></g>`).join('')}`;
export const INK = '#2b1452', GOLD = '#ffb52e', PINK = '#e8497a', TEAL = '#1f8f86';
export const ink = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const crown = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 0L-13-15L-6-9L0-32L6-9L13-15L17 0Z" fill="${GOLD}"/><circle cy="-34" r="4" fill="${PINK}"/></g>`;
// Puppets that more than one story uses.
export const HALO = `<g class="turning">${many(20, (i) => `<path d="M-6-116L0-${i % 2 ? 140 : 160}L6-116Z" fill="${GOLD}" transform="rotate(${i * 18})"/>`)}</g><circle r="108" fill="#fff6df" opacity=".75"/>`;
export const FALLING = many(16, (i) => `<g class="fall" style="--d:${-(i * 0.37).toFixed(2)}s"><path d="M0 0q9-13 20-3q-7 13-20 3z" transform="translate(${-190 + i * 25} 0) rotate(${i * 50})" fill="${i % 3 ? PINK : GOLD}"/></g>`);
/** Where puppets stand inside the moon. */
export const GROUND = 118;
