/* Los: liegt auf dem Tisch, wird gerubbelt, gewertet, per Telefon erklärt und im Mülleimer entsorgt.
   Alle Maße in Rasterpunkten. --s ist die Größe eines Rasterpunkts auf dem Bildschirm. */
(function () {
  'use strict';
  const B = 120, H = 160, MUENZE = 5;
  const FARBE = {
    H: ['#ffffff', '#c9ced6'], O: ['#ec5145', '#a92920'], C: ['#50505e', '#2a2a34'], N: ['#5a86ea', '#2f55ad'], S: ['#f4e04a', '#c0a51c'], P: ['#ff9a3d', '#c7641a'],
    F: ['#c9f27a', '#8dbb3a'], Cl: ['#62c97d', '#2f8a4a'], Br: ['#b5502f', '#75301a'], I: ['#8a4aa8', '#582a70'],
    Na: ['#b190ee', '#7a57bd'], K: ['#d78ae6', '#9a52ab'], Mg: ['#f3b98a', '#bd7f50'], Ca: ['#8fc4d6', '#548da1'], Al: ['#cfd6e2', '#939db0'],
    Fe: ['#b4bcc6', '#7c8590'], Cu: ['#e08a55', '#a4562a'], Zn: ['#a3b0c9', '#6b7894'], Au: ['#ffd34d', '#cf8f17'], Ag: ['#e8edf2', '#a9b4bf'],
    Pb: ['#737a8c', '#474d5e'], Sn: ['#c4c2b4', '#8b8978'], Ni: ['#b9c4a8', '#7f8c6c'], Co: ['#6d8fd0', '#40609c'], Ti: ['#a9a4b8', '#726c84'], Si: ['#8b7f6e', '#5a5044'],
    He: ['#ffe3ec', '#e0a3b8'], Ne: ['#ff9d8a', '#d4604c'], Ar: ['#8ee0e6', '#4ba5ad']
  };
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const tisch = document.getElementById('tisch');
  const eimer = document.querySelector('.d-eimer');
  const el = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html !== undefined) e.innerHTML = html; return e; };
  let los = null, zettel = null;

  function malen(r, c) {
    const x = c.getContext('2d'); c.width = r.b; c.height = r.h;
    r.f.forEach((f, i) => { if (f) { x.fillStyle = f; x.fillRect(i % r.b, Math.floor(i / r.b), 1, 1); } });
    return c;
  }

  // Papier mit Zickzackrand, Motiv und den Molekülen in den Feldern
  function papier(art, felder) {
    let s = 7; const zufall = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const r = PIXEL.Raster(B, H);
    const R = art.radius;
    art.zeichnen(r, zufall);
    felder.forEach(({ x, y, ding }) => {
      r.oval(x, y, R + 1.5, R + 1.5, '#2b1a10').oval(x, y, R, R, '#f0e3c6').wo((X, Y, c) => c === '#f0e3c6' && Math.hypot(X - x, Y - y) < R && Math.hypot(X - x - 1, Y - y - 2) > R - .5, '#d3c19b');
      (ding.kugeln || []).forEach(([e, dx, dy, radius]) => {
        const g = radius || (e === 'H' ? 3.4 : 4.8), X = x + dx, Y = y - 4 + dy;
        r.oval(X, Y, g + 1, g + 1, '#231c22').oval(X, Y, g, g, FARBE[e][1]).oval(X - .7, Y - .7, g - 1, g - 1, FARBE[e][0]).punkt(Math.floor(X - g * .4), Math.floor(Y - g * .4), '#ffffff');
      });
    });
    // Rand und Zacken
    r.wo((x, y) => x < 1 || x > B - 1, '#2b1a10');
    for (let x = 0; x < B; x++) {
      const z = Math.abs(x % 6 - 3);
      for (let y = 0; y <= z; y++) { const c = y === z ? '#2b1a10' : null; r.punkt(x, y, c).punkt(x, H - 1 - y, c); }
    }
    return malen(r, el('canvas', 'papier'));
  }

  function groesse() {
    if (!los) return;
    const t = tisch.getBoundingClientRect(), hoch = innerHeight >= innerWidth, dpr = devicePixelRatio || 1;
    const klein = innerHeight < (hoch ? 640 : 480); // wenig Platz: das Los darf über die Tischkante ragen
    const platzH = klein ? (hoch ? t.height + 8 : innerHeight - 10) : t.height - (hoch ? 30 : 12);
    const s0 = Math.min((t.width - 8) / B, platzH / H, 6), s = dpr > 1 ? s0 : Math.floor(s0 * 2) / 2;
    los.wurzel.style.setProperty('--s', s + 'px');
    los.wurzel.style.left = (t.width - B * s) / 2 + 'px';
    los.wurzel.style.top = (hoch && !klein ? t.height - H * s - 4 : (t.height - H * s) / 2) + 'px';
  }

  function hinweis(html) { los.text.innerHTML = html; }

  const zahl = n => n.toLocaleString('de-DE'), mitZeichen = n => (n > 0 ? '+' : n < 0 ? '−' : '') + zahl(Math.abs(n));
  const stufeVon = id => REGELN.stufe(RL.themen.findIndex(t => t.id === id));
  const spuelen = ['Teller waschen', () => { notizWeg(); RL.teller.start(); }];
  const kaufKnopf = (id, text) => [text + ' (' + zahl(stufeVon(id).preis) + ' Taler)', () => waehlen(id)];

  // Los in der Leiste angetippt: freischalten, kaufen oder sagen, was fehlt
  function waehlen(id) {
    const art = LOSE[id], s = stufeVon(id), taler = STAND.stand.taler;
    if (los) { if (los.id !== id) hinweis('Auf dem Tisch liegt schon ein Los. Rubbel es fertig oder wirf es in den <b>Mülleimer</b>.'); los.wurzel.focus(); return; }
    RL.teller.weg();
    const fehlt = n => '<p>Dir fehlen noch <b>' + zahl(n - taler) + ' Taler</b>.</p>';
    if (s.frei && !STAND.istFrei(id)) {
      const kopf = '<h2>' + art.titel + '</h2><p>Freischalten kostet einmal <b>' + zahl(s.frei) + ' Taler</b>. Danach kostet jedes Los ' + zahl(s.preis) + ' Taler, und ein richtiges Feld bringt ' + zahl(s.richtig) + '.</p>';
      if (taler < s.frei) return notiz(kopf + fehlt(s.frei), [spuelen]);
      return notiz(kopf, [['Freischalten', () => {
        STAND.freischalten(id, s.frei);
        const reicht = STAND.stand.taler >= s.preis;
        notiz('<h2>' + art.titel + ' ist frei!</h2>' + (reicht ? '' : '<p>Für das erste Los brauchst du noch ' + zahl(s.preis - STAND.stand.taler) + ' Taler.</p>'), [reicht ? kaufKnopf(id, 'Los kaufen') : spuelen]);
      }]]);
    }
    if (taler < s.preis) return notiz('<h2>Zu wenig Taler</h2><p>Dieses Los kostet ' + zahl(s.preis) + ' Taler.</p>' + fehlt(s.preis), [spuelen]);
    STAND.kaufen(s.preis); auflegen(id, s);
  }

  function auflegen(id, stufe) {
    const art = LOSE[id];
    notizWeg();

    const dinge = REGELN.zusammenstellen(art.dinge, STAND.gesehen(id), art.plaetze.length);
    STAND.merken(id, dinge.map(d => d.f));
    const felder = art.plaetze.map(([x, y], i) => ({ x, y, ding: dinge[i], offen: false, voll: 0, weg: 0 }));

    const wurzel = el('div', 'rubbellos'); wurzel.tabIndex = 0;
    for (const k in art.stil) wurzel.style.setProperty(k, art.stil[k]);
    wurzel.setAttribute('role', 'group');
    wurzel.setAttribute('aria-label', art.titel + '. ' + art.aufgabe + ' Pfeiltasten bewegen die Münze, Leertaste rubbelt, T ruft an, M wirft das Los weg.');
    wurzel.append(papier(art, felder), el('div', 'los-titel', art.titel), el('div', 'los-aufgabe', art.aufgabe));
    felder.forEach(f => { f.schild = f.ding.symbol ? el('div', 'los-formel paar', `<b>${f.ding.symbol}</b><span>${f.ding.name}</span>`) : el('div', 'los-formel', RL.formel(f.ding.f)); f.schild.dataset.f = f.ding.f; f.schild.style.setProperty('--x', f.x); f.schild.style.setProperty('--y', f.y); wurzel.append(f.schild); });
    const folie = el('canvas', 'folie'); folie.width = B; folie.height = H;
    const text = el('div', 'los-text'); text.setAttribute('role', 'status');
    const muenze = PIXEL.bild('muenze'); muenze.classList.add('zeiger'); muenze.hidden = true;
    wurzel.append(folie, text, muenze);
    tisch.append(wurzel);

    los = { id, art, stufe, basis: STAND.stand.taler, felder, wurzel, folie, text, muenze, ctx: folie.getContext('2d'), maske: new Uint8Array(B * H), kruemel: [], gewinn: 0, mx: 60, my: 95 };
    const RADIUS = art.radius;
    felder.forEach((f, i) => {
      for (let y = f.y - RADIUS; y < f.y + RADIUS; y++) for (let x = f.x - RADIUS; x < f.x + RADIUS; x++)
        if (Math.hypot(x + .5 - f.x, y + .5 - f.y) <= RADIUS) { los.maske[y * B + x] = i + 1; f.voll++; }
    });
    hinweis('Rubbel ein Feld <b>an</b> und schau, was drunter ist. Richtig? Ganz frei rubbeln! Falsch? Stehen lassen.');
    groesse(); folieZeichnen();
    eimer.disabled = false;
    wurzel.focus({ preventScroll: true });
  }

  function folieZeichnen() {
    const { ctx, maske, kruemel } = los;
    ctx.clearRect(0, 0, B, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      const m = maske[y * B + x]; if (!m) continue;
      const f = los.felder[m - 1], d = Math.hypot(x + .5 - f.x, y + .5 - f.y), s = (x + y * 1.4) % 13;
      ctx.fillStyle = d > los.art.radius - 1.2 ? '#7f93a3' : s < 3 ? '#d9e6ee' : s < 4.5 ? '#c2d3de' : '#a5b9c7';
      ctx.fillRect(x, y, 1, 1);
    }
    kruemel.forEach(k => { ctx.fillStyle = k.c; ctx.fillRect(Math.round(k.x), Math.round(k.y), 1, 1); });
  }

  // ---------- Rubbeln ----------
  function rubbeln(x0, y0, x1, y1) {
    if (!los) return;
    const { maske, felder } = los, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)); let etwas = false;
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
      for (let y = Math.max(0, Math.floor(cy - MUENZE)); y < Math.min(H, cy + MUENZE + 1); y++) for (let x = Math.max(0, Math.floor(cx - MUENZE)); x < Math.min(B, cx + MUENZE + 1); x++) {
        const m = maske[y * B + x];
        if (!m || Math.hypot(x + .5 - cx, y + .5 - cy) > MUENZE - Math.random() * 1.6) continue;
        maske[y * B + x] = 0; felder[m - 1].weg++; etwas = true;
        if (!ruhig && Math.random() < .12 && los.kruemel.length < 90) los.kruemel.push({ x, y, vx: Math.random() * 1.6 - .8, vy: -Math.random(), t: 26, c: Math.random() < .5 ? '#d9e6ee' : '#8ba0af' });
      }
    }
    if (!etwas) return;
    STAND.pfandWeg();
    felder.forEach((f, i) => { if (!f.offen && REGELN.istFrei(f.weg, f.voll)) aufdecken(f, i + 1); });
    if (los) { folieZeichnen(); anstossen(); }
  }

  /* Fehler und Treffer eines Loses werden zusammengezählt, auch wenn das Guthaben gerade bei 0 steht.
     Sonst wären Fehler für alle umsonst, die ihr letztes Geld in das Los gesteckt haben. */
  function buchen(l, n) { l.gewinn += n; STAND.taler(Math.max(0, l.basis + l.gewinn) - STAND.stand.taler); }

  function aufdecken(f, nr) {
    f.offen = true;
    for (let i = 0; i < los.maske.length; i++) if (los.maske[i] === nr) los.maske[i] = 0;
    const gut = f.ding.gut, plus = REGELN.punkte(f.ding, los.stufe);
    buchen(los, plus);
    const flug = el('div', 'flug ' + (gut ? 'gut' : 'schlecht'), mitZeichen(plus));
    flug.style.setProperty('--x', f.x); flug.style.setProperty('--y', f.y);
    los.wurzel.append(flug); setTimeout(() => flug.remove(), 1800);
    hinweis(RL.fmt(f.ding.text));
    if (los.felder.every(x => x.offen)) setTimeout(wegwerfen, 2200);
  }

  // Krümel und Tastatursteuerung laufen nur, solange nötig
  const tasten = new Set(); let laeuft = false;
  function anstossen() { if (!laeuft) { laeuft = true; requestAnimationFrame(bild); } }
  function bild() {
    laeuft = false; if (!los) return;
    if (tasten.size) {
      const v = 1.7, dx = (tasten.has('ArrowRight') - tasten.has('ArrowLeft')) * v, dy = (tasten.has('ArrowDown') - tasten.has('ArrowUp')) * v;
      const x = Math.min(B - 4, Math.max(4, los.mx + dx)), y = Math.min(H - 4, Math.max(4, los.my + dy));
      if (tasten.has(' ')) rubbeln(los.mx, los.my, x, y);
      if (!los) return;
      los.mx = x; los.my = y; muenzeSetzen();
    }
    if (los.kruemel.length) {
      los.kruemel.forEach(k => { k.x += k.vx; k.y += k.vy; k.vy += .14; k.t--; });
      los.kruemel = los.kruemel.filter(k => k.t > 0); folieZeichnen();
    }
    if (tasten.size || los.kruemel.length) anstossen();
  }
  function muenzeSetzen() { los.muenze.hidden = false; los.muenze.style.setProperty('--x', los.mx); los.muenze.style.setProperty('--y', los.my); }

  // ---------- Zeigen und Ziehen ----------
  let zug = null;
  const ort = e => { const r = los.folie.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * B, (e.clientY - r.top) / r.height * H]; };
  const ueberEimer = e => { const r = eimer.getBoundingClientRect(); return e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12; };
  tisch.addEventListener('pointerdown', e => {
    if (!los || zug || !los.wurzel.contains(e.target) || e.button) return;
    e.preventDefault(); los.wurzel.focus({ preventScroll: true });
    los.wurzel.setPointerCapture(e.pointerId);
    const [x, y] = ort(e), feld = los.felder.some(f => Math.hypot(x - f.x, y - f.y) < los.art.radius + 3);
    zug = { id: e.pointerId, rubbelt: feld, x, y, sx: e.clientX, sy: e.clientY };
    if (feld) rubbeln(x, y, x, y);
  });
  tisch.addEventListener('pointermove', e => {
    if (!zug || e.pointerId !== zug.id || !los) return;
    if (zug.rubbelt) { const [x, y] = ort(e); rubbeln(zug.x, zug.y, x, y); zug.x = x; zug.y = y; if (los) { los.mx = x; los.my = y; los.muenze.hidden = true; } return; }
    los.wurzel.classList.add('gezogen');
    los.wurzel.style.transform = `translate(${e.clientX - zug.sx}px, ${e.clientY - zug.sy}px) rotate(-2deg)`;
    eimer.classList.toggle('ziel', ueberEimer(e));
  });
  const loslassen = e => {
    if (!zug || e.pointerId !== zug.id) return;
    const z = zug; zug = null; eimer.classList.remove('ziel');
    if (!los || z.rubbelt) return;
    los.wurzel.classList.remove('gezogen');
    if (e.type === 'pointerup' && ueberEimer(e)) wegwerfen(); else los.wurzel.style.transform = '';
  };
  tisch.addEventListener('pointerup', loslassen);
  tisch.addEventListener('pointercancel', loslassen);

  // ---------- Telefon ----------
  function anrufen() {
    if (los) hinweis('<b>Ring, ring!</b> ' + RL.fmt(los.art.tipp));
    else if (RL.teller.aktiv()) RL.teller.tipp();
    else notiz('<h2>Hallo?</h2><p>Leg erst ein Los auf den Tisch. Dann gebe ich dir einen Tipp.</p>');
  }

  // ---------- Mülleimer und Abrechnung ----------
  function wegwerfen() {
    if (!los) return;
    const l = los, a = l.wurzel.getBoundingClientRect(), z = eimer.getBoundingClientRect();
    const { verpasst, perfekt, extra } = REGELN.abrechnen(l.felder, l.stufe);
    if (perfekt) buchen(l, extra);
    STAND.pfandWeg();
    los = null; zug = null; tasten.clear(); eimer.disabled = true;
    l.wurzel.classList.add('fliegt');
    l.wurzel.style.transform = `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height * .15 - a.top - a.height / 2}px) rotate(25deg) scale(.08)`;
    l.wurzel.addEventListener('transitionend', () => l.wurzel.remove(), { once: true });
    setTimeout(() => l.wurzel.remove(), 700);
    const rekord = STAND.losFertig(l.gewinn);
    notiz('<h2>' + (perfekt ? 'Perfekt!' : verpasst.length ? 'Da war noch was!' : 'Geschafft!') + '</h2>'
      + '<p class="summe">' + (l.gewinn ? mitZeichen(l.gewinn) : '0') + ' Taler</p><p class="rekord">Das Los hat ' + zahl(l.stufe.preis) + ' gekostet.</p>'
      + (perfekt ? '<p>Alle ' + l.art.gesucht + ' gefunden, kein Fehler. Dafür gibt es ' + zahl(extra) + ' Taler extra.</p>' : '')
      + (verpasst.length ? '<p>Übersehen:</p><ul>' + verpasst.map(f => '<li>' + RL.fmt(f.ding.text) + '</li>').join('') + '</ul>' : '')
      + '<p class="rekord">' + (rekord ? 'Neuer Rekord für ein Los!' : 'Bestes Los: ' + zahl(STAND.stand.bestesLos) + ' Taler') + '</p>',
      [STAND.stand.taler >= l.stufe.preis ? kaufKnopf(l.id, 'Neues Los') : spuelen]);
  }

  function notizWeg() { if (zettel) { zettel.remove(); zettel = null; } }
  function notiz(html, knoepfe = []) {
    notizWeg();
    zettel = el('div', 'zettel', html);
    knoepfe.forEach(([text, tun]) => { const k = el('button', 'knopf', text); k.addEventListener('click', tun); zettel.append(k); });
    zettel.setAttribute('role', 'status');
    tisch.append(zettel);
    const k = zettel.querySelector('button'); if (k) k.focus({ preventScroll: true });
  }

  // ---------- Tastatur ----------
  const BEWEGEN = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '];
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.key.toLowerCase();
    if (t === 't' && !e.repeat) return anrufen();
    if (!los) return;
    if (t === 'm' && !e.repeat) return wegwerfen();
    if (!BEWEGEN.includes(e.key) || (document.activeElement !== los.wurzel && document.activeElement !== document.body)) return;
    e.preventDefault(); tasten.add(e.key); muenzeSetzen(); anstossen();
  });
  addEventListener('keyup', e => tasten.delete(e.key));
  addEventListener('blur', () => tasten.clear());
  addEventListener('resize', () => requestAnimationFrame(groesse));

  document.querySelector('.d-telefon').addEventListener('click', anrufen);
  eimer.addEventListener('click', wegwerfen);
  eimer.disabled = true;
  if (STAND.stand.taler >= REGELN.stufe(0).preis) notiz('<h1>Scritch Scratch Chemistry</h1><p>Such dir ein Los aus und tippe darauf. Dann liegt es auf dem Tisch.</p>');
  else notiz('<h1>Scritch Scratch Chemistry</h1><p>Deine Kasse ist leer. Wasch ein paar Teller, dann kannst du dir ein Los kaufen.</p>', [spuelen]);
  RL.losWaehlen = waehlen;
  RL.tellerWaehlen = () => { if (los) hinweis('Erst das Los fertig rubbeln oder in den <b>Mülleimer</b> werfen, dann geht’s ans Spülen.'); else spuelen[1](); };
})();
