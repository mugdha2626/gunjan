const RATE = 16000;
/** Records one turn. Stops by itself after the child finishes, and keeps nothing afterwards. */
export class Recorder {
  constructor(onLevel) { this.onLevel = onLevel; }
  async open(ctx) {
    if (this.stream?.active) return;
    this.ctx = ctx;
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    if (!this.ready) { await ctx.audioWorklet.addModule('/js/recorder-worklet.js'); this.ready = true; }
  }
  close() { this.finish?.('cancelled'); this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null; }
  /** Resolves to a WAV Blob, or null if nobody spoke or the turn was cancelled. */
  record({ pause = 1.1, max = 12, wait = 7 } = {}) {
    const src = this.ctx.createMediaStreamSource(this.stream);
    const node = new AudioWorkletNode(this.ctx, 'capture', { numberOfOutputs: 0 });
    const rate = this.ctx.sampleRate, chunks = []; let time = 0, quiet = 0, spoke = 0, floor = 0.004;
    return new Promise((resolve) => {
      this.finish = (how = 'done') => {
        this.finish = null; node.port.onmessage = null; src.disconnect(); this.onLevel(0);
        resolve(how === 'cancelled' || spoke < 0.12 ? null : toWav(chunks, rate));
      };
      node.port.onmessage = ({ data }) => {
        const sec = data.length / rate; const loud = Math.sqrt(data.reduce((s, x) => s + x * x, 0) / data.length);
        chunks.push(data); time += sec; this.onLevel(Math.min(1, loud * 9));
        const talking = loud > Math.max(0.008, floor * 3);
        if (talking) { spoke += sec; quiet = 0; } else { quiet += sec; floor += (loud - floor) * 0.02; }
        if (time >= max || (spoke > 0.12 && quiet >= pause) || (spoke <= 0.12 && time >= wait)) this.finish?.();
      };
      src.connect(node);
    });
  }
}
function toWav(chunks, rate) {
  const all = new Float32Array(chunks.reduce((n, c) => n + c.length, 0)); let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.length; }
  const step = rate / RATE, n = Math.floor(all.length / step), view = new DataView(new ArrayBuffer(44 + n * 2));
  const text = (o, s) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); text(8, 'WAVEfmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data'); view.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { // average each step so high sounds don't fold back as noise
    const a = Math.floor(i * step), b = Math.max(a + 1, Math.floor((i + 1) * step)); let s = 0;
    for (let j = a; j < b; j++) s += all[j];
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s / (b - a))) * 32767, true);
  }
  return new Blob([view], { type: 'audio/wav' });
}
