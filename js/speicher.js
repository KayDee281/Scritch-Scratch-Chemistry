/* Speicher: Spielstand und Rekorde in localStorage. Läuft auch weiter, wenn der Browser das Speichern verbietet. */
window.STAND = (function () {
  'use strict';
  const SCHLUESSEL = 'rubbellabor.v1';
  const stand = { taler: 0, verdient: 0, bestesLos: 0 };
  try {
    const alt = JSON.parse(localStorage.getItem(SCHLUESSEL)) || {};
    for (const k in stand) if (Number.isFinite(alt[k]) && alt[k] >= 0) stand[k] = Math.floor(alt[k]);
  } catch (e) { /* kein oder kaputter Spielstand: neu anfangen */ }

  const horcher = [];
  const sichern = () => {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(stand)); } catch (e) { /* nur für diese Sitzung */ }
    horcher.forEach(f => f(stand));
  };
  return {
    stand,
    beiAenderung(f) { horcher.push(f); f(stand); },
    // Gibt zurück, um wie viel sich das Guthaben wirklich geändert hat (nie unter 0)
    taler(n) {
      const vorher = stand.taler;
      stand.taler = Math.max(0, vorher + n);
      if (n > 0) stand.verdient += n;
      sichern();
      return stand.taler - vorher;
    },
    losFertig(gewinn) { const neu = gewinn > stand.bestesLos; if (neu) { stand.bestesLos = gewinn; sichern(); } return neu; }
  };
})();
