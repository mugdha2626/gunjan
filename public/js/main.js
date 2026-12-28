import { ApiError, ask, getLesson, getMenu, getSpeech, getTimings } from './api.js';
import { Lesson } from './lesson.js';
import { Player } from './player.js';
import { Recorder } from './recorder.js';
import { createScene, worlds } from './scenes/index.js';
import { LANGUAGES, text } from './text.js';

const $ = (id) => document.getElementById(id);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
let wished = store.get('lang') ?? 'hi', lang = 'hi'; // the language asked for, and the one this mantra can use
const scene = createScene($('scene'));
const player = new Player((v) => scene.speak(v));
const recorder = new Recorder((v) => { $('mic').style.setProperty('--level', v.toFixed(2)); scene.hear(v); });
let menu = [], chosen, content, timings, speech, loading, lesson, asking = false;

const view = {
  caption(t) { const s = document.createElement('span'); s.textContent = t; $('caption').replaceChildren(s); $('answer').textContent = ''; },
  stage(name) { document.body.dataset.stage = name; $('skip').textContent = text[lang][name === 'story' ? 'skipStory' : 'skip']; },
  note(reason) { this.caption(text[lang][reason]); },
  quiet() { $('caption').textContent = ''; },
  focus(units) {
    $('words').className = units.length > 2 ? 'all' : units.length === 1 ? 'one' : '';
    $('words').replaceChildren(...units.map((u) => {
      const w = document.createElement('div'); w.className = 'word'; w.dataset.unit = u.id;
      const sa = document.createElement('b'); sa.lang = 'sa'; sa.textContent = u.sa;
      const ro = document.createElement('i'); ro.lang = 'sa-Latn'; ro.textContent = u.roman; w.append(sa, ro); return w;
    }));
  },
  light(id) { for (const w of $('words').children) w.classList.toggle('lit', w.dataset.unit === id); },
  mark(id, state) { const w = [...$('words').children].find((x) => x.dataset.unit === id); if (w) w.dataset.state = state; },
  bead(id, state) { const b = [...$('mala').children].find((x) => x.dataset.unit === id); if (b) b.dataset.state = state; },
  mic(state) {
    document.body.dataset.mic = state; const t = text[lang];
    $('mic').setAttribute('aria-label', state === 'on' ? t.stop : t.mic); $('mic').disabled = state === 'off' || state === 'thinking';
    if (state === 'on') this.caption(t.listening); if (state === 'thinking') this.caption(t.thinking);
  },
  finish(practise, mine) {
    this.mic('off'); document.body.dataset.view = 'finish'; $('mine').hidden = !mine; const t = text[lang];
    const units = content.units.filter((u) => practise.includes(u.id));
    const label = document.createElement('p'); label.textContent = t.practise;
    $('practise').replaceChildren(...(units.length ? [label, ...units.map((u) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.lang = 'sa'; b.textContent = u.sa; b.onclick = () => { document.body.dataset.view = 'lesson'; guard(lesson.drill(u)); }; return b; })] : []));
  },
};
function words() {
  const t = text[lang]; document.documentElement.lang = lang;
  for (const k of ['home', 'begin', 'parents', 'again', 'skip', 'done', 'mine', 'ask', 'restart']) $(k).textContent = t[k];
  view.mic(document.body.dataset.mic ?? 'off'); view.stage(document.body.dataset.stage ?? 'chant');
  $('lanterns').setAttribute('aria-label', t.choose);
  if (!chosen) return;
  $('name').textContent = chosen.title[lang];
  $('about').replaceChildren(...['when', 'why', 'how'].map((k) => { const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = t[k]; dd.textContent = chosen.about[k][lang]; d.append(dt, dd); return d; }));
  $('langs').replaceChildren(...chosen.languages.map((l) => {
    const b = document.createElement('button'); b.type = 'button'; b.lang = l; b.title = LANGUAGES[l][0]; b.setAttribute('aria-label', LANGUAGES[l][0]); b.setAttribute('aria-pressed', l === lang);
    const [full, short] = LANGUAGES[l].map((name, i) => { const s = document.createElement('span'); s.className = i ? 'short' : 'full'; s.textContent = name; return s; });
    b.append(full, short); b.onclick = () => { wished = lang = l; store.set('lang', l); words(); document.querySelector('#langs [aria-pressed=true]')?.focus(); }; return b;
  }));
  for (const b of $('lanterns').children) { const item = menu.find((m) => m.id === b.dataset.id); b.setAttribute('aria-pressed', item === chosen); b.querySelector('b').textContent = item.title[item.languages.includes(lang) ? lang : 'hi']; }
}
/** Hangs one lantern per mantra. */
function hang() {
  $('lanterns').replaceChildren(...menu.map((item) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = item.id;
    b.innerHTML = `<svg viewBox="-112 -112 224 224" aria-hidden="true"><circle r="110"/><clipPath id="cut-${item.id}"><circle r="100"/></clipPath><g clip-path="url(#cut-${item.id})">${worlds[item.id].badge}</g></svg><b></b>`;
    b.onclick = () => choose(item.id); return b;
  }));
}
/** Changes the world behind the first screen, and loads that lesson. */
function choose(id) {
  const item = menu.find((m) => m.id === id) ?? menu[0]; if (item === chosen) return loading;
  chosen = item; content = null; store.set('mantra', item.id); lang = item.languages.includes(wished) ? wished : item.languages[0];
  scene.enter(item.id); words();
  loading = Promise.all([getLesson(item.id), getTimings(item.id)]).then(([lessonFile, times]) => {
    if (chosen !== item) return;
    content = lessonFile; timings = times;
    $('mala').replaceChildren(...content.units.map((u) => { const li = document.createElement('li'); li.dataset.unit = u.id; li.setAttribute('aria-label', u.roman); return li; }));
  });
  loading.catch(() => {}); return loading;
}
function guard(job) {
  job.catch((e) => { if (Lesson.left(e)) return; console.error(e); view.note(e instanceof ApiError ? e.reason : 'offline'); });
}
function home() { lesson?.leave(); lesson = null; asking = false; document.body.dataset.view = 'home'; view.mic('off'); if (chosen) scene.enter(chosen.id); for (const b of $('mala').children) delete b.dataset.state; }
async function begin() {
  await player.unlock();
  const item = chosen;
  if (!content) { await loading?.catch(() => {}); if (chosen !== item) return; }
  if (!content) { chosen = null; if (item) choose(item.id); broken(); return; } // try again on the next tap
  home(); document.body.dataset.view = 'lesson'; lesson = new Lesson({ content, timings, speech, player, recorder, scene, view, lang: () => lang }); guard(lesson.run());
}
/** The child asks anything; Gannu answers aloud, only from facts he has been given. */
async function question() {
  if (asking) { recorder.finish?.(); return; }
  asking = true; const here = lesson, t = text[lang]; $('ask').classList.add('on');
  try {
    player.stop(); $('answer').textContent = t.askNow; await recorder.open(player.ctx).catch(() => { throw new ApiError('nomic'); });
    const wav = await recorder.record({ pause: 1.3, max: 15 }); recorder.close(); if (lesson !== here) return;
    if (!wav) { $('answer').textContent = t.unheardAsk; return; }
    $('answer').textContent = t.thinking; const r = await ask(chosen.id, lang, wav); if (lesson !== here) return;
    if (!r.heard) { $('answer').textContent = t.unheardAsk; return; }
    $('answer').textContent = r.reply; await player.play(await (await fetch(`data:audio/mpeg;base64,${r.audio}`)).arrayBuffer());
  } catch (e) { $('answer').textContent = text[lang][e instanceof ApiError ? e.reason : 'offline']; } finally { asking = false; $('ask').classList.remove('on'); }
}
$('begin').onclick = $('restart').onclick = begin; $('home').onclick = home; $('ask').onclick = question;
$('mine').onclick = async () => { if (lesson?.mine) await player.play(await lesson.mine.arrayBuffer()); };
$('mic').onclick = () => lesson?.pressed?.('mic');
$('skip').onclick = () => { if (document.body.dataset.stage === 'story') lesson?.skipStory(); else if (lesson?.pressed) lesson.pressed('skip'); else player.stop(); };
$('again').onclick = () => lesson?.pressed?.('again');
const broken = () => { $('about').textContent = text[lang].broken; };
words();
try {
  [menu, speech] = await Promise.all([getMenu(), getSpeech()]);
  hang(); choose(store.get('mantra'));
} catch { broken(); }
