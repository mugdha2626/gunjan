import { ApiError, ask, getLesson, getSpeech, getTimings } from './api.js';
import { Lesson } from './lesson.js';
import { Player } from './player.js';
import { Recorder } from './recorder.js';
import { createScene } from './scenes/vakratunda-mahakaya.js';
import { text } from './text.js';

const ID = 'vakratunda-mahakaya';
const $ = (id) => document.getElementById(id);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
let lang = store.get('lang') ?? 'hi';
const scene = createScene($('scene'));
const player = new Player((v) => scene.speak(v));
const recorder = new Recorder((v) => { $('mic').style.setProperty('--level', v.toFixed(2)); scene.hear(v); });
let content, timings, speech, lesson, asking = false;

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
  for (const k of ['home', 'tagline', 'begin', 'parents', 'again', 'skip', 'done', 'mine', 'ask', 'restart']) $(k).textContent = t[k];
  $('lang').textContent = t.other; $('lang').lang = lang === 'en' ? 'hi' : 'en'; view.mic(document.body.dataset.mic ?? 'off'); view.stage(document.body.dataset.stage ?? 'chant');
}
function guard(job) {
  job.catch((e) => { if (Lesson.left(e)) return; console.error(e); view.note(e instanceof ApiError ? e.reason : 'offline'); });
}
function home() { lesson?.leave(); lesson = null; asking = false; document.body.dataset.view = 'home'; view.mic('off'); scene.reset(); for (const b of $('mala').children) delete b.dataset.state; }
async function begin() {
  await player.unlock();
  if (!content) { $('tagline').textContent = text[lang].broken; return; }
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
    $('answer').textContent = t.thinking; const r = await ask(ID, lang, wav); if (lesson !== here) return;
    if (!r.heard) { $('answer').textContent = t.unheardAsk; return; }
    $('answer').textContent = r.reply; await player.play(await (await fetch(`data:audio/mpeg;base64,${r.audio}`)).arrayBuffer());
  } catch (e) { $('answer').textContent = text[lang][e instanceof ApiError ? e.reason : 'offline']; } finally { asking = false; $('ask').classList.remove('on'); }
}
$('begin').onclick = $('restart').onclick = begin; $('home').onclick = home; $('ask').onclick = question;
$('mine').onclick = async () => { if (lesson?.mine) await player.play(await lesson.mine.arrayBuffer()); };
$('mic').onclick = () => lesson?.pressed?.('mic');
$('skip').onclick = () => { if (document.body.dataset.stage === 'story') lesson?.skipStory(); else if (lesson?.pressed) lesson.pressed('skip'); else player.stop(); };
$('again').onclick = () => lesson?.pressed?.('again');
$('lang').onclick = () => { lang = lang === 'en' ? 'hi' : 'en'; store.set('lang', lang); words(); };
words();
try {
  [content, timings, speech] = await Promise.all([getLesson(ID), getTimings(ID), getSpeech()]);
  $('mala').replaceChildren(...content.units.map((u) => { const li = document.createElement('li'); li.dataset.unit = u.id; li.setAttribute('aria-label', u.roman); return li; }));
} catch { $('tagline').textContent = text[lang].broken; }
