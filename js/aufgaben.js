/* Aufgaben: zeichnet eine Aufgabe aus inhalt/*.js und prüft die Antwort. RL.aufgabe(a, fertig) liefert ein Element, fertig(richtig) kommt genau einmal. */
(function () {
  'use strict';
  const el = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html !== undefined) e.innerHTML = html; return e; };
  const knopf = (klasse, html, tun) => { const k = el('button', klasse, html); k.type = 'button'; k.addEventListener('click', tun); return k; };
  const minus = n => String(n).replace('-', '−');

  // Zahl mit Minus- und Plusknopf
  function zaehler(name, start, min, max, beiAenderung) {
    const w = el('span', 'zaehler'), f = el('input'); f.type = 'text'; f.inputMode = 'numeric'; f.setAttribute('aria-label', name.replace(/[{}^]/g, ''));
    f.value = start; f.maxLength = 3;
    const setzen = n => { f.value = Math.max(min, Math.min(max, n)); beiAenderung(); }, wert = () => Math.max(min, Math.min(max, parseInt(f.value, 10) || 0));
    f.addEventListener('input', beiAenderung); f.addEventListener('focus', () => f.select()); f.addEventListener('blur', () => { f.value = wert(); });
    const a = knopf('', '−', () => setzen(wert() - 1)), b = knopf('', '+', () => setzen(wert() + 1));
    a.setAttribute('aria-label', name + ' weniger'); b.setAttribute('aria-label', name + ' mehr');
    w.append(a, f, b); w.wert = wert; w.setzen = setzen;
    w.sperren = () => { a.disabled = b.disabled = f.disabled = true; };
    return w;
  }

  /* Jeder Bauplan füllt den Kasten k und gibt eine Prüfung zurück: null = noch nicht fertig (mit melden), sonst { ok, warum }.
     Bei Auswahlfragen prüft schon das Antippen (sofort). */
  const BAU = {
    wahl(a, k, { sofort }) {
      const alle = RL.mischen([[a.richtig, null], ...a.falsch]);
      alle.forEach(([text, warum]) => {
        const b = knopf('antwort', RL.fmt(text), () => {
          alle.forEach((_, i) => { const x = k.children[i]; x.disabled = true; if (alle[i][1] === null) x.classList.add('ja'); });
          if (warum !== null) b.classList.add('nein');
          sofort({ ok: warum === null, warum });
        });
        k.append(b);
      });
    },

    sortieren(a, k, { melden }) {
      const wahl = a.dinge.map(() => -1);
      a.dinge.forEach(([text], i) => {
        const z = el('div', 'zeile'), g = el('div', 'faecher'); g.setAttribute('role', 'group');
        z.append(el('span', '', RL.fmt(text)), g);
        a.faecher.forEach((f, j) => g.append(knopf('fach-knopf', RL.fmt(f), () => { wahl[i] = j; [...g.children].forEach((x, m) => x.setAttribute('aria-pressed', m === j)); })));
        [...g.children].forEach(x => x.setAttribute('aria-pressed', false)); k.append(z);
      });
      return () => {
        if (wahl.includes(-1)) return melden('Ordne erst alles zu.');
        const falsch = a.dinge.filter((d, i) => d[1] !== wahl[i]);
        a.dinge.forEach((d, i) => { const z = k.children[i]; z.classList.add(d[1] === wahl[i] ? 'ja' : 'nein'); [...z.lastChild.children].forEach(x => { x.disabled = true; }); });
        return { ok: !falsch.length, warum: falsch.map(d => d[0] + ' → **' + a.faecher[d[1]] + '**').join('\n') };
      };
    },

    luecke(a, k, { melden }) {
      const text = el('p', 'lueckentext'), vorrat = el('div', 'kaertchen'), luecken = [];
      a.text.split('___').forEach((t, i, alle) => {
        text.insertAdjacentHTML('beforeend', RL.fmt(t));
        if (i < alle.length - 1) { const l = knopf('luecke', '…', () => { if (l.karte) { l.karte.hidden = false; l.karte = null; l.innerHTML = '…'; } }); l.setAttribute('aria-label', 'Lücke ' + (i + 1)); luecken.push(l); text.append(l); }
      });
      RL.mischen([...a.antworten, ...a.extra]).forEach(w => {
        const c = knopf('karte', RL.fmt(w), () => { const l = luecken.find(x => !x.karte); if (!l) return; l.karte = c; l.innerHTML = c.innerHTML; c.hidden = true; }); c.wort = w; vorrat.append(c);
      });
      k.append(text, vorrat);
      return () => {
        if (luecken.some(l => !l.karte)) return melden('Es ist noch eine Lücke offen. Tippe auf ein Kärtchen.');
        const falsch = luecken.map((l, i) => [l, i]).filter(([l, i]) => l.karte.wort !== a.antworten[i]);
        luecken.forEach((l, i) => { l.disabled = true; l.classList.add(l.karte.wort === a.antworten[i] ? 'ja' : 'nein'); }); [...vorrat.children].forEach(c => { c.disabled = true; });
        return { ok: !falsch.length, warum: falsch.map(([, i]) => (luecken.length > 1 ? 'Lücke ' + (i + 1) + ': ' : '') + '**' + a.antworten[i] + '**').join('\n') };
      };
    },

    zahlen(a, k) {
      const live = el('div', 'live'), zeigen = () => { if (a.live) live.innerHTML = a.live(z.map(x => x.wert())); };
      if (a.live) k.append(live);
      const z = a.felder.map(([name]) => { const x = zaehler(name, 0, 0, 999, () => zeigen()), r = el('label', 'zeile'); r.append(el('span', '', RL.fmt(name)), x); k.append(r); return x; });
      zeigen();
      return () => {
        const falsch = a.felder.filter((f, i) => z[i].wert() !== f[1]);
        z.forEach((x, i) => { x.sperren(); x.parentNode.classList.add(x.wert() === a.felder[i][1] ? 'ja' : 'nein'); });
        return { ok: !falsch.length, warum: falsch.map(f => f[0] + ': **' + minus(f[1]) + '**').join('\n') };
      };
    },

    ausgleichen(a, k, { melden }) {
      const formeln = a.links.concat(a.rechts), n = a.links.length, reihe = el('div', 'gleichung'), tabelle = el('table', 'zaehltabelle');
      const elemente = [...new Set(formeln.flatMap(f => Object.keys(RL.atome(f))))];
      const summe = (von, bis, e) => formeln.slice(von, bis).reduce((s, f, i) => s + (RL.atome(f)[e] || 0) * z[von + i].wert(), 0);
      const zeigen = () => { tabelle.innerHTML = '<tr><th>Atome</th><th>links</th><th>rechts</th><th></th></tr>' + elemente.map(e => { const l = summe(0, n, e), r = summe(n, formeln.length, e); return `<tr><th>${e}</th><td>${l}</td><td>${r}</td><td>${l === r ? '✓' : '≠'}</td></tr>`; }).join(''); };
      const z = formeln.map(f => zaehler(f, 1, 1, 20, () => zeigen()));
      formeln.forEach((f, i) => { if (i) reihe.append(el('b', '', i === n ? '→' : '+')); const t = el('span', 'teil'); t.append(z[i], el('span', '', RL.formel(f))); reihe.append(t); });
      k.append(reihe, tabelle); zeigen();
      return () => {
        const ok = z.every((x, i) => x.wert() === a.loesung[i]);
        if (!ok && elemente.every(e => summe(0, n, e) === summe(n, formeln.length, e))) return melden('Ausgeglichen! Aber es geht noch mit kleineren Zahlen.');
        z.forEach(x => x.sperren()); return { ok, warum: '' };
      };
    },

    salz(a, k) {
      const live = el('p', 'live'), zeigen = () => { live.innerHTML = 'Plus: <b>' + z[0].wert() * a.kq + '</b> · Minus: <b>' + z[1].wert() * a.aq + '</b>'; };
      const z = [a.kat, a.an].map(f => { const x = zaehler(f, 1, 1, 6, () => zeigen()), r = el('label', 'zeile'); r.append(el('span', '', RL.formel(f)), x); k.append(r); return x; });
      k.append(live); zeigen();
      const g = RL.ggt(a.kq, a.aq), soll = [a.aq / g, a.kq / g];
      return () => { z.forEach((x, i) => { x.sperren(); x.parentNode.classList.add(x.wert() === soll[i] ? 'ja' : 'nein'); }); return { ok: z.every((x, i) => x.wert() === soll[i]), warum: '' }; };
    },

    kaestchen(a, k, { melden }) {
      const soll = RL.besetzung(a.e), PFEIL = ['', '↑', '↑↓'], reihe = el('div', 'orbitale'), stand = el('p', 'live'), werte = soll.map(([, n]) => Array(n).fill(0));
      const gesamt = () => werte.flat().reduce((x, y) => x + y, 0), zeigen = () => { stand.textContent = gesamt() + ' von ' + a.e + ' Elektronen verteilt'; };
      soll.forEach(([name, n], i) => {
        const g = el('div', 'orbital'), b = el('div');
        for (let j = 0; j < n; j++) { const x = knopf('kasten', '', () => { werte[i][j] = (werte[i][j] + 1) % 3; x.textContent = PFEIL[werte[i][j]]; schild(); zeigen(); }), schild = () => x.setAttribute('aria-label', name + ', Kästchen ' + (j + 1) + ': ' + (['leer', 'ein Pfeil', 'zwei Pfeile'][werte[i][j]])); schild(); b.append(x); }
        g.append(b, el('span', '', name)); reihe.append(g);
      });
      k.append(reihe, stand); zeigen();
      return () => {
        if (!gesamt()) return melden('Tippe auf ein Kästchen, um Pfeile einzusetzen.');
        const zuviel = soll.filter(([, , x], i) => werte[i].reduce((p, q) => p + q, 0) !== x), hund = soll.filter((_, i) => werte[i].includes(2) && werte[i].includes(0));
        [...reihe.querySelectorAll('button')].forEach(x => { x.disabled = true; });
        return { ok: !zuviel.length && !hund.length, warum: gesamt() !== a.e ? 'Es müssen **' + a.e + '** Elektronen sein, du hast ' + gesamt() + '.' : zuviel.length ? 'Fülle von links nach rechts: ' + soll.filter(b => b[2]).map(b => b[0] + ' mit ' + b[2]).join(', ') + '.' : hund.length ? 'Bei **' + hund[0][0] + '** kommt erst in jedes Kästchen ein Pfeil, dann wird gepaart (Hund).' : '' };
      };
    }
  };

  RL.aufgabeGeht = a => a.typ in BAU;
  RL.zaehler = zaehler;
  RL.aufgabe = function (a, fertig) {
    const w = el('div', 'aufgabe'), k = el('div', 'loesungsfeld typ-' + a.typ), meldung = el('div', 'meldung'), leiste = el('div', 'leiste');
    meldung.setAttribute('role', 'status');
    const melden = t => { meldung.innerHTML = RL.fmt(t); return null; };
    const ende = ({ ok, warum }) => {
      leiste.remove();
      meldung.className = 'meldung ergebnis ' + (ok ? 'gut' : 'schlecht');
      meldung.innerHTML = '<b>' + (ok ? '✓ Richtig!' : '✗ Noch nicht.') + '</b> ' + (warum ? RL.fmt(warum) + '<br>' : '') + RL.fmt(a.erkl || '');
      fertig(ok);
    };
    w.append(el('p', 'frage', RL.fmt(a.q)));
    if (a.bild) w.append(el('div', 'bild', a.bild));
    w.append(k);
    const pruefen = BAU[a.typ](a, k, { sofort: ende, melden });
    if (a.tipp) leiste.append(knopf('knopf leise', 'Tipp', () => melden('**Tipp:** ' + a.tipp)));
    if (pruefen) leiste.append(knopf('knopf', 'Prüfen', () => { const e = pruefen(); if (e) ende(e); }));
    w.append(meldung, leiste);
    return w;
  };
})();
