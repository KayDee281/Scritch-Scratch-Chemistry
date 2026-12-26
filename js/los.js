/* Los: liegt auf dem Tisch, wird gerubbelt, gewertet, per Telefon erklärt und im Mülleimer entsorgt.
   Alle Maße in Rasterpunkten. --s ist die Größe eines Rasterpunkts auf dem Bildschirm. */
(function () {
  'use strict';
  const B = 120, H = 160;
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
  const HOECHSTENS = 6; // Lose auf dem Tisch
  let los = null, zettel = null, schuld = 0;
  const stapel = []; // alle Lose auf dem Tisch, auch das gerade große (los)

  const { abstand, kasten } = REGELN;

  function malen(r, c) {
    const x = c.getContext('2d'); c.width = r.b; c.height = r.h;
    r.f.forEach((f, i) => { if (f) { x.fillStyle = f; x.fillRect(i % r.b, Math.floor(i / r.b), 1, 1); } });
    return c;
  }

  // Papier mit Zickzackrand, Motiv und den Molekülen in den Feldern
  function papier(art, felder) {
    let s = 7; const zufall = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const r = PIXEL.Raster(B, H), [innen, schatten] = art.feld || ['#f0e3c6', '#d3c19b'];
    const um = (i, test, c) => { const [a, b, x, y] = kasten(art, i); r.im(a - 2, b - 2, x + 2, y + 2, test, c); };
    art.zeichnen(r, zufall);
    felder.forEach((_, i) => um(i, (X, Y) => abstand(art, i, X, Y) <= 1.5, art.rand || '#2b1a10'));
    felder.forEach(({ x, y, ding }, i) => {
      um(i, (X, Y) => abstand(art, i, X, Y) <= 0, innen);
      um(i, (X, Y) => abstand(art, i, X, Y) < 0 && abstand(art, i, X - 1, Y - 2) > -.5, schatten);
      if (ding.male) ding.male(r, x, y);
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

  // Plätze der wartenden Lose: Mitte in Anteilen des Tisches, Drehung in Grad
  const SEITLICH = [[.1, .3, -9], [.89, .56, 8], [.12, .74, 6], [.88, .84, -7], [.2, .52, 13], [.8, .7, -12]];
  const RAND = [[.1, .3, -6], [.9, .38, 6], [.1, .48, 5], [.9, .6, -6], [.1, .66, -4], [.9, .74, 5]]; // Handy hochkant: über dem breiten Textfeld
  const OBEN = [[.38, .13, -7], [.62, .16, 6], [.09, .48, 8], [.91, .5, -9], [.09, .78, -6], [.91, .8, 7]];

  // Großes Los in die Mitte, die anderen klein drumherum
  function anordnen() {
    if (!stapel.length) return;
    const t = tisch.getBoundingClientRect(), hoch = innerHeight >= innerWidth, dpr = devicePixelRatio || 1;
    const klein = innerHeight <= (hoch ? 750 : 480); // wenig Platz: das Los darf über die Tischkante ragen
    const platzH = klein ? (hoch ? t.height + 8 : innerHeight - 10) : t.height - (hoch ? 30 : 12);
    const s0 = Math.min((t.width - (hoch ? klein ? 76 : 58 : 8)) / B, platzH / H, 6), s = dpr > 1 ? s0 : Math.floor(s0 * 2) / 2;
    const links = (t.width - B * s) / 2, oben = hoch && !klein ? t.height - H * s - 4 : (t.height - H * s) / 2;
    const plaetze = hoch && !klein && H * s < t.height * .78 ? OBEN : hoch ? RAND : SEITLICH, k = t.width * (hoch ? .21 : .16) / (B * s);
    stapel.forEach(l => {
      const st = l.wurzel.style;
      st.setProperty('--s', s + 'px'); st.left = links + 'px'; st.top = oben + 'px';
      l.mitte = [t.left + links + B * s / 2, t.top + oben + H * s / 2];
      l.wurzel.classList.toggle('klein', l !== los);
      if (l === los) { einpassen(l.text); st.transform = ''; l.lage = ''; return; }
      if (l.platz === undefined) l.platz = plaetze.findIndex((_, i) => !stapel.some(x => x !== los && x.platz === i));
      const [x, y, grad] = plaetze[l.platz], [X, Y] = l.hin || [x, y];
      l.lage = `translate(${X * t.width - links - B * s / 2}px, ${Y * t.height - oben - H * s / 2}px) rotate(${grad}deg) scale(${k})`;
      st.transform = l.lage;
    });
  }

  function aktivieren(l) {
    if (los && los !== l) { los.platz = l.platz; los.hin = l.hin; los.muenze.hidden = true; }
    l.platz = l.hin = undefined; los = l;
    tasten.clear(); notizWeg(); anordnen();
    eimer.disabled = false;
    l.wurzel.focus({ preventScroll: true });
  }

  // Text ins Textfeld, bei Bedarf etwas kleiner, damit er auch auf kleinen Handys ganz zu sehen ist
  function einpassen(t) {
    t.style.fontSize = '';
    for (let g = parseFloat(getComputedStyle(t).fontSize); t.scrollHeight > t.clientHeight + 1 && g > 8.5; g -= .5) t.style.fontSize = g + 'px';
  }
  function hinweis(html) { los.text.innerHTML = html; einpassen(los.text); }

  const zahl = n => n.toLocaleString('de-DE'), mitZeichen = n => (n > 0 ? '+' : n < 0 ? '−' : '') + zahl(Math.abs(n));
  const stufeVon = id => REGELN.stufe(RL.themen.findIndex(t => t.id === id));
  const spuelen = ['Teller waschen', () => { notizWeg(); RL.teller.start(); }];
  const kaufKnopf = (id, text, n = 1) => [text + ' (' + zahl(stufeVon(id).preis * n) + ' Taler)', () => waehlen(id, n)];
  // Liegt ein großes Los da, kommt die Nachricht auf das Los, sonst als Zettel
  const melden = (kurz, html, knoepfe) => { if (los) { hinweis(kurz); los.wurzel.focus({ preventScroll: true }); } else notiz(html, knoepfe); };
  const weiter = () => ['Nächstes Los (noch ' + stapel.length + ')', () => aktivieren(stapel[0])];

  // Los in der Leiste angetippt: freischalten, kaufen oder sagen, was fehlt. Mehrmals tippen kauft mehrere.
  function waehlen(id, n = 1) {
    const art = LOSE[id], s = stufeVon(id), taler = STAND.stand.taler, sonst = stapel.length ? weiter() : spuelen;
    RL.teller.weg();
    const fehlt = m => 'Dir fehlen noch <b>' + zahl(m - taler) + ' Taler</b>.';
    if (s.frei && !STAND.istFrei(id)) {
      const kopf = '<h2>' + art.titel + '</h2><p>Freischalten kostet einmal <b>' + zahl(s.frei) + ' Taler</b>. Danach kostet jedes Los ' + zahl(s.preis) + ' Taler, und ein richtiges Feld bringt ' + zahl(s.richtig) + '.</p>';
      const davor = RL.themen[RL.themen.findIndex(t => t.id === id) - 1].id, l = STAND.lernstand(davor), name = '<b>' + LOSE[davor].titel + '</b>';
      if (l.stufe < REGELN.FREI_AB) {
        const bereit = REGELN.bonusBereit(l), n = REGELN.fehltBisBonus(l), tun = bereit ? 'Löse dafür zuerst die Bonusaufgabe zu ' + name + '.' : 'Bring dafür zuerst ' + name + ' auf Stufe ' + REGELN.FREI_AB + '. Dir ' + (n === 1 ? 'fehlt noch 1 Treffer' : 'fehlen noch ' + n + ' Treffer') + ', dann kommt eine Bonusaufgabe.';
        const los1 = stufeVon(davor).preis <= taler ? kaufKnopf(davor, LOSE[davor].titel) : sonst;
        return melden(tun, kopf + '<p>' + tun + '</p>', [stapel.length ? weiter() : !STAND.istFrei(davor) && stufeVon(davor).frei ? sonst : bereit ? ['Bonusaufgabe', () => RL.bonusaufgabe(davor, () => waehlen(id))] : los1]);
      }
      if (taler < s.frei) return melden('<b>' + art.titel + '</b> freischalten kostet ' + zahl(s.frei) + ' Taler. ' + fehlt(s.frei), kopf + '<p>' + fehlt(s.frei) + '</p>', [sonst]);
      return melden('Mach erst dieses Los fertig, dann kannst du <b>' + art.titel + '</b> freischalten.', kopf, [['Freischalten', () => {
        STAND.freischalten(id, s.frei); RL.ton('stufe'); freiZettel(id);
      }]]);
    }
    if (stapel.length + n > HOECHSTENS) return melden('Der Tisch ist voll. Mehr als ' + HOECHSTENS + ' Lose passen nicht drauf.', '<h2>Der Tisch ist voll</h2><p>Mehr als ' + HOECHSTENS + ' Lose passen nicht drauf.</p>', [sonst]);
    if (taler < s.preis * n) return melden('Zu wenig Taler für noch ein Los. ' + fehlt(s.preis * n), '<h2>Zu wenig Taler</h2><p>Dieses Los kostet ' + zahl(s.preis) + ' Taler.</p><p>' + fehlt(s.preis) + '</p>', [sonst]);
    for (let i = 0; i < n; i++) { STAND.kaufen(s.preis); auflegen(id, s); }
    if (los) anordnen(); else aktivieren(stapel[stapel.length - n]);
  }

  // Neues Los ist frei: zuerst die Erklärung anbieten, dann kaufen
  function freiZettel(id) {
    const s = stufeVon(id), fehlt = s.preis - STAND.stand.taler, neu = !STAND.lernstand(id).gelesen, thema = RL.themen.find(t => t.id === id);
    const kauf = fehlt > 0 ? stapel.length ? weiter() : spuelen : kaufKnopf(id, 'Los kaufen');
    notiz('<h2>' + LOSE[id].titel + ' ist frei!</h2><p>Thema: <b>' + thema.titel + '</b></p>'
      + (neu ? '<p>Lies erst die kurze Erklärung. Dafür bekommst du <b>' + zahl(s.preis) + ' Taler</b>, also dein erstes Los geschenkt.</p>' : fehlt > 0 ? '<p>Für ein Los brauchst du noch ' + zahl(fehlt) + ' Taler.</p>' : ''),
      neu ? [['Erklärung lesen', () => RL.erklaeren(id, () => freiZettel(id))], [kauf[0], kauf[1], 'leise']] : [kauf]);
  }

  function auflegen(id, stufe) {
    const art = LOSE[id];
    const { v, dinge, merk } = REGELN.neuesLos(id, art, STAND);
    const felder = art.plaetze.map(([x, y], i) => ({ x, y, ding: dinge[i], offen: false, voll: 0, weg: 0 }));

    const wurzel = el('div', 'rubbellos'); wurzel.tabIndex = 0;
    for (const k in art.stil) wurzel.style.setProperty(k, art.stil[k]);
    wurzel.setAttribute('role', 'group');
    wurzel.setAttribute('aria-label', art.titel + '. ' + v.aufgabe + ' Pfeiltasten bewegen die Münze, Leertaste rubbelt, T ruft an, M wirft das Los weg.');
    wurzel.append(papier(art, felder), el('div', 'los-titel', art.titelHtml || art.titel), el('div', 'los-aufgabe', v.aufgabe));
    if (v.vorgabe) wurzel.append(el('div', 'los-vorgabe', v.vorgabe));
    if (art.bonus) wurzel.append(el('div', 'los-bonus', 'Bonus<b>+' + zahl(stufe.perfekt) + '</b>'));
    felder.forEach(f => { f.schild = f.ding.schild ? el('div', 'los-formel ' + (f.ding.klasse || ''), f.ding.schild) : f.ding.symbol ? el('div', 'los-formel paar ' + (f.ding.klasse || ''), `<b>${f.ding.symbol}</b><span>${f.ding.name}</span>`) : el('div', 'los-formel', RL.formel(f.ding.f)); f.schild.dataset.f = f.ding.f; f.schild.style.setProperty('--x', f.x); f.schild.style.setProperty('--y', f.y); wurzel.append(f.schild); });
    const folie = el('canvas', 'folie'); folie.width = B; folie.height = H;
    const text = el('div', 'los-text'); text.setAttribute('role', 'status');
    const muenze = PIXEL.bild('muenze'); muenze.classList.add('zeiger'); muenze.hidden = true;
    wurzel.append(folie, text, muenze);
    tisch.append(wurzel);

    const l = { id, art, v, merk, stufe, felder, wurzel, folie, text, muenze, ctx: folie.getContext('2d'), maske: new Uint8Array(B * H), kruemel: [], gewinn: 0, benutzt: false, mx: 60, my: 95 };
    felder.forEach((f, i) => {
      const [x0, y0, x1, y1] = kasten(art, i).map(Math.floor);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
        if (abstand(art, i, x + .5, y + .5) <= 0) { l.maske[y * B + x] = i + 1; f.voll++; }
    });
    l.farben = folieFarben(l);
    text.innerHTML = 'Rubbel ein Feld <b>an</b> und schau, was drunter ist. Richtig? Ganz frei rubbeln! Falsch? Stehen lassen.';
    if (STAND.geraet('bot')) anrubbeln(l);
    stapel.push(l); folieZeichnen(l);
  }

  // Rubbelbot: macht jedes Feld in der Mitte so weit frei, dass man es lesen kann, aber nie so weit, dass es zählt
  function anrubbeln({ maske, felder, art }) {
    felder.forEach((f, i) => {
      const punkte = []; maske.forEach((m, k) => { if (m === i + 1) punkte.push([k, abstand(art, i, k % B + .5, Math.floor(k / B) + .5) + Math.random() * 1.6]); });
      punkte.sort((a, b) => a[1] - b[1]).slice(0, Math.floor(f.voll * .5)).forEach(([k]) => { maske[k] = 0; f.weg++; });
    });
  }

  // Farben der Folie, einmal je Los: silbern oder vom Los selbst gezeichnet
  function folieFarben({ art, felder }) {
    const r = PIXEL.Raster(B, H);
    if (art.folie) art.folie(r, felder);
    else felder.forEach((_, i) => {
      const k = kasten(art, i), streif = (x, y) => (x - .5 + (y - .5) * 1.4) % 13;
      r.im(...k, () => true, '#a5b9c7').im(...k, (x, y) => streif(x, y) < 4.5, '#c2d3de').im(...k, (x, y) => streif(x, y) < 3, '#d9e6ee').im(...k, (x, y) => { const d = abstand(art, i, x, y); return d <= 0 && d > -1.2; }, '#7f93a3');
    });
    return r.f;
  }

  function folieZeichnen(l = los) {
    const { ctx, maske, kruemel, farben } = l;
    ctx.clearRect(0, 0, B, H);
    for (let i = 0; i < maske.length; i++) if (maske[i]) { ctx.fillStyle = farben[i]; ctx.fillRect(i % B, Math.floor(i / B), 1, 1); }
    kruemel.forEach(k => { ctx.fillStyle = k.c; ctx.fillRect(Math.round(k.x), Math.round(k.y), 1, 1); });
  }

  // ---------- Rubbeln ----------
  function rubbeln(x0, y0, x1, y1) {
    if (!los) return;
    const { maske, felder, farben, art } = los, MUENZE = REGELN.muenzRadius(STAND.stand.muenze), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2)); let etwas = false;
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
      // Nur das nächste Feld wird freigerubbelt, sonst ginge bei engen Feldern der Nachbar mit auf
      const nah = felder.reduce((a, _, k) => { const d = abstand(art, k, cx, cy); return d < a[1] ? [k + 1, d] : a; }, [0, Infinity])[0];
      for (let y = Math.max(0, Math.floor(cy - MUENZE)); y < Math.min(H, cy + MUENZE + 1); y++) for (let x = Math.max(0, Math.floor(cx - MUENZE)); x < Math.min(B, cx + MUENZE + 1); x++) {
        const m = maske[y * B + x];
        if (m !== nah || Math.hypot(x + .5 - cx, y + .5 - cy) > MUENZE - Math.random() * 1.6) continue;
        maske[y * B + x] = 0; felder[m - 1].weg++; etwas = true;
        if (!ruhig && Math.random() < .12 && los.kruemel.length < 90) los.kruemel.push({ x, y, vx: Math.random() * 1.6 - .8, vy: -Math.random(), t: 26, c: farben[y * B + x] });
      }
    }
    if (!etwas) return;
    RL.ton('kratz');
    if (!los.benutzt) { los.benutzt = true; STAND.pfandWeg(los.stufe.preis); }
    felder.forEach((f, i) => { if (!f.offen && REGELN.istFrei(f.weg, f.voll, STAND.stand.kraft)) aufdecken(f, i + 1); });
    if (los) { folieZeichnen(); anstossen(); }
  }

  function buchen(l, n) {
    const neu = REGELN.verrechnen(STAND.stand.taler, schuld, n);
    l.gewinn += n; schuld = neu.schuld; STAND.taler(neu.taler - STAND.stand.taler);
  }

  function aufdecken(f, nr) {
    f.offen = true;
    for (let i = 0; i < los.maske.length; i++) if (los.maske[i] === nr) los.maske[i] = 0;
    const gut = f.ding.gut, plus = REGELN.punkte(f.ding, los.stufe);
    buchen(los, plus); RL.ton(gut ? 'gut' : 'schlecht');
    const flug = el('div', 'flug ' + (gut ? 'gut' : 'schlecht'), mitZeichen(plus));
    flug.style.setProperty('--x', f.x); flug.style.setProperty('--y', f.y);
    los.wurzel.append(flug); setTimeout(() => flug.remove(), 1800);
    hinweis(RL.fmt(f.ding.text));
    const l = los;
    if (l.felder.every(x => x.offen)) setTimeout(() => { if (stapel.includes(l)) wegwerfen(l); }, l.felder.every(x => x.ding.gut) ? 900 : 2200);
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
  function muenzeSetzen() { los.muenze.hidden = false; los.muenze.style.setProperty('--g', `calc(var(--s) * ${REGELN.muenzRadius(STAND.stand.muenze) * .12})`); los.muenze.style.setProperty('--x', los.mx); los.muenze.style.setProperty('--y', los.my); }

  // ---------- Zeigen und Ziehen ----------
  let zug = null;
  const ort = e => { const r = los.folie.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * B, (e.clientY - r.top) / r.height * H]; };
  const ueberEimer = e => { const r = eimer.getBoundingClientRect(); return e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12; };
  // Deckel auf und zu, Bild für Bild
  let deckelZiel = 0, deckelIst = 0, deckelUhr = 0;
  function deckel(ziel) {
    deckelZiel = ruhig ? (deckelIst = ziel) : ziel;
    const schritt = () => {
      deckelIst += Math.sign(deckelZiel - deckelIst);
      if (deckelIst) eimer.dataset.auf = deckelIst; else delete eimer.dataset.auf;
      deckelUhr = deckelIst === deckelZiel ? 0 : setTimeout(schritt, 70);
    };
    if (!deckelUhr) schritt();
  }

  tisch.addEventListener('pointerdown', e => {
    const l = zug || e.button ? null : stapel.find(x => x.wurzel.contains(e.target));
    if (!l) return;
    e.preventDefault(); l.wurzel.setPointerCapture(e.pointerId);
    zug = { l, id: e.pointerId, sx: e.clientX, sy: e.clientY, bewegt: false };
    if (l !== los) return;
    l.wurzel.focus({ preventScroll: true });
    const [x, y] = ort(e);
    Object.assign(zug, { rubbelt: l.felder.some((_, i) => abstand(l.art, i, x, y) < 3), x, y });
    if (zug.rubbelt) rubbeln(x, y, x, y);
  });
  tisch.addEventListener('pointermove', e => {
    if (!zug || e.pointerId !== zug.id) return;
    const { l } = zug;
    if (zug.rubbelt) { if (l !== los) return; const [x, y] = ort(e); rubbeln(zug.x, zug.y, x, y); zug.x = x; zug.y = y; l.mx = x; l.my = y; l.muenze.hidden = true; return; }
    const dx = e.clientX - zug.sx, dy = e.clientY - zug.sy;
    if (!zug.bewegt && Math.hypot(dx, dy) < 8) return;
    zug.bewegt = true; l.wurzel.classList.add('gezogen');
    l.wurzel.style.transform = `translate(${dx}px, ${dy}px) ` + (l.lage || 'rotate(-2deg)');
    deckel(ueberEimer(e) ? 2 : 1);
  });
  const loslassen = e => {
    if (!zug || e.pointerId !== zug.id) return;
    const { l, rubbelt, bewegt, sx, sy } = zug; zug = null;
    if (rubbelt || !stapel.includes(l)) return;
    l.wurzel.classList.remove('gezogen');
    if (bewegt) deckel(0);
    if (e.type !== 'pointerup') return anordnen();
    if (bewegt && ueberEimer(e)) return wegwerfen(l);
    if (l === los) return anordnen();
    if (!bewegt) return aktivieren(l);
    // Kleines Los woanders hingelegt: dort bleibt es, aber immer auf dem Tisch
    const t = tisch.getBoundingClientRect(), [X, Y] = l.hin || (([, a, b]) => [Number(a), Number(b)])(/translate\((\S+)px, (\S+)px\)/.exec(l.lage)).map((v, i) => i ? (l.mitte[1] - t.top + v) / t.height : (l.mitte[0] - t.left + v) / t.width);
    l.hin = [X + (e.clientX - sx) / t.width, Y + (e.clientY - sy) / t.height].map(v => Math.min(.95, Math.max(.05, v)));
    anordnen();
  };
  tisch.addEventListener('pointerup', loslassen);
  tisch.addEventListener('pointercancel', loslassen);

  // ---------- Telefon ----------
  function anrufen() {
    if (los) hinweis('<b>Ring, ring!</b> ' + RL.fmt(los.v.tipp));
    else if (RL.teller.aktiv()) RL.teller.tipp();
    else notiz('<h2>Hallo?</h2><p>Leg erst ein Los auf den Tisch. Dann gebe ich dir einen Tipp.</p>');
  }

  // ---------- Mülleimer und Abrechnung ----------
  function wegwerfen(l = los) {
    if (!l) return;
    const gross = l === los, z = eimer.getBoundingClientRect();
    const { verpasst, perfekt, art, extra } = REGELN.abrechnen(l.felder, l.stufe);
    if (extra) buchen(l, extra);
    RL.ton('muell');
    // Lernen: Treffer, Fehler, Serie. Ein Los, das niemand angerubbelt hat, zählt nicht.
    let gelernt = [], serie = 0; const vorher = REGELN.bonusBereit(STAND.lernstand(l.id));
    if (l.benutzt) {
      gelernt = STAND.gelernt(l.id, l.merk, REGELN.auswerten(l.felder)); STAND.serie(perfekt);
      if (perfekt && STAND.geraet('serie')) { serie = REGELN.serienBonus(STAND.stand.serie, l.stufe); buchen(l, serie); }
      if (perfekt && STAND.geraet('detektor') && STAND.stand.ladung < REGELN.DETEKTOR) STAND.laden(1);
    } else STAND.pfandWeg(l.stufe.preis);
    const stand = STAND.lernstand(l.id), bereit = REGELN.bonusBereit(stand), fehlt = REGELN.fehltBisBonus(stand);
    stapel.splice(stapel.indexOf(l), 1);
    if (!stapel.length) schuld = 0;
    zug = null; l.wurzel.classList.add('fliegt');
    l.wurzel.style.transform = `translate(${z.left + z.width / 2 - l.mitte[0]}px, ${z.top + z.height * .2 - l.mitte[1]}px) rotate(25deg) scale(.08)`;
    deckel(2); setTimeout(() => { l.wurzel.remove(); deckel(0); }, 620);
    const rekord = STAND.losFertig(l.gewinn);
    const jackpot = art === 'jackpot' && perfekt; // Gewinn ist schon gebucht, jetzt wird gefeiert
    if (!gross) { if (los) hinweis(bereit && !vorher ? 'Ein Los liegt im Müll. Im <b>Lernheft</b> wartet eine Bonusaufgabe!' : 'Ein Los liegt im Müll.'); if (jackpot) RL.jackpot(extra); return; }

    los = null; tasten.clear(); eimer.disabled = true;
    const titel = perfekt ? { niete: 'Niete!', glueck: 'Glückslos!', jackpot: 'Super Jackpot!', normal: 'Perfekt!' }[art] : verpasst.length ? 'Da war noch was!' : 'Geschafft!';
    const knoepfe = stapel.length ? [weiter()] : [], preis = l.stufe.preis, frei = Math.min(HOECHSTENS - stapel.length, Math.floor(STAND.stand.taler / preis));
    if (frei >= 1) knoepfe.push(kaufKnopf(l.id, 'Neues Los'));
    if (frei >= 3 && !stapel.length) knoepfe.push(kaufKnopf(l.id, '3 Lose', 3));
    if (!knoepfe.length) knoepfe.push(spuelen);
    if (bereit) knoepfe.unshift(['Bonusaufgabe', () => RL.bonusaufgabe(l.id, () => {
      if (!zettel) return RL.weiterspielen();
      const k = [...zettel.querySelectorAll('.knopf')], p = zettel.querySelector('.lernen');
      if (!REGELN.bonusBereit(STAND.lernstand(l.id))) { k[0].remove(); k.shift(); if (p) p.remove(); }
      if (k[0]) k[0].focus({ preventScroll: true });
    })]);
    notiz('<h2>' + titel + '</h2>'
      + '<p class="summe">' + (l.gewinn ? mitZeichen(l.gewinn) : '0') + ' Taler</p><p class="rekord">Das Los hat ' + zahl(preis) + ' gekostet.</p>'
      + (perfekt && art === 'niete' ? '<p>Hier war nur ein Treffer drin. Den hast du gefunden, mehr ging nicht!</p>' : '')
      + (jackpot ? '<p>Alle Felder waren richtig, und du hast jedes gefunden. Dafür gibt es ' + zahl(extra) + ' Taler extra!</p>' : extra ? '<p>Alle ' + l.v.gesucht + ' gefunden, kein Fehler. Dafür gibt es ' + zahl(extra) + ' Taler extra.</p>' : '')
      + (serie ? '<p>Serie: ' + STAND.stand.serie + (STAND.stand.serie === 1 ? ' fehlerfreies Los.' : ' fehlerfreie Lose in Folge.') + ' Dafür noch ' + zahl(serie) + ' Taler.</p>' : '')
      + (gelernt.length ? '<p>' + (gelernt.length === 1 ? 'Einen alten Fehler' : gelernt.length + ' alte Fehler') + ' hast du diesmal richtig gemacht. Stark!</p>' : '')
      + (art === 'jackpot' && !jackpot ? '<p>Schade, hier waren <b>alle</b> Felder richtig. Das wäre der Super Jackpot gewesen!</p>' : '')
      + (verpasst.length ? '<p>Übersehen:</p><ul>' + verpasst.map(f => '<li>' + RL.fmt(f.ding.text) + '</li>').join('') + '</ul>' : '')
      + (schuld ? '<p>' + zahl(schuld) + ' Taler Minus konntest du nicht bezahlen. Sie werden mit den nächsten Treffern verrechnet.</p>' : '')
      + (bereit ? '<p class="lernen">Eine <b>Bonusaufgabe</b> wartet auf dich: Löse sie und steig auf Stufe ' + (stand.stufe + 1) + '!</p>' : fehlt && l.benutzt ? '<p class="rekord">Noch ' + fehlt + ' Treffer bis zur Bonusaufgabe</p>' : '')
      + '<p class="rekord">' + (rekord ? 'Neuer Rekord für ein Los!' : 'Bestes Los: ' + zahl(STAND.stand.bestesLos) + ' Taler') + '</p>', knoepfe);
    if (jackpot) RL.jackpot(extra, () => { const k = zettel && zettel.querySelector('button'); if (k) k.focus({ preventScroll: true }); });
  }

  function notizWeg() { if (zettel) { zettel.remove(); zettel = null; } }
  function notiz(html, knoepfe = []) {
    notizWeg();
    zettel = el('div', 'zettel', html);
    knoepfe.forEach(([text, tun, art]) => { const k = el('button', 'knopf ' + (art || ''), text); k.addEventListener('click', tun); zettel.append(k); });
    zettel.setAttribute('role', 'status');
    tisch.append(zettel);
    const k = zettel.querySelector('button'); if (k) k.focus({ preventScroll: true });
    return zettel;
  }

  // ---------- Tastatur ----------
  const BEWEGEN = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '];
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.key.toLowerCase();
    if (t === 't' && !e.repeat) return anrufen();
    const wartet = e.key === 'Enter' && stapel.find(l => l !== los && l.wurzel === document.activeElement);
    if (wartet) { e.preventDefault(); return aktivieren(wartet); }
    if (!los) return;
    if (t === 'm' && !e.repeat) return wegwerfen();
    if (!BEWEGEN.includes(e.key) || (document.activeElement !== los.wurzel && document.activeElement !== document.body)) return;
    e.preventDefault(); tasten.add(e.key); muenzeSetzen(); anstossen();
  });
  addEventListener('keyup', e => tasten.delete(e.key));
  addEventListener('blur', () => tasten.clear());
  addEventListener('resize', () => requestAnimationFrame(anordnen));

  document.querySelector('.d-telefon').addEventListener('click', anrufen);
  eimer.addEventListener('click', () => wegwerfen());
  eimer.disabled = true;
  // Nach dem Schließen von Heft oder Gerät geht die Tastatur da weiter, wo man war
  RL.nachBlatt = () => () => { const k = zettel && zettel.querySelector('button'); if (k) k.focus({ preventScroll: true }); else if (los) los.wurzel.focus({ preventScroll: true }); else if (RL.teller.aktiv()) RL.teller.start(); else if (document.activeElement) document.activeElement.blur(); };
  RL.begruessung = () => {
    const erstes = RL.themen[0].id;
    if (STAND.stand.taler >= REGELN.stufe(0).preis) notiz('<h1>Scritch Scratch Chemistry</h1><p>Tippe auf ein Los, um es zu kaufen. Tippst du öfter, liegen mehrere auf dem Tisch.</p>');
    else notiz('<h1>Scritch Scratch Chemistry</h1><p>Deine Kasse ist leer. ' + (STAND.lernstand(erstes).gelesen ? 'Wasch ein paar Teller, dann kannst du dir ein Los kaufen.</p>' : 'Lies die erste Erklärung, dafür gibt es das erste Los geschenkt. Oder wasch ein paar Teller.</p>'),
      STAND.lernstand(erstes).gelesen ? [spuelen] : [['Erste Erklärung lesen', () => RL.erklaeren(erstes, RL.begruessung)], [...spuelen, 'leise']]);
  };
  // Zettel zu: zurück zum großen Los, zum nächsten oder zur Begrüßung
  RL.weiterspielen = () => { if (los) los.wurzel.focus({ preventScroll: true }); else if (stapel.length) aktivieren(stapel[0]); else RL.begruessung(); };
  RL.notiz = notiz; RL.notizWeg = notizWeg;
  RL.losWaehlen = waehlen;
  RL.grossesLos = () => los; RL.hinweis = hinweis; // für Geräte und Tests
  RL.tellerWaehlen = () => {
    if (stapel.length) melden('Erst die Lose auf dem Tisch fertig rubbeln oder in den <b>Mülleimer</b> werfen, dann geht’s ans Spülen.', '<h2>Der Tisch ist belegt</h2><p>Erst die Lose fertig rubbeln, dann geht’s ans Spülen.</p>', stapel.length ? [weiter()] : []);
    else spuelen[1]();
  };
})();
