// Sound, all synthesized with WebAudio — no audio files. A soft splash for
// the cast, a pluck for the bite, a rising reel whir in the fight, and a
// bright chime when a fish lands. M mutes.

export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  }
  function noise(dur, gain = 0.08) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const g = ctx.createGain();
    g.gain.value = gain;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    castWhoosh() { noise(0.25, 0.05); },
    splash() { noise(0.3, 0.1); tone(220, 0.18, 'sine', 0.06, 90); },
    bite() { tone(880, 0.12, 'square', 0.08); tone(1320, 0.16, 'square', 0.06); },
    hook() { tone(520, 0.2, 'triangle', 0.12, 780); },
    snap() { noise(0.12, 0.14); tone(180, 0.3, 'sawtooth', 0.08, 60); },
    landed() { tone(660, 0.14, 'triangle', 0.12); setTimeout(() => tone(880, 0.14, 'triangle', 0.12), 90); setTimeout(() => tone(1180, 0.22, 'triangle', 0.12), 180); },
    coin() { tone(1560, 0.1, 'square', 0.07); setTimeout(() => tone(2090, 0.16, 'square', 0.07), 70); },
    denied() { tone(160, 0.2, 'square', 0.08, 120); },
  };
}
