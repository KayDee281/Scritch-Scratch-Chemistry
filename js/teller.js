/* Teller waschen: der kostenlose Nebenjob. Hier verdient man immer wieder Taler, auch wenn man bei null steht.
   Zeichnung nach Vorlage des Nutzers, Essensreste jedes Mal neu gewürfelt. Maße in Rasterpunkten mal --s. */
(function () {
  'use strict';
  const G = 128, M = 64, SCHWAMM = 9, SAUBER = .94;
  const tisch = document.getElementById('tisch');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html !== undefined) e.innerHTML = html; return e; };
  const leinwand = klasse => { const c = el('canvas', klasse); c.width = c.height = G; return c; };
  const schatten = (x, y) => Math.hypot(x - M, y - M) < 51 && Math.hypot(x - M + 3, y - M - 3) > 50;
  let t = null, zug = null;
  const tasten = new Set();

  function porzellan(c) {
    const r = PIXEL.Raster(G, G);
    r.oval(M, M, 63.5, 63.5, '#2a2850').oval(M, M, 62.6, 62.6, '#f5f0e4');
    r.wo((x, y) => { const d = Math.hypot(x - M, y - M); return d > 55 && d < 59.5; }, '#dfe6f5');
    r.wo((x, y) => { const d = Math.hypot(x - M, y - M); return d > 55 && d < 59.5 && (Math.floor(x) + Math.floor(y)) % 2; }, '#3f66c4');
    r.wo((x, y) => schatten(x, y), '#d3dadb');
    r.wo((x, y) => { const d = Math.hypot(x - M, y - M), a = Math.atan2(y - M, x - M); return d > 51.5 && d < 53 && a > 1.7 && a < 3; }, '#ffffff');
    const k = c.getContext('2d');
    r.f.forEach((f, i) => { if (f) { k.fillStyle = f; k.fillRect(i % G, Math.floor(i / G), 1, 1); } });
    return c;
  }

  // Essensreste: Farbe je Rasterpunkt oder null
  function essensreste() {
    const r = PIXEL.Raster(G, G), z = (a, b) => a + Math.random() * (b - a);
    const fleck = (f, weit) => { const a = z(0, 7), d = Math.sqrt(Math.random()) * weit; r.oval(M + d * Math.cos(a), M + d * Math.sin(a), z(7, 9), z(7, 9.5), f); };
    for (let i = 0; i < 26; i++) fleck('#f0c4aa', 44);
    for (let i = 0; i < 14; i++) fleck('#e9c48e', 42);
    for (let i = 0; i < 3; i++) { // Nudeln
      let x = z(35, 93), y = z(35, 93), a = z(0, 7), k = 0;
      for (let n = 0; n < 75; n++) { k = Math.max(-.16, Math.min(.16, k + z(-.05, .05))); a += k; if (Math.hypot(x - M, y - M) > 44) a += .35; x += Math.cos(a); y += Math.sin(a); r.oval(x, y, 1.2, 1.2, '#f6e6a2'); }
    }
    for (let i = 0; i < 13; i++) { // Krümel
      const f = i % 2 ? '#b87455' : '#d18f45', a = z(0, 7), d = z(5, 42); let x = M + d * Math.cos(a), y = M + d * Math.sin(a);
      for (let n = 0; n < 5; n++) { r.oval(x, y, 1.3, 1.1, f); x += z(-2, 2); y += z(-1.6, 1.6); }
    }
    return r.wo((x, y) => Math.hypot(x - M, y - M) > 54, null).f;
  }

  function neuerTeller() {
    t.reste = essensreste(); t.voll = t.reste.filter(Boolean).length; t.weg = 0; t.fertig = false; t.schaum = [];
    t.wurzel.classList.remove('neu'); void t.wurzel.offsetWidth; t.wurzel.classList.add('neu');
    zeichnen();
  }

  function zeichnen() {
    const k = t.dreck.getContext('2d'); k.clearRect(0, 0, G, G);
    t.reste.forEach((f, i) => { if (f) { const x = i % G, y = Math.floor(i / G); k.fillStyle = f; k.fillRect(x, y, 1, 1); if (schatten(x + .5, y + .5)) { k.fillStyle = 'rgba(120,70,40,.2)'; k.fillRect(x, y, 1, 1); } } });
    t.schaum.forEach(b => { k.fillStyle = b.c; k.fillRect(Math.round(b.x), Math.round(b.y), b.g, b.g); });
  }

  function wischen(x0, y0, x1, y1) {
    if (!t || t.fertig) return;
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3)); let etwas = 0;
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
      for (let y = Math.max(0, Math.floor(cy - SCHWAMM)); y < Math.min(G, cy + SCHWAMM); y++) for (let x = Math.max(0, Math.floor(cx - SCHWAMM)); x < Math.min(G, cx + SCHWAMM); x++) {
        if (!t.reste[y * G + x] || Math.hypot(x + .5 - cx, y + .5 - cy) > SCHWAMM - Math.random()) continue;
        t.reste[y * G + x] = null; etwas++;
        if (!ruhig && Math.random() < .03 && t.schaum.length < 60) t.schaum.push({ x, y, g: Math.random() < .3 ? 2 : 1, t: 14 + Math.random() * 14, c: Math.random() < .5 ? '#ffffff' : '#bfe3f7' });
      }
    }
    if (!etwas) return;
    t.weg += etwas;
    if (t.weg / t.voll >= SAUBER) fertig();
    zeichnen(); anstossen();
  }

  function fertig() {
    t.fertig = true; t.reste.fill(null);
    STAND.tellerFertig(REGELN.TELLER);
    const zahl = el('div', 'flug gut', '+' + REGELN.TELLER); zahl.style.setProperty('--x', M); zahl.style.setProperty('--y', M);
    t.wurzel.append(zahl); setTimeout(() => zahl.remove(), 1800);
    info(); const dieser = t;
    setTimeout(() => { if (t === dieser) neuerTeller(); }, 900);
  }

  function info(text) {
    const reicht = STAND.stand.taler >= REGELN.stufe(0).preis;
    t.info.innerHTML = '<h2>Teller waschen</h2><p>' + (text || (reicht ? 'Du hast genug für ein Los!' : 'Macht nicht reich, ist aber ehrliche Arbeit.')) + '</p><p>Sauberer Teller: <b>+' + REGELN.TELLER + '</b></p>';
  }

  // ---------- Bewegung ----------
  let laeuft = false;
  function anstossen() { if (!laeuft) { laeuft = true; requestAnimationFrame(bild); } }
  function bild() {
    laeuft = false; if (!t) return;
    if (tasten.size) {
      const v = 2.4, x = Math.min(G - 6, Math.max(6, t.x + (tasten.has('ArrowRight') - tasten.has('ArrowLeft')) * v)), y = Math.min(G - 6, Math.max(6, t.y + (tasten.has('ArrowDown') - tasten.has('ArrowUp')) * v));
      if (tasten.has(' ')) wischen(t.x, t.y, x, y);
      setzen(x, y);
    }
    if (t.schaum.length) { t.schaum.forEach(b => { b.t--; b.y -= .15; }); t.schaum = t.schaum.filter(b => b.t > 0); zeichnen(); }
    if (tasten.size || t.schaum.length) anstossen();
  }
  function setzen(x, y) { t.x = x; t.y = y; t.schwamm.style.setProperty('--x', x); t.schwamm.style.setProperty('--y', y); }

  const ort = e => { const r = t.dreck.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * G, (e.clientY - r.top) / r.height * G]; };
  tisch.addEventListener('pointerdown', e => {
    if (!t || zug !== null || e.button || !t.wurzel.contains(e.target)) return;
    e.preventDefault(); t.wurzel.focus({ preventScroll: true }); t.wurzel.setPointerCapture(e.pointerId); zug = e.pointerId;
    const [x, y] = ort(e); setzen(x, y); wischen(x, y, x, y);
  });
  tisch.addEventListener('pointermove', e => {
    if (!t || (zug !== null ? e.pointerId !== zug : !t.wurzel.contains(e.target))) return;
    const [x, y] = ort(e), a = t.x, b = t.y; setzen(x, y); if (zug !== null) wischen(a, b, x, y);
  });
  ['pointerup', 'pointercancel'].forEach(n => tisch.addEventListener(n, e => { if (e.pointerId === zug) zug = null; }));

  const BEWEGEN = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '];
  addEventListener('keydown', e => {
    if (!t || e.ctrlKey || e.metaKey || e.altKey || !BEWEGEN.includes(e.key) || (document.activeElement !== t.wurzel && document.activeElement !== document.body)) return;
    e.preventDefault(); tasten.add(e.key); anstossen();
  });
  addEventListener('keyup', e => tasten.delete(e.key));
  addEventListener('blur', () => tasten.clear());

  function groesse() {
    if (!t) return;
    const r = tisch.getBoundingClientRect(), hoch = innerHeight >= innerWidth;
    const g = hoch ? Math.min(r.width - 8, r.height - 84) : Math.min(r.height - 8, r.width * .64);
    t.wurzel.style.setProperty('--s', g / G + 'px');
    t.wurzel.style.left = (hoch ? (r.width - g) / 2 : (r.width * .7 - g) / 2) + 'px';
    t.wurzel.style.top = (hoch ? r.height - g - 4 : (r.height - g) / 2) + 'px';
  }
  addEventListener('resize', () => requestAnimationFrame(groesse));

  RL.teller = {
    aktiv: () => !!t,
    start() {
      if (t) { t.wurzel.focus({ preventScroll: true }); return; }
      const wurzel = el('div', 'spueltisch'); wurzel.tabIndex = 0;
      wurzel.setAttribute('role', 'group'); wurzel.setAttribute('aria-label', 'Schmutziger Teller. Pfeiltasten bewegen den Schwamm, Leertaste wischt.');
      const schwamm = PIXEL.bild('schwamm'); schwamm.classList.add('zeiger');
      t = { wurzel, schwamm, dreck: leinwand('dreck'), info: el('div', 'teller-info') };
      t.info.setAttribute('role', 'status');
      wurzel.append(porzellan(leinwand('porzellan')), t.dreck, schwamm);
      tisch.append(wurzel, t.info);
      setzen(98, 100); info(); groesse(); neuerTeller();
      wurzel.focus({ preventScroll: true });
    },
    tipp() { info('Mit dem Schwamm über alle Reste wischen, dann kommt der nächste.'); },
    weg() { if (t) { t.wurzel.remove(); t.info.remove(); t = null; zug = null; tasten.clear(); } }
  };
})();
