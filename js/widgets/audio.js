// Sintesi dei segnali sonori con Web Audio (il suono parte solo dopo un clic).
let ctx = null;
let current = null;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function stopAll() {
  current?.stop();
  current = null;
}

export const TIMING = {
  real: { short: 1.0, long: 4.0, gap: 0.9 },
  fast: { short: 0.45, long: 1.6, gap: 0.35 },
};

function horn(c, dest, t, d) {
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + 0.05);
  g.gain.setValueAtTime(1, t + Math.max(0.06, d - 0.08));
  g.gain.linearRampToValueAtTime(0, t + d);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1100;
  const nodes = [];
  for (const [f, type, v] of [[196, 'sawtooth', 0.32], [197.4, 'sawtooth', 0.3], [392, 'square', 0.08]]) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const og = c.createGain();
    og.gain.value = v;
    o.connect(og);
    og.connect(lp);
    o.start(t);
    o.stop(t + d + 0.05);
    nodes.push(o);
  }
  lp.connect(g);
  g.connect(dest);
  return nodes;
}

function bellStrike(c, dest, t) {
  const nodes = [];
  for (const [f, v, dec] of [[880, 0.4, 0.5], [1760, 0.18, 0.3], [2640, 0.08, 0.2]]) {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dec);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dec + 0.05);
    nodes.push(o);
  }
  return nodes;
}

// pattern: stringa di "." (breve) e "-" (lungo); "B" = campana rapida 5 secondi
export function playPattern(pattern, { fast = false, onStep, onEnd } = {}) {
  stopAll();
  const c = ac();
  if (!c) { onEnd?.(); return null; }
  const T = fast ? TIMING.fast : TIMING.real;
  const master = c.createGain();
  master.gain.value = 0.2;
  master.connect(c.destination);
  let t = c.currentTime + 0.06;
  const timers = [];
  const nodes = [];
  [...pattern].forEach((ch, i) => {
    const at = (t - c.currentTime) * 1000;
    timers.push(setTimeout(() => onStep?.(i), at));
    if (ch === 'B') {
      const dur = fast ? 2.5 : 5;
      for (let k = 0; k < dur * 7; k++) nodes.push(...bellStrike(c, master, t + k / 7));
      t += dur + T.gap;
    } else {
      const d = ch === '-' ? T.long : T.short;
      nodes.push(...horn(c, master, t, d));
      t += d + T.gap;
    }
  });
  timers.push(setTimeout(() => { onStep?.(-1); onEnd?.(); current = null; }, (t - c.currentTime) * 1000));
  current = {
    stop() {
      timers.forEach(clearTimeout);
      for (const n of nodes) { try { n.stop(); } catch { /* già fermo */ } }
      try { master.disconnect(); } catch { /* ignora */ }
      onStep?.(-1);
    },
  };
  return current;
}

export function patternHtml(p) {
  return [...p].map((ch) => (ch === '-' ? '<i class="l"></i>' : ch === 'B' ? '<i class="l"></i><i class="l"></i>' : '<i class="s"></i>')).join('');
}

export function patternText(p) {
  return [...p].map((ch) => (ch === '-' ? 'lungo' : 'breve')).join(' + ');
}
