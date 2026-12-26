/* Super Jackpot: Vollbild mit Diamantenregen, wenn auf einem Los alle Felder richtig waren (nach Vorlage des Nutzers) */
(function () {
  'use strict';
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, STUFEN = 20, zufall = (a, b) => a + Math.random() * (b - a);
  const el = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html !== undefined) e.innerHTML = html; return e; };
  let offen = null, steine = null;

  // Ein Diamant in 20 Drehungen, jede sauber in Pixeln gezeichnet
  function steinBilder() {
    return steine = steine || Array.from({ length: STUFEN }, (_, i) => {
      const a = i / STUFEN * TAU, c = Math.cos(a), s = Math.sin(a), r = PIXEL.Raster(19, 19), dreh = p => p.map(([x, y]) => [9.5 + x * c - y * s, 9.5 + x * s + y * c]);
      r.vieleck(dreh([[-4, -5.5], [4, -5.5], [7.4, -1.5], [0, 7], [-7.4, -1.5]]), '#5fd0e8')
        .vieleck(dreh([[-7.4, -1.5], [-2.6, -1.5], [0, 7]]), '#3aa6d0').vieleck(dreh([[-2.6, -1.5], [2.6, -1.5], [0, 7]]), '#a4ecf6')
        .vieleck(dreh([[-4, -5.5], [0, -5.5], [-2.6, -1.5]]), '#b9f3fa').vieleck(dreh([[4, -5.5], [7.4, -1.5], [2.6, -1.5]]), '#3aa6d0').vieleck(dreh([[-1.4, -4.6], [1.4, -4.6], [.6, -2.4], [-.8, -2.4]]), '#f2feff')
        .umriss('#12303f');
      const b = document.createElement('canvas'), x = b.getContext('2d'); b.width = b.height = 19;
      r.f.forEach((f, k) => { if (f) { x.fillStyle = f; x.fillRect(k % 19, Math.floor(k / 19), 1, 1); } });
      return b;
    });
  }

  // sonst: { titel, text } für andere Anlässe ohne Gewinn
  function zeigen(betrag, danach, probe, sonst) {
    if (offen) return;
    const vorher = document.activeElement;
    const wurzel = el('div', 'jackpot' + (sonst ? ' lang' : '')), leinwand = el('canvas'), x = leinwand.getContext('2d');
    wurzel.setAttribute('role', 'dialog'); wurzel.setAttribute('aria-modal', 'true'); wurzel.setAttribute('aria-label', sonst ? sonst.titel.join(' ') : 'Super Jackpot! ' + betrag + ' Taler extra');
    const wort = (w, ab) => '<span>' + [...w].map((z, i) => `<i style="--n:${ab + i}">${z}</i>`).join('') + '</span>';
    const mitte = el('div', 'jackpot-mitte', '<h2 aria-hidden="true">' + (sonst ? wort(sonst.titel[0], 0) + ' ' + wort(sonst.titel[1], 5) : wort('Super', 0) + ' ' + wort('Jackpot', 5)) + '</h2><p>' + (sonst ? sonst.text : probe ? 'Nur zum Anschauen, ohne Gewinn.' : 'Alle Felder waren richtig!') + '</p>');
    RL.ton('jackpot');
    const summe = el('p', 'jackpot-summe'), knopf = el('button', 'knopf', sonst ? 'Weiter' : probe ? 'Schließen' : 'Einsammeln');
    mitte.append(summe, knopf); wurzel.append(leinwand, mitte); document.body.append(wurzel);

    let b, h;
    const messen = () => {
      const p = Math.max(2, Math.round((innerWidth + innerHeight) / 700));
      b = leinwand.width = Math.ceil(innerWidth / p); h = leinwand.height = Math.ceil(innerHeight / p);
      leinwand.style.width = b * p + 'px'; leinwand.style.height = h * p + 'px';
    };
    messen();

    const bilder = steinBilder(), sterne = [], funken = [];
    const anzahl = Math.max(45, Math.min(130, Math.round(b * h / 900)));
    // Erst fliegen alle Diamanten aus der Mitte auseinander, dann regnen sie
    const regen = Array.from({ length: anzahl }, () => { const a = zufall(0, TAU), v = Math.sqrt(zufall(.02, 1)); return { x: b / 2, y: h * .46, vx: Math.cos(a) * v * b / 24, vy: Math.sin(a) * v * h / 22, fall: zufall(.25, .75), d: zufall(0, STUFEN), dv: zufall(-.16, .16) }; });
    let t = 0;
    const kreuz = (X, Y, g, c) => { x.fillStyle = c; x.fillRect(X - g, Y, 2 * g + 1, 1); x.fillRect(X, Y - g, 1, 2 * g + 1); };
    function schritt() {
      t++;
      for (const s of regen) {
        s.vx *= .93; s.vy = s.vy * .93 + s.fall * .07; s.x += s.vx + Math.sin((t + s.d * 9) / 40) * .08; s.y += s.vy; s.d += s.dv;
        if (s.y > h + 10) { s.y = -10; s.x = zufall(0, b); }
        if (s.x < -10) s.x = b + 9; else if (s.x > b + 10) s.x = -9;
      }
      if (t % 7 === 1 && sterne.length < 18) { // Goldstern oder Goldkugel schießt aus dem Schriftzug nach außen
        const a = zufall(0, TAU), v = zufall(1, 2.1) * Math.min(b, h) / 160;
        sterne.push({ x: b / 2 + Math.cos(a) * b * .16, y: h * .42 + Math.sin(a) * h * .08, vx: Math.cos(a) * v * Math.max(1, b / h), vy: Math.sin(a) * v, t: 0, ende: zufall(45, 80), kugel: Math.random() < .25 });
      }
      for (const s of sterne) {
        s.t++; s.x += s.vx; s.y += s.vy; s.vx *= .985; s.vy *= .985;
        if (s.t % 2 && !s.kugel) funken.push({ x: s.x + zufall(-1.5, 1.5), y: s.y + zufall(-1.5, 1.5), vx: 0, vy: 0, t: 26, g: 0 });
        if (s.t >= s.ende) for (let i = 0; i < (s.kugel ? 12 : 6); i++) { const a = i / (s.kugel ? 12 : 6) * TAU; funken.push({ x: s.x, y: s.y, vx: Math.cos(a) * .9, vy: Math.sin(a) * .9, t: 24, g: 1 }); }
      }
      for (let i = sterne.length; i--;) if (sterne[i].t >= sterne[i].ende) sterne.splice(i, 1);
      for (const f of funken) { f.t--; f.x += f.vx; f.y += f.vy; }
      for (let i = funken.length; i--;) if (funken[i].t <= 0) funken.splice(i, 1);
    }
    function malen() {
      x.clearRect(0, 0, b, h);
      for (const s of regen) x.drawImage(bilder[((Math.floor(s.d) % STUFEN) + STUFEN) % STUFEN], Math.round(s.x) - 9, Math.round(s.y) - 9);
      for (const f of funken) { const X = Math.round(f.x), Y = Math.round(f.y); if (f.g && f.t > 10) kreuz(X, Y, 1, '#ffdf7a'); else { x.fillStyle = f.t > 12 ? '#ffd257' : '#c9962c'; x.fillRect(X, Y, 1, 1); } }
      for (const s of sterne) {
        const X = Math.round(s.x), Y = Math.round(s.y);
        if (s.kugel) { const g = Math.min(5, 1 + s.t / 7); x.fillStyle = '#f0bd45'; for (let i = -5; i <= 5; i++) { const w = Math.floor(Math.sqrt(Math.max(0, g * g - i * i))); if (Math.abs(i) <= g) x.fillRect(X - w, Y + i, 2 * w + 1, 1); } }
        else { kreuz(X, Y, s.t % 14 < 7 ? 5 : 4, '#f2b632'); x.fillStyle = '#ffd766'; x.fillRect(X - 1, Y - 1, 3, 3); x.fillStyle = '#fffbe0'; x.fillRect(X, Y, 1, 1); }
      }
    }

    const zahl = n => '+' + Math.round(n).toLocaleString('de-DE') + ' Taler';
    let laeuft = 0, zuletzt = 0, rest = 0;
    function bild(jetzt) {
      laeuft = requestAnimationFrame(bild);
      rest = Math.min(5, rest + (zuletzt ? (jetzt - zuletzt) / 16.67 : 1)); zuletzt = jetzt;
      for (; rest >= 1; rest--) schritt();
      malen();
      if (!probe && !sonst) summe.textContent = zahl(betrag * Math.min(1, Math.max(0, (t - 50) / 60)));
    }
    if (ruhig) { for (let i = 0; i < 170; i++) schritt(); malen(); } else laeuft = requestAnimationFrame(bild);
    if (!probe && !sonst) summe.textContent = zahl(ruhig ? betrag : 0);

    // Kurz warten, damit niemand den Bildschirm aus Versehen wegtippt
    let bereit = false; setTimeout(() => { bereit = true; wurzel.classList.add('bereit'); }, ruhig ? 0 : 900);
    const zu = () => {
      if (!bereit || offen !== wurzel) return;
      cancelAnimationFrame(laeuft); removeEventListener('resize', messen); wurzel.remove(); offen = null;
      if (danach) danach(); else if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true });
    };
    knopf.addEventListener('click', zu); addEventListener('resize', messen);
    wurzel.addEventListener('pointerdown', e => { if (e.target !== knopf) e.preventDefault(); });
    wurzel.zu = zu; wurzel.knopf = knopf; offen = wurzel; knopf.focus({ preventScroll: true });
  }

  // Solange der Jackpot läuft, bekommt das Spiel dahinter keine Tasten
  addEventListener('keydown', e => {
    if (!offen) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') offen.zu();
    if (e.key === 'Tab' || e.repeat) { e.preventDefault(); offen.knopf.focus({ preventScroll: true }); }
  }, true);

  RL.jackpot = zeigen;

  // Zum Testen: fünfmal schnell auf die Taler tippen zeigt den Bildschirm ohne Gewinn
  let tipps = [];
  document.getElementById('taler').addEventListener('click', () => { const n = performance.now(); tipps = tipps.filter(z => n - z < 2000).concat(n); if (tipps.length >= 5) { tipps = []; zeigen(0, null, true); } });
})();
