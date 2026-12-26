/* Speicher: Spielstand und Rekorde in localStorage. Läuft auch weiter, wenn der Browser das Speichern verbietet. */
window.STAND = (function () {
  'use strict';
  // Alter Spielname im Schlüssel: nicht ändern, sonst geht der Spielstand verloren
  const SCHLUESSEL = 'rubbellabor.v1';
  const stand = { taler: 0, verdient: 0, bestesLos: 0, teller: 0, pfand: 0, erklaert: 0, muenze: 0, kraft: 0, glueck: 0 };
  const gesehen = {}; // je Los: gezeigte Dinge, das älteste zuerst
  let frei = []; // freigeschaltete Lose
  try {
    const alt = JSON.parse(localStorage.getItem(SCHLUESSEL)) || {};
    for (const k in stand) if (Number.isFinite(alt[k]) && alt[k] >= 0) stand[k] = Math.floor(alt[k]);
    for (const id in alt.gesehen) if (Array.isArray(alt.gesehen[id])) gesehen[id] = alt.gesehen[id].filter(f => typeof f === 'string');
    // Ältere Spielstände kannten kein Freischalten: schon gespielte Lose bleiben offen
    frei = Array.isArray(alt.frei) ? alt.frei.filter(f => typeof f === 'string') : Object.keys(gesehen).filter(id => !id.includes('#'));
    // Lose gekauft, aber vor dem ersten Rubbeln die Seite geschlossen: Geld zurück
    stand.taler += stand.pfand; stand.pfand = 0;
  } catch (e) { /* kein oder kaputter Spielstand: neu anfangen */ }

  const horcher = [];
  const sichern = () => {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify({ ...stand, gesehen, frei })); } catch (e) { /* nur für diese Sitzung */ }
    horcher.forEach(f => f(stand));
  };
  return {
    stand,
    beiAenderung(f) { horcher.push(f); f(stand); },
    gesehen: id => gesehen[id] || [],
    merken(id, namen) { gesehen[id] = (gesehen[id] || []).filter(f => !namen.includes(f)).concat(namen); sichern(); },
    // Gibt zurück, um wie viel sich das Guthaben wirklich geändert hat (nie unter 0)
    taler(n) {
      const vorher = stand.taler;
      stand.taler = Math.max(0, vorher + n);
      if (n > 0) stand.verdient += n;
      sichern();
      return stand.taler - vorher;
    },
    kaufen(preis) { stand.taler -= preis; stand.pfand += preis; sichern(); },
    pfandWeg(preis) { stand.pfand = Math.max(0, stand.pfand - preis); sichern(); },
    erklaert() { stand.erklaert = 1; sichern(); },
    verbessern(name, preis) { stand.taler -= preis; stand[name]++; sichern(); },
    istFrei: id => frei.includes(id),
    freischalten(id, preis) { stand.taler -= preis; frei.push(id); sichern(); },
    tellerFertig(lohn) { stand.teller++; this.taler(lohn); },
    losFertig(gewinn) { const neu = gewinn > stand.bestesLos; if (neu) { stand.bestesLos = gewinn; sichern(); } return neu; }
  };
})();
