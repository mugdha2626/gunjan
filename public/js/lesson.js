import { ApiError, check } from './api.js';
const PROMPT = { long: 'long', close: 'close', missing: 'missing' };
const TRIES = 2;
class Left extends Error {}

/** The teaching flow: why, then listen, understand, chant and mend, line by line, then all together. */
export class Lesson {
  constructor({ content, timings, speech, player, recorder, scene, view, lang }) {
    Object.assign(this, { content, timings, speech, player, recorder, scene, view, lang });
    this.practise = new Set(); this.mine = null; this.praise = 0; this.live = true;
  }
  leave() { this.live = false; this.player.stop(); this.recorder.close(); this.pressed?.('left'); }
  alive() { if (!this.live) throw new Left(); }
  static left(e) { return e instanceof Left; }

  /** Speaks a line beat by beat: each beat brings its own caption, gesture and story picture. */
  async say(name, where = 'guide') {
    this.alive(); const lang = this.lang(), beats = where === 'guide' ? this.content.guide[name] : this.content.story[name];
    const path = `${where === 'guide' ? 'guide' : this.content.id}/${name}.${lang}.mp3`;
    await this.player.play(`/audio/${path}`, { cues: this.speech[path] ?? [0], onCue: (i) => {
      const b = beats[i]; this.view.caption(b[lang]); if (b.do) this.scene.act(b.do);
      if (b.show === 'close') this.scene.hide(); else if (b.show) this.scene.show(b.show);
    } });
    this.alive();
  }
  /** A quiet moment, so each step has room. */
  async rest(ms) { await pause(ms); this.alive(); }
  async chant(part, units) {
    this.alive(); this.view.quiet();
    await this.player.play(`/audio/${this.content.id}/${part}.mp3`, { cues: this.timings[part] ?? [0], onCue: (i) => this.view.light(units[i].id) });
    this.view.light(null); this.alive();
  }
  async explain(unit) {
    this.view.light(unit.id); this.view.quiet();
    await this.player.play(`/audio/${this.content.id}/word-${unit.id}.mp3`); await this.rest(450);
    this.view.caption(unit[this.lang()]);
    await this.player.play(`/audio/${this.content.id}/mean-${unit.id}.${this.lang()}.mp3`); await this.rest(650);
  }
  /** Waits for a button: 'mic', 'skip' or 'again'. */
  press() { return new Promise((resolve) => { this.pressed = (b) => { this.pressed = null; resolve(b); }; }); }

  /** One turn. Resolves to the checked words, or null if the child skipped. */
  async turn(part, units, options) {
    for (let auto = true; ; auto = false) {
      this.alive();
      if (!auto) {
        this.view.mic('ready'); const b = await this.press(); this.alive();
        if (b === 'skip') return null;
        if (b === 'again') { this.view.mic('off'); await this.chant(part, units); continue; }
      }
      try { await this.recorder.open(this.player.ctx); } catch { this.view.note('nomic'); continue; }
      this.alive(); this.view.mic('on');
      let skipped = false; this.pressed = (b) => { skipped = b === 'skip' || b === 'again'; this.pressed = null; this.recorder.finish?.(skipped ? 'cancelled' : 'done'); if (b === 'again') this.replay = true; };
      const wav = await this.recorder.record(options); this.pressed = null; this.alive();
      if (this.replay) { this.replay = false; this.view.mic('off'); await this.chant(part, units); continue; }
      if (skipped) { this.view.mic('off'); return null; }
      if (!wav) { this.view.mic('off'); await this.say('unheard'); continue; }
      this.view.mic('thinking');
      try {
        const result = await check(this.content.id, part, wav); this.alive(); this.view.mic('off');
        if (!result.heard) { await this.say('unheard'); continue; }
        if (part === 'full') this.mine = wav;
        return result.words;
      } catch (e) { if (!(e instanceof ApiError)) throw e; this.view.note(e.reason); }
    }
  }
  bring(id, sure = true) { this.scene.reveal(id); this.view.bead(id, sure ? 'good' : 'later'); if (!sure) this.practise.add(id); else this.practise.delete(id); }

  /** Mends one word at a time, and always moves on kindly. */
  async mend(unit, result) {
    this.view.mark(unit.id, 'mend');
    for (let i = 0; i < TRIES; i++) {
      await this.say(PROMPT[result]); this.view.focus([unit]);
      await this.chant(`word-${unit.id}`, [unit]); await this.rest(350); await this.say('turn');
      const words = await this.turn(`word-${unit.id}`, [unit], { pause: 0.9, max: 7 });
      if (!words) break;
      result = words[0].result;
      if (result === 'good') { this.bring(unit.id); this.view.mark(unit.id, 'good'); await this.cheer(); return; }
    }
    this.bring(unit.id, false); this.view.mark(unit.id, 'later'); await this.say('later');
  }
  cheer() { return this.say(`good${(this.praise++ % 3) + 1}`); }

  async line(ids, i) {
    if (i) await this.rest(700);
    const units = ids.map((n) => this.content.units[n]);
    this.view.focus(units); await this.say(i ? 'next' : 'listen'); await this.rest(250); await this.chant(`line-${i}`, units); await this.rest(600);
    if (!i) { await this.say('meaning'); await this.rest(200); }
    for (const u of units) await this.explain(u);
    await this.chant(`line-${i}`, units); await this.rest(500); await this.say('turn');
    const words = await this.turn(`line-${i}`, units);
    if (!words) { for (const u of units) this.bring(u.id, false); return; }
    const mend = [];
    for (const [k, w] of words.entries()) if (w.result === 'good') { this.bring(w.unit); this.view.mark(w.unit, 'good'); await pause(900); this.alive(); } else mend.push([units[k], w.result]);
    if (!mend.length) return this.cheer();
    for (const [u, r] of mend) await this.mend(u, r);
  }
  async whole() {
    const { units } = this.content;
    this.view.focus(units); await this.say('whole'); await this.chant('full', units); await this.rest(600); await this.say('turn');
    const words = await this.turn('full', units, { pause: 2.2, max: 28, wait: 9 });
    for (const w of words ?? []) if (w.result === 'good') { this.bring(w.unit); this.view.mark(w.unit, 'good'); } else this.bring(w.unit, false);
    this.scene.celebrate(); await this.say('end', 'story');
  }
  skipStory() { this.storySkipped = true; this.player.stop(); }
  async run() {
    this.view.focus([]);
    this.view.stage('story'); await this.say('hello');
    for (const part of this.content.opening) if (!this.storySkipped || part === 'bridge') await this.say(part, 'story');
    this.scene.hide(); this.view.stage('chant');
    for (const [i, ids] of this.content.lines.entries()) await this.line(ids, i);
    await this.whole(); this.recorder.close(); this.view.finish([...this.practise], this.mine);
  }
  /** Practice from the last screen. */
  async drill(unit) { this.view.focus([unit]); await this.chant(`word-${unit.id}`, [unit]); await this.say('turn'); const w = await this.turn(`word-${unit.id}`, [unit], { pause: 0.9, max: 7 }); if (w?.[0].result === 'good') { this.bring(unit.id); await this.cheer(); } else if (w) await this.say('later'); this.recorder.close(); this.view.finish([...this.practise], this.mine); }
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
