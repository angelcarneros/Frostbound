/* =========================================================
   FROSTBOUND · sonido.js
   Efectos de sonido sintetizados con Web Audio (sin archivos)
   ========================================================= */
let audio = null;

function sonido(tipo) {
  const vol = (typeof opciones !== 'undefined' ? opciones.volumen : 7) / 10;
  if (vol <= 0) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const tono = (frec, dur, forma = 'square', v = 0.08, fin = null, ini = 0) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = forma;
      o.frequency.setValueAtTime(frec, t + ini);
      if (fin) o.frequency.exponentialRampToValueAtTime(fin, t + ini + dur);
      g.gain.setValueAtTime(v * vol, t + ini);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ini + dur);
      o.connect(g).connect(audio.destination);
      o.start(t + ini); o.stop(t + ini + dur + 0.02);
    };
    const ruido = (dur, v = 0.15, filtro = 1800) => {
      const buf = audio.createBuffer(1, Math.floor(audio.sampleRate * dur), audio.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
      src.buffer = buf; f.type = 'lowpass'; f.frequency.value = filtro; g.gain.value = v * vol;
      src.connect(f).connect(g).connect(audio.destination);
      src.start(t);
    };
    const arpegio = (notas, dur, forma, v, sep) => notas.forEach((f, i) => tono(f, dur, forma, v, null, i * sep));
    const S = {
      golpe:    () => { ruido(0.12, 0.25, 2500); tono(160, 0.12, 'square', 0.12, 60); },
      golpe3:   () => { ruido(0.2, 0.35, 3000); tono(110, 0.25, 'square', 0.16, 40); },
      critico:  () => { ruido(0.18, 0.3, 4000); tono(220, 0.18, 'square', 0.12, 70); tono(880, 0.15, 'triangle', 0.06, 1320, 0.03); },
      aire:     () => ruido(0.12, 0.06, 900),
      dano:     () => { tono(200, 0.25, 'sawtooth', 0.1, 70); ruido(0.1, 0.15, 1200); },
      muerte:   () => tono(500, 0.35, 'triangle', 0.08, 80),
      magia:    () => arpegio([660, 880, 1320], 0.18, 'triangle', 0.06, 0.05),
      ventisca: () => { ruido(0.9, 0.2, 1200); arpegio([392, 523, 784, 1046], 0.3, 'triangle', 0.05, 0.08); },
      cura:     () => arpegio([523, 659, 784, 1046], 0.2, 'sine', 0.07, 0.07),
      objeto:   () => arpegio([784, 988, 1175, 1568], 0.25, 'square', 0.04, 0.08),
      cristal:  () => arpegio([1568, 2093], 0.1, 'triangle', 0.04, 0.05),
      regalo:   () => arpegio([659, 784, 1046], 0.15, 'square', 0.04, 0.06),
      nivel:    () => arpegio([523, 659, 784, 1046, 784, 1046, 1318], 0.22, 'square', 0.05, 0.09),
      mejora:   () => { arpegio([392, 523, 659, 784, 1046, 1318, 1568], 0.35, 'triangle', 0.06, 0.1); ruido(1, 0.08, 6000); },
      perfecta: () => { tono(1800, 0.5, 'sine', 0.06, 300); tono(900, 0.4, 'triangle', 0.04, 1800, 0.05); },
      espiritu: () => arpegio([1046, 1318, 1568, 2093], 0.3, 'sine', 0.05, 0.08),
      jefe:     () => { tono(80, 1.2, 'sawtooth', 0.1, 50); ruido(1.2, 0.12, 500); },
      logro:    () => arpegio([784, 1046, 1318], 0.2, 'triangle', 0.05, 0.1),
      blip:     () => tono(880, 0.06, 'square', 0.04),
      latido:   () => { tono(70, 0.12, 'sine', 0.22, 45); tono(62, 0.14, 'sine', 0.18, 40, 0.18); },
      letra:    () => tono(1200 + Math.random() * 200, 0.03, 'square', 0.015)
    };
    S[tipo]?.();
  } catch (e) { /* sin audio, no pasa nada */ }
}
