/* Regeln: reine Spiellogik ohne Seite und Zeichnung. Getestet in tests/logik.test.js */
window.REGELN = (function () {
  'use strict';
  const GANZ = .78; // ab diesem Anteil gilt ein Feld als freigerubbelt
  const TELLER = 3; // Lohn für einen sauberen Teller

  /* Preisleiter: Wert eines richtigen Feldes je Thema, vom ersten bis zum letzten Los.
     Alles andere hängt fest daran, damit jedes Los gleich fair ist:
     Fehler −60 %, fehlerfrei +200 %, Los kaufen 160 %, freischalten 12-mal der Wert des vorigen Loses.
     Wer etwa drei Viertel weiß, macht Gewinn. Wer blind alles aufrubbelt, verliert. */
  const WERTE = [5, 10, 15, 20, 30, 40, 50, 75, 100, 150, 200, 300, 400, 500, 750, 1000, 1250, 1500, 2000, 2500, 3000, 4000];
  const stufe = i => {
    const w = WERTE[Math.min(i, WERTE.length - 1)];
    return { richtig: w, falsch: -w * 3 / 5, perfekt: w * 2, preis: w * 8 / 5, frei: i ? WERTE[Math.min(i, WERTE.length) - 1] * 12 : 0 };
  };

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

  // Mindestens 2 richtige und 2 falsche Felder, in zufälliger Reihenfolge
  function zusammenstellen(dinge, reihe, felder) {
    const n = RL.zufall(2, felder - 2);
    return RL.mischen(ziehen(dinge.filter(d => d.gut), n, reihe).concat(ziehen(dinge.filter(d => !d.gut), felder - n, reihe)));
  }

  const istFrei = (weg, voll) => weg / voll >= GANZ;
  const punkte = (ding, s) => ding.gut ? s.richtig : s.falsch;

  // felder: [{ ding, offen }]
  function abrechnen(felder, s) {
    const verpasst = felder.filter(f => f.ding.gut && !f.offen);
    const perfekt = !verpasst.length && !felder.some(f => !f.ding.gut && f.offen);
    return { verpasst, perfekt, extra: perfekt ? s.perfekt : 0 };
  }

  return { TELLER, WERTE, stufe, ziehen, zusammenstellen, istFrei, punkte, abrechnen };
})();
