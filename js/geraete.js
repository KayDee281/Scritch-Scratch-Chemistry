/* Geräte: kaufen, an- und ausschalten, benutzen. Das meiste hilft beim Lernen: nachschlagen, Atome bauen, Flammen erkennen. */
(function () {
  'use strict';
  const el = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html !== undefined) e.innerHTML = html; return e; };
  const knopf = (text, tun, klasse = '') => { const k = el('button', 'knopf ' + klasse, text); k.type = 'button'; k.addEventListener('click', tun); return k; };
  const zahl = n => n.toLocaleString('de-DE');
  const LOHN = REGELN.AUFTRAG;

  // ---------- Periodensystem ----------
  // [Ordnungszahl, Symbol, Name, Masse], je Periode von Hauptgruppe I bis VIII
  const PSE = [
    [[1, 'H', 'Wasserstoff', '1,01'], , , , , , , [2, 'He', 'Helium', '4,00']],
    [[3, 'Li', 'Lithium', '6,94'], [4, 'Be', 'Beryllium', '9,01'], [5, 'B', 'Bor', '10,81'], [6, 'C', 'Kohlenstoff', '12,01'], [7, 'N', 'Stickstoff', '14,01'], [8, 'O', 'Sauerstoff', '16,00'], [9, 'F', 'Fluor', '19,00'], [10, 'Ne', 'Neon', '20,18']],
    [[11, 'Na', 'Natrium', '22,99'], [12, 'Mg', 'Magnesium', '24,31'], [13, 'Al', 'Aluminium', '26,98'], [14, 'Si', 'Silicium', '28,09'], [15, 'P', 'Phosphor', '30,97'], [16, 'S', 'Schwefel', '32,06'], [17, 'Cl', 'Chlor', '35,45'], [18, 'Ar', 'Argon', '39,95']],
    [[19, 'K', 'Kalium', '39,10'], [20, 'Ca', 'Calcium', '40,08'], [31, 'Ga', 'Gallium', '69,72'], [32, 'Ge', 'Germanium', '72,63'], [33, 'As', 'Arsen', '74,92'], [34, 'Se', 'Selen', '78,97'], [35, 'Br', 'Brom', '79,90'], [36, 'Kr', 'Krypton', '83,80']],
    [[37, 'Rb', 'Rubidium', '85,47'], [38, 'Sr', 'Strontium', '87,62'], [49, 'In', 'Indium', '114,82'], [50, 'Sn', 'Zinn', '118,71'], [51, 'Sb', 'Antimon', '121,76'], [52, 'Te', 'Tellur', '127,60'], [53, 'I', 'Iod', '126,90'], [54, 'Xe', 'Xenon', '131,29']],
    [[55, 'Cs', 'Caesium', '132,91'], [56, 'Ba', 'Barium', '137,33'], [81, 'Tl', 'Thallium', '204,38'], [82, 'Pb', 'Blei', '207,2'], [83, 'Bi', 'Bismut', '208,98'], [84, 'Po', 'Polonium', '209'], [85, 'At', 'Astat', '210'], [86, 'Rn', 'Radon', '222']]
  ];
  const NEBEN = [[22, 'Ti', 'Titan', '47,87', 4], [24, 'Cr', 'Chrom', '52,00', 4], [25, 'Mn', 'Mangan', '54,94', 4], [26, 'Fe', 'Eisen', '55,85', 4], [27, 'Co', 'Cobalt', '58,93', 4], [28, 'Ni', 'Nickel', '58,69', 4], [29, 'Cu', 'Kupfer', '63,55', 4], [30, 'Zn', 'Zink', '65,38', 4], [47, 'Ag', 'Silber', '107,87', 5], [74, 'W', 'Wolfram', '183,84', 6], [78, 'Pt', 'Platin', '195,08', 6], [79, 'Au', 'Gold', '196,97', 6], [80, 'Hg', 'Quecksilber', '200,59', 6]];
  RL.pseDaten = { haupt: PSE, neben: NEBEN }; // für die Tests
  const FAMILIE = { 1: 'Alkalimetalle', 2: 'Erdalkalimetalle', 7: 'Halogene', 8: 'Edelgase' };
  RL.pseBild = function () {
    const w = el('div', 'pse'), g = el('div', 'pse-gitter'), info = el('p', 'pse-info', 'Tippe auf ein Element.'); info.setAttribute('role', 'status');
    let aktiv = null;
    const feld = ([Z, s, name, masse], p, hg) => {
      const k = el('button', 'pse-feld', `<small>${Z}</small>${s}`); k.type = 'button'; k.setAttribute('aria-label', name);
      k.addEventListener('click', () => {
        if (aktiv) aktiv.classList.remove('an'); aktiv = k; k.classList.add('an');
        info.innerHTML = `<b>${name} (${s})</b>: Ordnungszahl ${Z}, also ${Z} ${Z === 1 ? 'Proton' : 'Protonen'}. Masse ${masse} u. ${p}. Periode, ` + (hg ? `Hauptgruppe ${RL.roem(hg)}${FAMILIE[hg] && s !== 'H' ? ' (' + FAMILIE[hg] + ')' : ''}.` : 'Nebengruppe.') + (Z <= 20 ? ` Stufen: ${RL.stufen(Z).join(' | ')}.` : '');
      });
      return k;
    };
    g.append(el('i')); for (let h = 1; h <= 8; h++) g.append(el('i', '', RL.roem(h)));
    PSE.forEach((z, p) => { g.append(el('i', '', p + 1)); for (let h = 0; h < 8; h++) g.append(z[h] ? feld(z[h], p + 1, h + 1) : el('span')); });
    const n = el('div', 'pse-neben'); NEBEN.forEach(e => n.append(feld(e, e[4], 0)));
    w.append(g, el('p', 'unter', 'Wichtige Nebengruppen-Elemente:'), n, info);
    return w;
  };
  function pse() {
    const los = RL.grossesLos();
    if (los && ['symbole', 'pse'].includes(los.id)) return RL.hinweis('Das Periodensystem bleibt zu: Genau das übst du mit diesem Los. Das <b>Telefon</b> gibt dir einen Tipp.');
    RL.blatt('Periodensystem', [RL.pseBild()], [], { danach: RL.nachBlatt(), klasse: 'breit' });
  }

  // ---------- Atombaukasten ----------
  // Stabile Kerne (Nukleonenzahl) von Wasserstoff bis Calcium
  const STABIL = [[1, 2], [3, 4], [6, 7], [9], [10, 11], [12, 13], [14, 15], [16, 17, 18], [19], [20, 21, 22], [23], [24, 25, 26], [27], [28, 29, 30], [31], [32, 33, 34, 36], [35, 37], [36, 38, 40], [39, 41], [40, 42, 43, 44, 46, 48]];
  const EDELGAS = { 2: 'Helium', 10: 'Neon', 18: 'Argon' }, LADUNG = { 1: 1, 2: 2, 3: 3, 5: -3, 6: -2, 7: -1 };
  const hoch = q => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-');
  // Was hat man da gebaut? Reine Beschreibung, getestet in tests/logik.test.js
  RL.atomText = function (p, n, e) {
    if (!p) return 'Fang mit den **Protonen** an. Sie legen fest, welches Element es wird.';
    const x = RL.elemente[p - 1], N = x.A - x.Z, q = p - e, aus = [`**${x.name}**: ${p} ${p === 1 ? 'Proton' : 'Protonen'}, also Ordnungszahl ${p}.`];
    aus.push(n === N ? `Das häufigste Isotop, {^${x.A}${x.s}}.` : p > 1 && !n ? 'Ohne Neutronen hält dieser Kern nicht zusammen.' : `Isotop {^${p + n}${x.s}}${STABIL[p - 1].includes(p + n) ? '' : ', es zerfällt'}. Am häufigsten ist {^${x.A}${x.s}} mit ${N} Neutronen.`);
    aus.push(!q ? 'Gleich viele Elektronen wie Protonen: **neutral**.' : q > 0 ? `${q} ${q === 1 ? 'Elektron fehlt' : 'Elektronen fehlen'}: Kation **{${x.s}^${hoch(q)}}**.` : `${-q} ${q === -1 ? 'Elektron' : 'Elektronen'} zu viel: Anion **{${x.s}^${hoch(q)}}**.`);
    if (q && EDELGAS[e] && LADUNG[x.hg] === q && p !== 5) aus.push(`Außen wie ${EDELGAS[e]}: Das ist sein übliches Ion.`);
    else if (!q && EDELGAS[e]) aus.push(`${e === 2 ? 'Stufe 1 ist voll' : 'Außen sitzen 8 Elektronen'}: ein Edelgas.`);
    else if (q && (p > 1 || Math.abs(q) > 1)) aus.push('So ein Ion kommt kaum vor.');
    return aus.join(' ');
  };
  // Aufträge: { text, ok(p, n, e) }
  RL.atomAuftrag = function () {
    const x = RL.eins(RL.elemente.slice(1)), N = x.A - x.Z, ion = RL.eins([['Li', 1], ['Na', 1], ['K', 1], ['Mg', 2], ['Ca', 2], ['Al', 3], ['N', -3], ['O', -2], ['S', -2], ['F', -1], ['Cl', -1]]), i = RL.el(ion[0]), iso = RL.eins([['C', 13], ['C', 14], ['O', 18], ['Cl', 37], ['Mg', 26], ['Li', 6], ['K', 41], ['N', 15]]), k = RL.el(iso[0]);
    return RL.eins([
      { text: `Baue ein neutrales Atom {^${x.A}${x.s}} (${x.name}).`, ok: (p, n, e) => p === x.Z && n === N && e === x.Z, loesung: [x.Z, N, x.Z] },
      { text: `Baue das Ion {${ion[0]}^${hoch(ion[1])}} (${i.name}). Die Neutronen sind hier egal.`, ok: (p, n, e) => p === i.Z && e === i.Z - ion[1], loesung: [i.Z, i.A - i.Z, i.Z - ion[1]] },
      { text: `Baue das neutrale Isotop {^${iso[1]}${iso[0]}} (${k.name}).`, ok: (p, n, e) => p === k.Z && n === iso[1] - k.Z && e === k.Z, loesung: [k.Z, iso[1] - k.Z, k.Z] },
      { text: `Baue ein neutrales Atom mit der Verteilung **${RL.stufen(x.Z).join(' | ')}**. Die Neutronen sind egal.`, ok: (p, n, e) => p === x.Z && e === x.Z, loesung: [x.Z, N, x.Z] }
    ]);
  };
  function baukasten() {
    const bild = el('div', 'bild atombild'), text = el('p', 'live'), auftrag = el('div', 'denken'), regler = el('div', 'loesungsfeld');
    let a = null;
    const neu = () => { for (let i = 0; i < 20 && (a = RL.atomAuftrag(), z.length === 3 && a.ok(...z.map(x => x.wert()))); i++); // nicht das, was schon dasteht
      auftrag.innerHTML = '<p><b>Auftrag (+' + LOHN + ' Taler):</b> ' + RL.fmt(a.text) + '</p>'; zeigen(); };
    const zeigen = () => {
      if (z.length < 3) return;
      const [p, n, e] = z.map(x => x.wert());
      bild.innerHTML = RL.B.atom(p, n, e); text.innerHTML = RL.fmt(RL.atomText(p, n, e));
      if (a && p && a.ok(p, n, e)) { a = null; STAND.taler(LOHN); RL.ton('gut'); auftrag.innerHTML = '<p><b>✓ Auftrag erfüllt! +' + LOHN + ' Taler</b></p>'; auftrag.append(knopf('Nächster Auftrag', () => { neu(); }, 'leise')); }
    };
    const z = [];
    [['Protonen p⁺', 20], ['Neutronen n', 24], ['Elektronen e⁻', 20]].forEach(([name, max]) => { 
      // Schieber mit Minus und Plus: schnell und genau
      const r = el('div', 'regler'), s = el('input'), b = el('b', '', '0'); s.type = 'range'; s.min = 0; s.max = max; s.value = 0; s.setAttribute('aria-label', name);
      const neuer = () => { b.textContent = s.value; zeigen(); }, um = n => { const k = el('button', '', n > 0 ? '+' : '−'); k.type = 'button'; k.setAttribute('aria-label', name + (n > 0 ? ' mehr' : ' weniger')); k.addEventListener('click', () => { s.value = Number(s.value) + n; neuer(); }); return k; };
      s.addEventListener('input', neuer); r.append(el('span', '', name), um(-1), s, um(1), b); regler.append(r); z.push({ wert: () => Number(s.value) });
    });
    neu();
    RL.blatt('Atombaukasten', [auftrag, bild, regler, text], [], { danach: RL.nachBlatt(), klasse: 'baukasten' });
  }

  // ---------- Bunsenbrenner: Flammenfärbung ----------
  const FLAMMEN = [
    ['Li', 'Lithium', 'karminrot', ['#ff2b4a', '#ff7d8c', '#a80f2c']], ['Na', 'Natrium', 'gelb', ['#ffc21a', '#fff0a0', '#d98a00']], ['K', 'Kalium', 'violett', ['#b57bff', '#e6d0ff', '#7443c4']],
    ['Ca', 'Calcium', 'orangerot', ['#ff6a2a', '#ffc08a', '#c23c0a']], ['Ba', 'Barium', 'fahlgrün', ['#a6e85a', '#e2ffb5', '#62a822']], ['Cu', 'Kupfer', 'blaugrün', ['#1fc9a4', '#a5ffe6', '#0c7f86']]
  ];
  RL.flammen = FLAMMEN;
  function brenner() {
    const leinwand = el('canvas', 'flamme'), text = el('p', 'live'), wahl = el('div', 'loesungsfeld wahl kurz'), kopf = el('p', 'frage'), fuss = el('div', 'leiste');
    leinwand.width = 64; leinwand.height = 84; leinwand.setAttribute('role', 'img');
    const x = leinwand.getContext('2d'); let farbe = null, uhr = 0, t = 0;
    const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function malen() {
      t++; const r = PIXEL.Raster(64, 84), [f, hell, tief] = farbe || ['#4f9cff', '#cfe6ff', '#2a5fc0'];
      const zunge = (g, y) => { const h = (64 - y) / (54 * g); return h < 0 || h > 1 ? -1 : 15 * g * Math.sin(Math.min(1, h * 1.9 + .28) * 1.57) * (1 - h) ** .62; }, wackel = y => Math.sin(y * .16 + t * .9) * (64 - y) * .05 + Math.sin(y * .31 - t * .6) * (64 - y) * .025;
      [[1, tief], [.8, f], [.5, hell]].forEach(([g, c]) => r.wo((X, Y) => Y < 64 && Math.abs(X - 32 - wackel(Y)) < zunge(g, Y), c));
      r.wo((X, Y) => Y < 64 && Y > 50 && Math.abs(X - 32) < 4 * (Y - 48) / 16, '#7fb6ff');
      r.eck(26, 64, 38, 78, '#8d98a5').eck(26, 64, 29, 78, '#c3ccd6').eck(35, 64, 38, 78, '#5d6773').eck(24, 63, 40, 66, '#6d7883').eck(38, 71, 48, 74, '#c78a3a').eck(18, 78, 46, 82, '#4a525c').eck(18, 78, 46, 79, '#7b8794');
      if (farbe) r.linie([[50, 50], [36, 58]], 1, '#d5dae0').oval(35, 58, 2, 1.6, hell);
      x.clearRect(0, 0, 64, 84); r.f.forEach((c, i) => { if (c) { x.fillStyle = c; x.fillRect(i % 64, Math.floor(i / 64), 1, 1); } });
    }
    const zeig = e => { farbe = e && e[3]; leinwand.setAttribute('aria-label', e ? 'Flamme: ' + e[2] : 'Blaue Brennerflamme'); malen(); };
    const knopfReihe = (liste, tun) => { wahl.replaceChildren(...liste.map(e => { const b = el('button', 'antwort', e[1]); b.type = 'button'; b.addEventListener('click', () => tun(e, b)); return b; })); };
    function erkunden() {
      kopf.innerHTML = 'Ein Salz von welchem Metall?';
      text.innerHTML = RL.fmt('Die Wärme hebt Elektronen auf eine **höhere Stufe**. Beim **Zurückfallen** geben sie Licht ab, bei jedem Element in einer anderen Farbe.'); zeig(null);
      knopfReihe(FLAMMEN, e => { zeig(e); text.innerHTML = RL.fmt(`**${e[1]}** färbt die Flamme **${e[2]}**. Die Abstände seiner Stufen passen genau zu dieser Farbe.`); });
      fuss.replaceChildren(knopf('Unbekannte Probe (+' + LOHN + ' Taler)', raten));
    }
    function raten() {
      const vier = RL.probe(FLAMMEN, 4), e = vier[0]; zeig(e);
      kopf.innerHTML = 'Unbekannte Probe! Welches Metall steckt in diesem Salz?'; text.innerHTML = 'Schau auf die Farbe.'; fuss.replaceChildren(knopf('Zurück zum Ausprobieren', erkunden, 'leise'));
      knopfReihe(RL.mischen(vier), (g, b) => {
        [...wahl.children].forEach(k => { k.disabled = true; if (k.textContent === e[1]) k.classList.add('ja'); }); const ok = g === e; if (!ok) b.classList.add('nein');
        if (ok) STAND.taler(LOHN); RL.ton(ok ? 'gut' : 'schlecht');
        text.innerHTML = RL.fmt((ok ? `**✓ Richtig! +${LOHN} Taler.** ` : `**✗ Noch nicht.** ${g[1]} wäre ${g[2]}. `) + `${e[1]} färbt die Flamme ${e[2]}.`);
        const k = knopf('Nächste Probe', raten); fuss.append(k); k.focus({ preventScroll: true });
      });
    }
    RL.blatt('Bunsenbrenner', [kopf, leinwand, wahl, text, fuss], [], { danach: RL.nachBlatt(), klasse: 'labor', ende: () => clearInterval(uhr) });
    erkunden(); if (!ruhig) uhr = setInterval(malen, 90);
  }

  // ---------- Detektor ----------
  const voll = () => STAND.stand.ladung >= REGELN.DETEKTOR;
  function detektor() {
    const los = RL.grossesLos(), sagen = t => los ? RL.hinweis(t) : RL.notiz('<h2>Detektor</h2><p>' + t + '</p>', []);
    if (!los) return sagen('Leg erst ein Los auf den Tisch.');
    if (!voll()) return sagen('Der Detektor ist noch leer. Er lädt sich mit fehlerfreien Losen auf: <b>' + STAND.stand.ladung + ' von ' + REGELN.DETEKTOR + '</b>.');
    const f = los.felder.find(f => !f.ding.gut && !f.offen && !f.warnung);
    if (!f) return sagen('Der Detektor bleibt still. Hier ist <b>kein falsches Feld</b> mehr versteckt.');
    STAND.laden(-REGELN.DETEKTOR); RL.ton('piep'); f.warnung = true;
    const w = el('div', 'warnschild', '!'); w.style.setProperty('--x', f.x); w.style.setProperty('--y', f.y); los.wurzel.append(w);
    RL.hinweis('<b>Piep!</b> ' + RL.fmt(f.ding.text));
  }

  // ---------- Radio: aus, nur Geräusche, Geräusche und Musik ----------
  function radio() {
    const an = STAND.geraet('radio') === 1;
    if (!an) { STAND.stand.musik = 1; STAND.geraetStellen('radio', true); } else if (STAND.stand.musik) { STAND.stand.musik = 0; STAND.geraetStellen('radio', true); } else STAND.geraetStellen('radio', false);
    RL.ton('kauf');
  }

  // Der Strich im Namen zeigt, wo man trennen darf. tun: benutzen. schalter: an und aus. tisch: Schnellknopf über dem Tisch, mit Taste.
  const GERAETE = [
    { id: 'pse', name: 'Perioden|system', was: 'Jederzeit nachschlagen', tun: pse, tisch: true, taste: 'p' },
    { id: 'baukasten', name: 'Atom|baukasten', was: 'Atome und Ionen selbst bauen', tun: baukasten, tisch: true, taste: 'b' },
    { id: 'radio', name: 'Radio', was: 'Musik und Geräusche', tun: radio, lage: () => STAND.geraet('radio') !== 1 ? 'aus' : STAND.stand.musik ? 'Musik und Geräusche' : 'nur Geräusche' },
    { id: 'brenner', name: 'Bunsen|brenner', was: 'Metalle an der Flamme erkennen', tun: brenner, tisch: true, taste: 'f' },
    { id: 'bot', name: 'Rubbelbot', was: 'Rubbelt neue Lose schon mal an', tun: () => STAND.geraetStellen('bot', !STAND.geraet('bot')), lage: () => STAND.geraet('bot') ? 'an' : 'aus' },
    { id: 'serie', name: 'Serien|zähler', was: 'Mehr Bonus für fehlerfreie Lose in Folge', lage: () => 'Serie: ' + STAND.stand.serie },
    { id: 'detektor', name: 'Detektor', was: 'Findet ein falsches Feld', tun: detektor, tisch: true, taste: 'd', lage: () => voll() ? 'bereit' : 'lädt: ' + STAND.stand.ladung + ' von ' + REGELN.DETEKTOR }
  ];
  const benutzen = g => { if (g.tun) g.tun(); };

  const liste = el('ul'), werkzeuge = document.getElementById('werkzeuge'); liste.id = 'geraete'; document.getElementById('p-geraete').replaceChildren(liste);
  GERAETE.forEach(g => {
    const preis = REGELN.GERAETE[g.id], li = el('li'), k = el('button', 'los geraet'), text = el('span', 'text'), schild = el('span', 'preis');
    text.append(el('span', 'name', g.name.replace('|', '&shy;')), el('span', 'thema', g.was), schild); k.append(PIXEL.bild(g.id), text); k.dataset.id = g.id; li.append(k); liste.append(li);
    const schnell = g.tisch && el('button', 'werkzeug'); if (schnell) { schnell.append(PIXEL.bild(g.id)); schnell.setAttribute('aria-label', g.name.replace('|', '')); schnell.title = g.name.replace('|', '') + ' (Taste ' + g.taste.toUpperCase() + ')'; schnell.hidden = true; schnell.addEventListener('click', () => benutzen(g)); werkzeuge.append(schnell); }
    k.addEventListener('click', () => {
      if (STAND.geraet(g.id) !== undefined) return benutzen(g);
      if (STAND.stand.taler < preis) { schild.textContent = 'Dir fehlen noch ' + zahl(preis - STAND.stand.taler); return; }
      STAND.geraetKaufen(g.id, preis); RL.ton('kauf');
      if (['pse', 'baukasten', 'brenner'].includes(g.id)) benutzen(g);
    });
    STAND.beiAenderung(s => {
      const da = STAND.geraet(g.id) !== undefined;
      k.classList.toggle('neu', !da); schild.textContent = da ? (g.lage ? g.lage() : 'öffnen') : zahl(preis) + ' Taler'; schild.classList.toggle('teuer', !da && s.taler < preis);
      if (schnell) { schnell.hidden = !da; schnell.classList.toggle('leer', g.id === 'detektor' && !voll()); }
    });
  });

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || RL.blattOffen()) return;
    const t = e.key.toLowerCase(), g = GERAETE.find(x => x.taste === t);
    if (t === 'l') RL.heftOeffnen(); else if (g && STAND.geraet(g.id) !== undefined) benutzen(g);
  });
})();
