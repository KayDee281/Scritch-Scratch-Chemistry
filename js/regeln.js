/* Regeln: reine Spiellogik ohne Seite und Zeichnung. Getestet in tests/logik.test.js */
window.REGELN = (function () {
  'use strict';
  const GANZ = .78; // ab diesem Anteil gilt ein Feld als freigerubbelt
  const TELLER = 3; // Lohn für einen sauberen Teller

  /* Preisleiter: Wert eines richtigen Feldes je Thema, vom ersten bis zum letzten Los.
     Alles andere hängt fest daran, damit jedes Los gleich fair ist:
     Fehler −60 %, fehlerfrei +200 %, Los kaufen 160 %, freischalten 16-mal der Wert des vorigen Loses. */
  const WERTE = [5, 15, 25, 40, 60, 90, 130, 200, 300, 450, 650, 900, 1250, 1750, 2500, 3500, 5000, 7000, 9500, 13000, 17500, 24000];
  const stufe = i => {
    const w = WERTE[Math.min(i, WERTE.length - 1)];
    return { richtig: w, falsch: -w * 3 / 5, perfekt: w * 2, preis: w * 8 / 5, frei: i ? WERTE[Math.min(i, WERTE.length) - 1] * 16 : 0 };
  };

  /* Wie viele Felder richtig sind, mit Gewicht. Nur 1 Treffer = Niete: Sie bringt weniger, als das Los kostet,
     auch wenn man alles weiß. Dafür gibt es ab und zu Glückslose mit fast nur Treffern. */
  const TREFFER = {
    4: [[1, 20], [2, 45], [3, 35]],
    5: [[1, 20], [2, 35], [3, 30], [4, 15]],
    6: [[1, 20], [2, 25], [3, 30], [4, 18], [5, 7]]
  };
  function anzahlRichtig(felder) {
    const t = TREFFER[felder]; let z = Math.random() * t.reduce((a, x) => a + x[1], 0);
    for (const [n, g] of t) if ((z -= g) < 0) return n;
    return t[0][0];
  }

  /* Zieht n Dinge, die möglichst lange nicht dran waren: erst alle ungesehenen,
     danach zufällig aus der länger nicht gezeigten Hälfte. reihe: gezeigte Namen, ältester zuerst. */
  function ziehen(dinge, n, reihe) {
    const neu = dinge.filter(d => !reihe.includes(d.f));
    const wahl = RL.probe(neu, Math.min(n, neu.length));
    if (wahl.length < n) {
      const alt = dinge.filter(d => reihe.includes(d.f)).sort((a, b) => reihe.indexOf(a.f) - reihe.indexOf(b.f));
      const fehlt = n - wahl.length;
      wahl.push(...RL.probe(alt.slice(0, Math.max(fehlt, Math.floor(dinge.length / 2))), fehlt));
    }
    return wahl;
  }

  // Mindestens ein richtiges und ein falsches Feld, in zufälliger Reihenfolge
  function zusammenstellen(dinge, reihe, felder) {
    const n = anzahlRichtig(felder);
    return RL.mischen(ziehen(dinge.filter(d => d.gut), n, reihe).concat(ziehen(dinge.filter(d => !d.gut), felder - n, reihe)));
  }

  const istFrei = (weg, voll) => weg / voll >= GANZ;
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

  return { TELLER, WERTE, TREFFER, stufe, anzahlRichtig, verrechnen, ziehen, zusammenstellen, istFrei, punkte, abrechnen };
})();
