// Sonidos sintetizados con WebAudio (sin archivos). El contexto se crea con el primer toque.
let ctx = null;
let activo = true;

export function despertar() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

export function ponerSonido(si) { activo = si; }

function nota(frec, inicio, dur, tipo = "sine", vol = 0.12, hasta = null) {
  if (!ctx || !activo) return;
  const t = ctx.currentTime + inicio;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(frec, t);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

function ruido(inicio, dur, vol = 0.2, frec = 1800) {
  if (!ctx || !activo) return;
  const t = ctx.currentTime + inicio;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = "bandpass"; f.frequency.value = frec; g.gain.value = vol;
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(t);
}

export const sonidos = {
  _nota: nota,
  tecla: () => nota(2300, 0, 0.07, "square", 0.045),         // pitido corto: tecla presionada (manual, 3.5)
  teclaMuda: () => ruido(0, 0.04, 0.12, 900),                // equipo apagado: solo el clic de la goma
  arranque: () => { nota(1200, 0, 0.09, "square", 0.04); nota(1800, 0.12, 0.14, "square", 0.04); },
  apagado: () => nota(1500, 0, 0.3, "square", 0.04, 500),
  clavija: () => { ruido(0, 0.06, 0.3, 1400); nota(160, 0, 0.08, "sine", 0.15); },
  acercar: () => ruido(0, 0.35, 0.05, 500),
  error: () => { nota(220, 0, 0.16, "sawtooth", 0.06); nota(165, 0.11, 0.22, "sawtooth", 0.06); },
  bravo: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, i * 0.085, 0.42, "triangle", 0.13)),
  final: () => [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) => { nota(f, i * 0.11, 0.7, "triangle", 0.12); nota(f / 2, i * 0.11, 0.7, "sine", 0.06); }),
};
sonidos.alarma = () => { [0, 0.18, 0.36].forEach((t) => sonidos._nota && sonidos._nota(880, t, 0.12, "square", 0.07)); };
sonidos.carta = () => sonidos.teclaMuda();
