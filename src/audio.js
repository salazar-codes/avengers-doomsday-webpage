/* Audio 100% sintetizado con Web Audio API (sin archivos con derechos). */
export const DoomAudio = (() => {
  let ctx, master, drone, enabled = true;
  try { const v = localStorage.getItem('doom-sound'); if (v !== null) enabled = v === '1'; } catch (e) {}

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }

  // Zumbido grave: dos sierras desafinadas + ruido filtrado con LFO
  function startDrone() {
    if (!ctx || drone) return;
    const out = ctx.createGain(); out.gain.value = 0.0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.Q.value = 6;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 120;
    lfo.connect(lfoGain).connect(lp.frequency);
    const oscs = [55, 55.35, 82.4].map((f, i) => {
      const o = ctx.createOscillator(); o.type = i === 2 ? 'sine' : 'sawtooth'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = i === 2 ? 0.25 : 0.18;
      o.connect(g).connect(lp); o.start(); return o;
    });
    // ruido tipo viento
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 400; bp.Q.value = 0.7;
    const ng = ctx.createGain(); ng.gain.value = 0.05;
    noise.connect(bp).connect(ng).connect(out); noise.start();
    lp.connect(out); out.connect(master); lfo.start();
    out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 3);
    drone = { oscs, out };
  }

  function boom() {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.6);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    o.connect(g).connect(master); o.start(t); o.stop(t + 2.1);
    // whoosh
    const buf = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const n = ctx.createBufferSource(); n.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.6);
    const ng = ctx.createGain(); ng.gain.value = 0.35;
    n.connect(f).connect(ng).connect(master); n.start(t);
  }

  function tick() {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = 880;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.1);
  }

  // final de impresión: la cuchilla de la ticketera corta ("chk") y el ticket se desprende (rasgado de papel)
  function tear() {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime, sr = ctx.sampleRate;
    // 1) corte mecánico: dos golpecitos secos y cortos
    [0, .07].forEach((d, i) => {
      const len = sr * .03, b = ctx.createBuffer(1, len, sr), ch = b.getChannelData(0);
      for (let k = 0; k < len; k++) ch[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 4);
      const src = ctx.createBufferSource(); src.buffer = b;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = i ? 2600 : 1800; f.Q.value = 3;
      const g = ctx.createGain(); g.gain.value = .5;
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = i ? 160 : 120;
      const og = ctx.createGain(); og.gain.setValueAtTime(.08, t + d); og.gain.exponentialRampToValueAtTime(.0001, t + d + .04);
      src.connect(f).connect(g).connect(master); o.connect(og).connect(master);
      src.start(t + d); o.start(t + d); o.stop(t + d + .05);
    });
    // 2) rasgado de papel: ruido con "dientes" irregulares que sube de tono
    const dur = .32, len = sr * dur, b = ctx.createBuffer(1, len, sr), ch = b.getChannelData(0);
    let grain = 0;
    for (let k = 0; k < len; k++) {
      if (k % 90 === 0) grain = Math.random() < .55 ? Math.random() : .15; // fibras que se rompen
      const env = Math.min(1, k / (sr * .02)) * Math.pow(1 - k / len, 1.5);
      ch[k] = (Math.random() * 2 - 1) * grain * env;
    }
    const src = ctx.createBufferSource(); src.buffer = b;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .9;
    bp.frequency.setValueAtTime(1800, t + .16); bp.frequency.exponentialRampToValueAtTime(4200, t + .16 + dur);
    const g = ctx.createGain(); g.gain.value = .55;
    src.connect(hp).connect(bp).connect(g).connect(master); src.start(t + .16);
  }

  // pulso grave y apagado al pasar sobre una card (como un latido metálico lejano)
  let lastHover = 0;
  function hover() {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime; if (t - lastHover < .08) return; lastHover = t;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(110, t + .16);
    const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.setValueAtTime(380, t); o2.frequency.exponentialRampToValueAtTime(220, t + .12);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 2;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + .015); g.gain.exponentialRampToValueAtTime(0.0001, t + .2);
    const g2 = ctx.createGain(); g2.gain.value = .25;
    o.connect(f); o2.connect(g2).connect(f); f.connect(g).connect(master);
    o.start(t); o2.start(t); o.stop(t + .22); o2.stop(t + .22);
  }

  // clic metálico corto al elegir una opción
  function click() {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(140, t + .07);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .09);
    o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + .1);
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 2400;
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.03, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + .04);
    o2.connect(g2).connect(master); o2.start(t); o2.stop(t + .05);
  }

  function apply() {
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(enabled ? 0.55 : 0, ctx.currentTime + 0.4);
  }

  return {
    get enabled() { return enabled; },
    // Debe llamarse desde un clic (políticas de autoplay)
    start() { init(); if (!ctx) return; ctx.resume().catch(() => {}); startDrone(); apply(); },
    set(on) { enabled = on; try { localStorage.setItem('doom-sound', on ? '1' : '0'); } catch (e) {} if (on) { this.start(); } apply(); },
    boom, tick, tear, hover, click
  };
})();
