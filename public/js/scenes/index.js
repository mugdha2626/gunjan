import { createGannu } from './gannu.js';
import gayatri from './gayatri-mantra.js';
import guru from './guru-brahma.js';
import { createTale } from './tale.js';
import vakratunda from './vakratunda-mahakaya.js';

/** One world per shloka. A world is { art, tale, badge, trunkUp? }; each unit id adds a class that changes it. */
export const worlds = { 'vakratunda-mahakaya': vakratunda, 'gayatri-mantra': gayatri, 'guru-brahma': guru };

/** The picture behind everything. `enter` swaps in the world of the chosen shloka. */
export function createScene(root) {
  let world, tale, gannu, voice = 0, ears = 0, targetVoice = 0, targetEars = 0;
  const draw = (now) => {
    voice += (targetVoice - voice) * 0.3; ears += (targetEars - ears) * 0.25;
    tale?.tick(now); gannu?.tick(now, voice);
    root.style.setProperty('--voice', voice.toFixed(3)); root.style.setProperty('--ears', ears.toFixed(3)); requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  return {
    enter(id) {
      world = worlds[id]; root.className = ''; root.dataset.world = id; root.innerHTML = world.art;
      tale = createTale(root, world.tale); gannu = createGannu(root);
      root.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
    },
    reveal(id) { root.classList.add(`on-${id}`); if (id === world.trunkUp) gannu.trunkUp(); },
    show(name) { tale.show(name); }, hide() { tale.hide(); },
    /** Small acting moves, timed to what Gannu says. */
    act(move) { gannu.act(move); },
    celebrate() { root.classList.add('party'); },
    speak(v) { targetVoice = v; }, hear(v) { targetEars = v; },
  };
}
