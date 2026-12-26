/* Regeln: reine Spiellogik ohne Seite und Zeichnung. Getestet in tests/logik.test.js */
window.REGELN = (function () {
  'use strict';
  const FELDER = 6, GANZ = .78; // ab diesem Anteil gilt ein Feld als freigerubbelt
  const WERT = { richtig: 5, falsch: -3, perfekt: 10 };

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

  // Sechs Felder, davon 2 bis 4 richtig, in zufälliger Reihenfolge
  function zusammenstellen(dinge, reihe) {
    const n = RL.zufall(2, 4);
    return RL.mischen(ziehen(dinge.filter(d => d.gut), n, reihe).concat(ziehen(dinge.filter(d => !d.gut), FELDER - n, reihe)));
  }

  const istFrei = (weg, voll) => weg / voll >= GANZ;
  const punkte = ding => ding.gut ? WERT.richtig : WERT.falsch;

  // felder: [{ ding, offen }]
  function abrechnen(felder) {
    const verpasst = felder.filter(f => f.ding.gut && !f.offen);
    const perfekt = !verpasst.length && !felder.some(f => !f.ding.gut && f.offen);
    return { verpasst, perfekt, extra: perfekt ? WERT.perfekt : 0 };
  }

  return { FELDER, WERT, ziehen, zusammenstellen, istFrei, punkte, abrechnen };
})();
