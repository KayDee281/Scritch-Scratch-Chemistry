/* Lernheft: Erklärkarten, Lernstand, eigene Fehler, Bonusaufgaben. Dazu das Blatt, auf dem auch die Geräte erscheinen (RL.blatt). */
(function () {
  'use strict';
  const el = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html !== undefined) e.innerHTML = html; return e; };
  const knopf = (text, tun, klasse = '') => { const k = el('button', 'knopf ' + klasse, text); k.type = 'button'; k.addEventListener('click', tun); return k; };
  const zahl = n => n.toLocaleString('de-DE');
  const thema = id => RL.themen.find(t => t.id === id), nummer = id => RL.themen.findIndex(t => t.id === id), stufe = id => REGELN.stufe(nummer(id));
  const offenesThema = id => !!LOSE[id] && (!nummer(id) || STAND.istFrei(id));

  // ---------- Blatt: liegt über dem ganzen Spiel, bis es geschlossen wird ----------
  let grund = null, vorher = null, beimSchliessen = null, aufraeumen = null;
  RL.blattOffen = () => !!grund;
  function zu() {
    if (!grund) return;
    const f = beimSchliessen; if (aufraeumen) aufraeumen();
    grund.remove(); grund = beimSchliessen = aufraeumen = null;
    [...document.body.children].forEach(e => { e.inert = false; });
    if (f) f();
    else if (vorher && vorher.isConnected && vorher !== document.body) vorher.focus({ preventScroll: true });
  }
  RL.blattZu = zu;
  /* titel, inhalt (Elemente), knoepfe (Elemente). danach: läuft beim Schließen. ende: räumt den Inhalt auf, zum Beispiel Animationen. */
  RL.blatt = function (titel, inhalt, knoepfe = [], { danach, ende, klasse = '' } = {}) {
    if (!grund) {
      vorher = document.activeElement;
      grund = el('div', 'blatt-grund');
      [...document.body.children].forEach(e => { if (e.tagName !== 'SCRIPT') e.inert = true; });
      document.body.append(grund);
      grund.addEventListener('pointerdown', e => { if (e.target === grund) e.preventDefault(); });
    }
    if (aufraeumen) aufraeumen();
    aufraeumen = ende || null; if (danach !== undefined) beimSchliessen = danach;
    const b = el('section', 'blatt ' + klasse), kopf = el('header'), x = el('button', 'blatt-zu', '✕');
    b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', titel);
    x.type = 'button'; x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', zu);
    kopf.append(el('h2', '', titel), x);
    const mitte = el('div', 'blatt-inhalt'); mitte.append(...inhalt);
    b.append(kopf, mitte);
    if (knoepfe.length) { const f = el('footer'); f.append(...knoepfe); b.append(f); }
    grund.replaceChildren(b);
    (b.querySelector('footer .knopf:not(.leise)') || b.querySelector('.blatt-inhalt button') || x).focus({ preventScroll: true });
    return b;
  };
  // Solange das Blatt offen ist, bekommt das Spiel dahinter keine Tasten
  addEventListener('keydown', e => {
    if (!grund || document.querySelector('.jackpot')) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); zu(); }
  }, true);

  // ---------- Erklärkarten ----------
  RL.erklaeren = function (id, danach) {
    const t = thema(id), seiten = t.karten.length + 1;
    const seite = i => {
      const inhalt = [], knoepfe = [], c = t.karten[i];
      if (i) knoepfe.push(knopf('Zurück', () => seite(i - 1), 'leise'));
      if (c) {
        inhalt.push(el('h3', '', c.h), el('p', '', RL.fmt(c.t)));
        if (c.bild) inhalt.splice(1, 0, c.bild === 'PSE' ? RL.pseBild() : el('div', 'bild', c.bild));
        const d = el('div', 'denken', '<p><b>Denk kurz nach:</b> ' + RL.fmt(c.frage) + '</p>');
        const k = knopf('Antwort zeigen', () => { const p = el('p', 'loesung', RL.fmt(c.a)); k.replaceWith(p); p.scrollIntoView({ block: 'nearest' }); weiter.focus({ preventScroll: true }); }, 'leise');
        d.append(k); inhalt.push(d);
        const weiter = knopf('Weiter', () => seite(i + 1)); knoepfe.push(weiter);
      } else {
        const neu = STAND.gelesen(id), preis = stufe(id).preis;
        inhalt.push(el('h3', '', 'Das merkst du dir'), el('ul', 'merke', t.merke.map(m => '<li>' + RL.fmt(m) + '</li>').join('')));
        if (neu) { STAND.taler(preis); RL.ton('kauf'); inhalt.push(el('p', 'gewinn', 'Fürs Lesen bekommst du <b>' + zahl(preis) + ' Taler</b>. Das ist ein Los „' + LOSE[id].titel + '“ geschenkt!')); }
        knoepfe.push(knopf('Fertig', zu));
      }
      const b = RL.blatt(t.titel, inhalt, knoepfe, { danach, klasse: 'karten' });
      b.querySelector('header').append(el('span', 'seite', (i + 1) + ' von ' + seiten));
    };
    seite(0);
  };

  // ---------- Bonusaufgabe und freies Üben ----------
  const zuletzt = {};
  function ziehen(id) {
    const n = thema(id).aufgaben.length, wahl = [...Array(n).keys()].filter(i => !(zuletzt[id] || []).includes(i));
    const i = RL.eins(wahl); zuletzt[id] = (zuletzt[id] || []).concat(i).slice(-Math.floor(n / 2));
    const a = thema(id).aufgaben[i](); return RL.aufgabeGeht(a) ? a : ziehen(id);
  }
  // zurueck: was nach der Aufgabe kommt (sonst schließt das Blatt)
  RL.bonusaufgabe = function (id, danach) {
    const l = STAND.lernstand(id), echt = REGELN.bonusBereit(l), preis = REGELN.praemie(stufe(id), l.versuche);
    const fertig = ok => {
      const fuss = el('footer');
      if (echt && ok) {
        const n = STAND.stufeHoch(id); STAND.taler(preis); RL.ton('stufe');
        a.append(el('p', 'gewinn', '<b>+' + zahl(preis) + ' Taler.</b> „' + LOSE[id].titel + '“ ist jetzt <b>Stufe ' + n + '</b>' + (n === REGELN.HOECHSTE ? ': Thema gemeistert! ★★★★★' : '.')));
        const alle = RL.themen.filter(t => LOSE[t.id]);
        if (alle.every(t => STAND.lernstand(t.id).stufe === REGELN.HOECHSTE)) return RL.jackpot(0, zu, false, { titel: ['Alles', 'gemeistert'], text: 'Alle ' + alle.length + ' Themen sind auf Stufe 5. Du hast es drauf!' });
        fuss.append(knopf('Weiter', zu));
      } else {
        RL.ton(ok ? 'gut' : 'schlecht'); if (echt) STAND.bonusFalsch(id);
        if (!ok) fuss.append(knopf('Nachlesen', () => RL.erklaeren(id), 'leise'));
        fuss.append(knopf(echt ? 'Neue Aufgabe' : 'Nächste Aufgabe', () => RL.bonusaufgabe(id)));
      }
      b.append(fuss); fuss.lastChild.focus({ preventScroll: true });
      (a.querySelector('.gewinn') || a.querySelector('.meldung')).scrollIntoView({ block: 'nearest' });
    };
    const a = RL.aufgabe(ziehen(id), fertig);
    // Das Periodensystem darf man hier immer benutzen, außer wenn genau das gefragt ist
    if (!thema(id).ohnePSE) {
      const k = knopf('Periodensystem', () => { p.hidden = !p.hidden; k.setAttribute('aria-expanded', !p.hidden); if (!p.hidden) p.scrollIntoView({ block: 'nearest' }); }, 'leise klein'), p = RL.pseBild();
      p.hidden = true; k.setAttribute('aria-expanded', false); a.append(k, p);
    }
    const b = RL.blatt(echt ? 'Bonusaufgabe' : 'Üben', [el('p', 'unter', echt ? thema(id).titel + ', Stufe ' + l.stufe + ' von 5. Richtig bringt <b>' + zahl(preis) + ' Taler</b>. Falsch kostet nichts.' : thema(id).titel + '. Hier geht es nicht um Taler.'), a], [], { danach });
  };

  // ---------- Übersicht und Themenseite ----------
  const sterne = n => '<span class="sterne" role="img" aria-label="Stufe ' + n + ' von 5">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>';
  // Alle gemerkten Fehler eines Themas, auch über seine Varianten
  const fehlerVon = id => {
    const art = LOSE[id], v = art.varianten ? art.varianten.map((x, i) => [id + '#' + i, x]) : [[id, art]];
    return v.flatMap(([merk, x]) => STAND.fehler(merk).map(f => x.dinge.find(d => d.f === f)).filter(Boolean));
  };
  RL.heft = function (danach) {
    const offen = RL.themen.filter(t => offenesThema(t.id)), liste = el('ul', 'themen');
    offen.forEach(t => {
      const l = STAND.lernstand(t.id), s = REGELN.sicherheit(l.verlauf), n = fehlerVon(t.id).length, k = el('button', 'thema-knopf'), li = el('li');
      const info = [REGELN.bonusBereit(l) ? '<b>Bonusaufgabe wartet!</b>' : '', l.gelesen ? '' : 'Erklärung noch nicht gelesen', s === null ? '' : s + ' % richtig', n ? n + (n === 1 ? ' Fehler offen' : ' Fehler offen') : ''].filter(Boolean).join(' · ');
      k.type = 'button'; k.append(PIXEL.bild(LOSE[t.id].bild), el('span', '', '<b>' + t.titel + '</b>' + sterne(l.stufe) + '<small>' + (info || 'Noch nichts gerubbelt') + '</small>'));
      k.addEventListener('click', () => themenseite(t.id)); li.append(k); liste.append(li);
    });
    const alle = RL.themen.filter(t => LOSE[t.id]).length, fertig = offen.filter(t => STAND.lernstand(t.id).stufe === REGELN.HOECHSTE).length;
    RL.blatt('Lernheft', [el('p', 'unter', 'Hier steht alles, was du für die Lose brauchst. Gemeistert: <b>' + fertig + ' von ' + alle + '</b> Themen.'), liste, ...(offen.length < alle ? [el('p', 'unter', 'Neue Themen erscheinen hier, sobald du ihr Los freischaltest.')] : [])], [], { danach });
  };
  function themenseite(id) {
    const t = thema(id), l = STAND.lernstand(id), fehlt = REGELN.fehltBisBonus(l), bereit = REGELN.bonusBereit(l), f = fehlerVon(id), s = REGELN.sicherheit(l.verlauf);
    const inhalt = [el('p', '', t.ziel), el('p', '', sterne(l.stufe) + (l.stufe === REGELN.HOECHSTE ? ' Thema gemeistert!' : bereit ? ' Die Bonusaufgabe wartet auf dich.' : ' Noch <b>' + fehlt + '</b> Treffer bis zur Bonusaufgabe.') + (s === null ? '' : ' Zuletzt ' + s + ' % richtig.'))];
    const reihe = el('div', 'leiste');
    reihe.append(knopf('Erklärung' + (l.gelesen ? '' : ' (+' + zahl(stufe(id).preis) + ' Taler)'), () => RL.erklaeren(id), bereit ? 'leise' : ''));
    reihe.append(knopf(bereit ? 'Bonusaufgabe (+' + zahl(REGELN.praemie(stufe(id), l.versuche)) + ' Taler)' : 'Üben', () => RL.bonusaufgabe(id), bereit ? '' : 'leise'));
    inhalt.push(reihe);
    inhalt.push(el('h3', '', f.length ? 'Das hakt noch' : 'Deine Fehler'), f.length ? el('ul', 'merke', f.slice(-8).reverse().map(d => '<li>' + RL.fmt(d.text) + '</li>').join('')) : el('p', '', 'Zurzeit keine. Was du auf einem Los falsch machst, steht hier und kommt später noch einmal dran.'));
    RL.blatt(t.titel, inhalt, [knopf('Zurück', () => RL.heft(), 'leise')]);
  }

  // ---------- Heft auf dem Tisch ----------
  const heft = document.querySelector('.d-heft');
  heft.append(PIXEL.bild('heft'));
  RL.heftOeffnen = () => { if (!grund) RL.heft(RL.nachBlatt()); };
  heft.addEventListener('click', RL.heftOeffnen);
  STAND.beiAenderung(() => heft.classList.toggle('neu', RL.themen.some(t => offenesThema(t.id) && REGELN.bonusBereit(STAND.lernstand(t.id)))));
})();
