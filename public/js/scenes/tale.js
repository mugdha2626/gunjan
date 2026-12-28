/** Stories told by shadow puppets inside a glowing moon. A story beat names a picture; the puppets move to it. */
export const defs = `<radialGradient id="glow"><stop stop-color="#ffcf5c" stop-opacity=".85"/><stop offset="1" stop-color="#ffcf5c" stop-opacity="0"/></radialGradient><radialGradient id="lantern"><stop stop-color="#fff3c9"/><stop offset=".65" stop-color="#ffd98a"/><stop offset="1" stop-color="#f79a4b"/></radialGradient><clipPath id="moonclip"><circle r="212"/></clipPath>`;
export const taleSpace = `<g class="tale" transform="translate(905 262)"><g class="moon"><circle r="300" fill="url(#glow)" opacity=".7"/><circle r="222" fill="#ffb95c"/><circle r="212" fill="url(#lantern)"/><g clip-path="url(#moonclip)"><g class="stage"></g></g><circle r="215" fill="none" stroke="#fff0c0" stroke-width="7" stroke-dasharray="1 17" stroke-linecap="round"/></g></g>`;

/** story: { puppets, order (back to front), pictures: { name: { puppet: [x, y, size] } }, onShow?, tick? } */
export function createTale(root, story) {
  const tale = root.querySelector('.tale'), stage = tale.querySelector('.stage');
  stage.innerHTML = story.order.map((n) => `<g class="puppet" data-puppet="${n}">${story.puppets[n]}</g>`).join('');
  const puppets = Object.fromEntries(story.order.map((n) => [n, stage.querySelector(`[data-puppet=${n}]`)]));
  const change = (name, picture) => { tale.dataset.show = name; tale.classList.toggle('up', Boolean(picture)); story.onShow?.(name, puppets); };
  return {
    show(name) {
      const picture = story.pictures[name]; change(name, picture);
      for (const n of story.order) {
        const at = picture?.[n]; puppets[n].classList.toggle('here', Boolean(at));
        if (at) puppets[n].style.transform = `translate(${at[0]}px, ${at[1]}px) scale(${at[2]})`;
      }
    },
    hide() { change('', null); },
    tick(now) { story.tick?.(now, puppets); },
  };
}
