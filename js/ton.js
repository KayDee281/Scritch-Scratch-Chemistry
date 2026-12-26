/* Ton: kleine 8-Bit-Klänge und Musik, alles im Browser erzeugt. Nur zu hören, wenn das Radio gekauft und an ist. */
(function () {
  'use strict';
  let ctx = null, laut = null, rauschen = null, uhr = 0, schritt = 0, wann = 0, kratzZeit = 0;
  const an = () => STAND.geraet('radio') === 1;
  function start() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      ctx = new A(); laut = ctx.createGain(); laut.gain.value = .5; laut.connect(ctx.destination);
      rauschen = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  const hz = halb => 440 * 2 ** (halb / 12); // Halbtöne über dem Kammerton
  function ton(halb, ab, dauer, staerke, form = 'square') {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + ab;
    o.type = form; o.frequency.value = hz(halb); g.gain.setValueAtTime(staerke, t); g.gain.exponentialRampToValueAtTime(.0008, t + dauer);
    o.connect(g).connect(laut); o.start(t); o.stop(t + dauer);
  }
  function zisch(dauer, hoehe, staerke) {
    const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    q.buffer = rauschen; f.type = 'bandpass'; f.frequency.value = hoehe; g.gain.setValueAtTime(staerke, t); g.gain.exponentialRampToValueAtTime(.0008, t + dauer);
    q.connect(f).connect(g).connect(laut); q.start(t, Math.random() * .1); q.stop(t + dauer);
  }
  const KLANG = {
    kratz: () => zisch(.07, 3200 + Math.random() * 1500, .16),
    gut: () => { ton(3, 0, .12, .12); ton(10, .08, .2, .12); },
    schlecht: () => { ton(-14, 0, .16, .14); ton(-17, .12, .26, .14); },
    kauf: () => { ton(15, 0, .06, .1); ton(20, .06, .22, .1); },
    muell: () => zisch(.22, 500, .3),
    stufe: () => [3, 7, 10, 15].forEach((h, i) => ton(h, i * .09, .22, .12)),
    piep: () => { ton(24, 0, .07, .1); ton(24, .13, .07, .1); },
    jackpot: () => [3, 7, 10, 15, 10, 15, 19, 22, 27].forEach((h, i) => ton(h, i * .1, .3, .12))
  };
  RL.ton = name => {
    if (!an() || !start()) return;
    if (name === 'kratz') { const n = performance.now(); if (n - kratzZeit < 55) return; kratzZeit = n; }
    KLANG[name](); musik();
  };

  // Musik: ruhige Schleife aus vier Akkorden, Bass und Melodie selbst ausgedacht
  const AKKORDE = [[-12, 0, 3, 7], [-16, -4, 0, 3], [-9, 3, 7, 10], [-14, -2, 2, 5]], MELODIE = [12, null, 15, null, 14, 12, null, 7, null, 8, null, 12, 10, null, 7, null, 15, null, 19, null, 17, 15, null, 10, null, 9, null, 14, 12, null, 10, null];
  function takt() {
    while (wann < ctx.currentTime + .3) {
      const a = AKKORDE[Math.floor(schritt / 8) % 4], ab = Math.max(0, wann - ctx.currentTime), i = schritt % 8;
      if (i % 4 === 0) ton(a[0] - 12, ab, .5, .09, 'triangle');
      ton(a[1 + [0, 1, 2, 1][i % 4]], ab, .2, .022);
      const m = MELODIE[schritt % 32]; if (m !== null && Math.floor(schritt / 32) % 2) ton(m, ab, .32, .03, 'triangle');
      schritt++; wann += .24;
    }
  }
  const musik = () => {
    const soll = an() && STAND.stand.musik && !document.hidden;
    if (soll && !uhr && start()) { wann = ctx.currentTime + .1; uhr = setInterval(takt, 100); }
    if (!soll && uhr) { clearInterval(uhr); uhr = 0; }
  };
  STAND.beiAenderung(() => { if (uhr || (ctx && an())) musik(); });
  document.addEventListener('visibilitychange', () => { if (uhr || ctx) musik(); });
  // Browser erlauben Ton erst nach dem ersten Tippen
  const erstes = () => { if (an()) musik(); }; addEventListener('pointerdown', erstes); addEventListener('keydown', erstes);
})();
