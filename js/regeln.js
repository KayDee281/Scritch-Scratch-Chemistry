/* Regeln: reine Spiellogik ohne Seite und Zeichnung. Getestet in tests/logik.test.js */
window.REGELN = (function () {
  'use strict';
  const GANZ = .78; // ab diesem Anteil gilt ein Feld als freigerubbelt (ohne Verbesserung)
  // Verbesserungen: Preis je Stufe. Münzgröße macht die Münze breiter, Rubbelkraft lässt Felder früher aufspringen,
  // Glück macht Nieten seltener.
  const VERBESSERN = { muenze: [50, 150, 450, 1350, 4000], kraft: [50, 150, 450, 1350, 4000], glueck: [100, 300, 900, 2700, 8000] };
  const nieten = glueck => .2 - glueck * .03; // Anteil der Nieten: 20 % ohne Glück, 5 % auf der höchsten Stufe
  const muenzRadius = stufe => 5 + stufe * .8;
  const TELLER = 3; // Lohn für einen sauberen Teller

  /* Preisleiter: Wert eines richtigen Feldes je Thema, vom ersten bis zum letzten Los.
     Alles andere hängt fest daran, damit jedes Los gleich fair ist:
     Fehler −60 %, fehlerfrei +200 %, Los kaufen 120 %, freischalten 3-mal der Wert des vorigen Loses.
     So abgestimmt, dass das ganze Spiel mit 22 Losen etwa 30 Minuten dauert (Test „Spieldauer“). */
  const WERTE = [5, 15, 25, 35, 45, 60, 75, 95, 120, 150, 190, 240, 300, 380, 480, 600, 750, 950, 1200, 1500, 1900, 2400];
  const stufe = i => {
    const w = WERTE[Math.min(i, WERTE.length - 1)];
    return { richtig: w, falsch: -w * 3 / 5, perfekt: w * 2, preis: w * 6 / 5, frei: i ? WERTE[Math.min(i, WERTE.length) - 1] * 3 : 0 };
  };

  /* Wie viele Felder richtig sind, wenn es keine Niete ist, mit Gewicht. Nur 1 Treffer = Niete (Anteil: nieten()): Sie bringt weniger, als das Los kostet,
     auch wenn man alles weiß. Dafür gibt es ab und zu Glückslose mit fast nur Treffern. */
  const TREFFER = {
    4: [[2, 58], [3, 22]],
    5: [[2, 38], [3, 30], [4, 12]],
    6: [[2, 26], [3, 30], [4, 18], [5, 6]]
  };
  function anzahlRichtig(felder, glueck = 0) {
    if (Math.random() < nieten(glueck)) return 1;
    const t = TREFFER[felder]; let z = Math.random() * t.reduce((a, x) => a + x[1], 0);
    for (const [n, g] of t) if ((z -= g) < 0) return n;
    return t[0][0];
  }

  /* Zieht n Dinge, die möglichst lange nicht dran waren: erst alle ungesehenen,
     danach zufällig aus der länger nicht gezeigten Hälfte (die 10 neuesten bleiben immer draußen). reihe: gezeigte Namen, ältester zuerst. */
  function ziehen(dinge, n, reihe) {
    const neu = dinge.filter(d => !reihe.includes(d.f));
    const wahl = RL.probe(neu, Math.min(n, neu.length));
    if (wahl.length < n) {
      const alt = dinge.filter(d => reihe.includes(d.f)).sort((a, b) => reihe.indexOf(a.f) - reihe.indexOf(b.f));
      const fehlt = n - wahl.length;
      wahl.push(...RL.probe(alt.slice(0, Math.max(fehlt, Math.min(Math.floor(dinge.length / 2), dinge.length - 10))), fehlt));
    }
    return wahl;
  }

  // Mindestens ein richtiges und ein falsches Feld, in zufälliger Reihenfolge
  function zusammenstellen(dinge, reihe, felder, glueck) {
    const gut = dinge.filter(d => d.gut), n = Math.min(anzahlRichtig(felder, glueck), gut.length);
    return RL.mischen(ziehen(gut, n, reihe).concat(ziehen(dinge.filter(d => !d.gut), felder - n, reihe)));
  }

  /* Inhalt für ein neues Los. Ein Los hat eine feste Aufgabe oder mehrere varianten, die sich abwechseln.
     Das Gedächtnis (STAND) sorgt dafür, dass sich Varianten und Felder möglichst spät wiederholen. */
  function neuesLos(id, art, stand) {
    let v = art, merk = id;
    if (art.varianten) {
      const [w] = ziehen(art.varianten.map((_, i) => ({ f: String(i) })), 1, stand.gesehen(id + '#'));
      stand.merken(id + '#', [w.f]); v = art.varianten[w.f]; merk = id + '#' + w.f;
    }
    const dinge = zusammenstellen(v.dinge, stand.gesehen(merk), art.plaetze.length, stand.stand.glueck);
    stand.merken(merk, dinge.map(d => d.f));
    return { v, dinge };
  }

  const istFrei = (weg, voll, kraft = 0) => weg / voll >= GANZ - kraft * .04;
  const punkte = (ding, s) => ding.gut ? s.richtig : s.falsch;

  // felder: [{ ding, offen }]
  function abrechnen(felder, s) {
    const gut = felder.filter(f => f.ding.gut), verpasst = gut.filter(f => !f.offen);
    const perfekt = !verpasst.length && !felder.some(f => !f.ding.gut && f.offen);
    const art = gut.length === 1 ? 'niete' : gut.length >= felder.length - 1 ? 'glueck' : 'normal';
    return { verpasst, perfekt, art, extra: perfekt && art !== 'niete' ? s.perfekt : 0 };
  }

  /* Guthaben fällt nie unter 0. Was nicht bezahlt werden kann, wird mit den nächsten Treffern verrechnet,
     solange noch Lose auf dem Tisch liegen. Sonst wären Fehler mit leerer Kasse umsonst. */
  function verrechnen(taler, schuld, n) {
    const summe = taler - schuld + n;
    return summe >= 0 ? { taler: summe, schuld: 0 } : { taler: 0, schuld: -summe };
  }

  return { TELLER, VERBESSERN, muenzRadius, nieten, WERTE, TREFFER, stufe, anzahlRichtig, verrechnen, ziehen, zusammenstellen, neuesLos, istFrei, punkte, abrechnen };
})();
