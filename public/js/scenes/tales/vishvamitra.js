import { FALLING, GOLD, GROUND, HALO, INK } from '../parts.js';
import { army, cow, food, hut, king, kingCrown, palace, rain, sageSeated, sun, tree, youngSage } from './people.js';
/** King Kaushika, the cow Nandini, and how a proud king became the sage Vishvamitra. */
const puppets = {
  halo: HALO, sun, palace, army, hut, tree, sage: sageSeated, cow, king, crown: kingCrown, rishi: youngSage, food, rain,
  mind: `<circle class="kindle" r="16" fill="#fff6df" stroke="${GOLD}" stroke-width="6"/>`,
  dust: `<path d="M-150 0Q-160-40-120-44Q-108-80-66-62Q-36-96 2-62Q44-92 68-56Q112-72 120-34Q156-26 146 0Z" fill="#e8b878"/><path d="M-60-40l24 14M10-50l-8 22M70-30l-26 10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  petals: FALLING,
};
const order = ['halo', 'sun', 'palace', 'hut', 'tree', 'army', 'dust', 'sage', 'cow', 'king', 'rishi', 'crown', 'mind', 'food', 'rain', 'petals'];
const G = GROUND;
const pictures = {
  moon: {},
  king: { palace: [0, 70, 1], army: [0, G + 24, 0.9], king: [0, G + 26, 1.05], crown: [0, G - 112, 1] },
  hut: { hut: [96, G - 10, 1.1], army: [-120, G + 14, 0.75], king: [-26, G + 16, 0.8], crown: [-26, G - 89, 0.78] },
  cow: { hut: [70, G - 24, 1.25], sage: [-92, G, 0.95], cow: [40, G + 12, 1] },
  feast: { hut: [110, 60, 0.8], cow: [0, 74, 0.9], army: [-96, 50, 0.62], food: [0, G + 26, 1.2] },
  demand: { hut: [130, 70, 0.8], sage: [118, G, 0.85], cow: [18, G - 4, 0.8], king: [-104, G + 6, 1.05], crown: [-104, G - 132, 1] },
  no: { hut: [96, 74, 0.9], sage: [58, G, 1.1], cow: [-60, G + 4, 0.95] },
  lost: { hut: [120, 60, 0.8], cow: [70, G, 1], dust: [-90, G + 10, 0.9], army: [-250, G, 0.7], king: [-120, G + 6, 0.75], crown: [-120, G - 93, 0.72] },
  wonder: { sage: [112, 40, 0.55], halo: [112, 6, 0.42], king: [-50, G + 10, 1.25], crown: [-50, G - 154, 1.2] },
  crown: { king: [-30, G + 6, 1.25], crown: [82, G + 2, 1.3] },
  sit: { tree: [-10, G - 4, 1.35], rishi: [0, G + 8, 0.95] },
  seasons: { sun: [118, -104, 0.8], tree: [-10, G - 4, 1.35], rishi: [0, G + 8, 0.95], rain: [0, 0, 1] },
  light: { halo: [0, 18, 1.2], sun: [0, -118, 0.7], rishi: [0, G, 1.35], mind: [0, G - 142, 1] },
  friend: { halo: [0, 4, 1.25], rishi: [0, G - 4, 1.3], cow: [-122, G + 16, 0.6], hut: [130, G - 6, 0.6], petals: [0, -230, 1] },
};
export default { puppets, order, pictures };
