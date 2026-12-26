/* Leisten: Taler, Lose und Geräte links, Verbesserungen rechts, dazu die Gegenstände im Raum */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const neu = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text !== undefined) e.textContent = text; return e; };

  const VERBESSERUNGEN = [
    { bild: 'muenze', name: 'Münzgröße', was: 'muenze' },
    { bild: 'kraft', name: 'Rubbelkraft', was: 'kraft' },
    { bild: 'glueck', name: 'Glück', was: 'glueck' }
  ];

  ['telefon', 'waschbecken'].forEach(n => $('.d-' + n).append(PIXEL.bild(n)));
  [0, 1, 2].forEach(i => $('.d-eimer').append(PIXEL.bild('eimer' + i)));
  $('#taler').prepend(PIXEL.bild('taler'));

  const zahl = n => n.toLocaleString('de-DE');

  // ---------- Teller waschen: immer da, immer gratis ----------
  {
    const li = neu('li'), k = neu('button', 'los job'), text = neu('span', 'text');
    text.append(neu('span', 'name', 'Teller waschen'), neu('span', 'thema', 'Nebenjob: +' + REGELN.TELLER + ' je Teller'), neu('span', 'preis', 'gratis'));
    k.append(PIXEL.bild('teller'), text); k.addEventListener('click', () => RL.tellerWaehlen());
    li.append(k); $('#lose').append(li);
  }

  // ---------- Lose ----------
  // Lange Wörter dürfen in der schmalen Leiste getrennt werden (weiches Trennzeichen)
  const trennen = s => s.replace(/(Advents|Reaktions|Elektronenpaar)(?=[a-z])/g, '$1\u00ad');
  RL.themen.forEach((t, i) => {
    const frei = !!LOSE[t.id], li = neu('li'), k = neu('button', 'los' + (frei ? '' : ' zu'));
    const text = neu('span', 'text');
    if (frei) {
      k.dataset.id = t.id;
      text.append(neu('span', 'name', trennen(LOSE[t.id].titel)), neu('span', 'thema', trennen(t.titel)));
      const s = REGELN.stufe(i), preis = neu('span', 'preis'); text.append(preis);
      const stufe = neu('span', 'stufe'), wort = neu('span'), balken = neu('i'); stufe.append(wort, balken); text.append(stufe);
      k.addEventListener('click', () => RL.losWaehlen(t.id));
      STAND.beiAenderung(st => {
        const offen = !s.frei || STAND.istFrei(t.id), kostet = offen ? s.preis : s.frei;
        k.classList.toggle('neu', !offen);
        preis.textContent = (offen ? '' : 'Neu: ') + zahl(kostet) + ' Taler';
        preis.classList.toggle('teuer', st.taler < kostet || (!offen && STAND.lernstand(RL.themen[i - 1].id).stufe < REGELN.FREI_AB));
        // Stufe und Weg bis zur nächsten Bonusaufgabe
        const l = STAND.lernstand(t.id), bereit = REGELN.bonusBereit(l), ab = REGELN.LERNSTUFEN[l.stufe - 2] || 0, bis = REGELN.LERNSTUFEN[l.stufe - 1];
        wort.textContent = bereit ? 'Bonusaufgabe!' : 'Stufe ' + l.stufe; stufe.classList.toggle('bereit', bereit);
        balken.style.setProperty('--voll', bis ? Math.min(1, Math.max(0, (l.punkte - ab) / (bis - ab))) * 100 + '%' : '100%');
      });
      k.append(PIXEL.bild(LOSE[t.id].bild), text);
    } else {
      k.disabled = true;
      text.append(neu('span', 'name', 'Gesperrt'));
      k.append(PIXEL.bild('schloss'), text);
    }
    li.append(k); $('#lose').append(li);
  });

  // ---------- Verbesserungen ----------
  VERBESSERUNGEN.forEach(v => {
    const li = neu('li'), k = neu('button', 'verb'), text = neu('span', 'text');
    v.schild = neu('span', 'preis');
    v.stufe = neu('span', 'stufe'); v.knopf = k;
    text.append(neu('span', 'name', v.name), v.schild, v.stufe);
    k.append(PIXEL.bild(v.bild), text);
    k.disabled = true;
    k.addEventListener('click', () => { const preis = REGELN.VERBESSERN[v.was][STAND.stand[v.was]]; if (STAND.stand.taler >= preis) { STAND.verbessern(v.was, preis); RL.ton('kauf'); } });
    li.append(k); $('#verbesserungen').append(li);
  });

  STAND.beiAenderung(s => {
    $('#taler b').textContent = zahl(s.taler);
    VERBESSERUNGEN.forEach(v => {
      const preis = REGELN.VERBESSERN[v.was][s[v.was]];
      v.schild.textContent = preis ? zahl(preis) + ' Taler' : 'fertig';
      v.stufe.textContent = 'Stufe ' + (s[v.was] + 1);
      v.schild.classList.toggle('teuer', s.taler < preis);
      v.knopf.disabled = !(s.taler >= preis);
    });
  });

  // ---------- Reiter ----------
  const reiter = [...document.querySelectorAll('[role=tab]')];
  const waehlen = r => reiter.forEach(x => {
    const an = x === r;
    x.setAttribute('aria-selected', an); x.tabIndex = an ? 0 : -1;
    document.getElementById(x.getAttribute('aria-controls')).hidden = !an;
  });
  reiter.forEach((r, i) => {
    r.addEventListener('click', () => waehlen(r));
    r.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const z = reiter[(i + 1) % reiter.length]; waehlen(z); z.focus();
    });
  });
})();
