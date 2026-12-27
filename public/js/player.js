/** Plays Gannu's clips, and reports loudness so he can move as he speaks. */
export class Player {
  constructor(onLevel) { this.onLevel = onLevel; this.cache = new Map(); this.stopNow = null; }
  /** Must first run inside a tap, or browsers keep the sound off. */
  async unlock() {
    this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (!this.analyser) { this.analyser = this.ctx.createAnalyser(); this.analyser.fftSize = 512; this.analyser.connect(this.ctx.destination); }
    if (this.ctx.state !== 'running') await this.ctx.resume();
  }
  load(url) {
    if (!this.cache.has(url)) {
      const job = fetch(url).then((r) => { if (!r.ok) throw new Error(`Missing ${url}`); return r.arrayBuffer(); }).then((b) => this.ctx.decodeAudioData(b));
      job.catch(() => this.cache.delete(url)); this.cache.set(url, job);
    }
    return this.cache.get(url);
  }
  /** cues: [seconds], onCue(index) fires as each word begins. Resolves when finished or stopped. */
  async play(source, { cues = [], onCue } = {}) {
    this.stop();
    const token = {}; this.token = token;
    const buffer = typeof source === 'string' ? await this.load(source) : await this.ctx.decodeAudioData(source);
    if (this.token !== token) return;
    const node = this.ctx.createBufferSource(); node.buffer = buffer; node.connect(this.analyser);
    const data = new Uint8Array(this.analyser.fftSize); const start = this.ctx.currentTime; let next = 0, frame;
    await new Promise((resolve) => {
      const tick = () => {
        while (next < cues.length && this.ctx.currentTime - start >= cues[next]) onCue?.(next++);
        this.analyser.getByteTimeDomainData(data);
        this.onLevel(Math.min(1, Math.sqrt(data.reduce((s, x) => s + (x - 128) ** 2, 0) / data.length) / 28));
        frame = requestAnimationFrame(tick);
      };
      this.stopNow = () => { try { node.stop(); } catch { /* already ended */ } resolve(); };
      node.onended = resolve; node.start(); tick();
    });
    cancelAnimationFrame(frame); this.onLevel(0); this.stopNow = null;
  }
  stop() { this.token = null; this.stopNow?.(); }
}
