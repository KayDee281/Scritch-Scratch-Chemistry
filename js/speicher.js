/* Speicher: Spielstand und Rekorde in localStorage. Läuft auch weiter, wenn der Browser das Speichern verbietet. */
window.STAND = (function () {
  'use strict';
  // Alter Spielname im Schlüssel: nicht ändern, sonst geht der Spielstand verloren
  const SCHLUESSEL = 'rubbellabor.v1';
  const stand = { taler: 0, verdient: 0, bestesLos: 0 };
  const gesehen = {}; // je Los: gezeigte Dinge, das älteste zuerst
  try {
    const alt = JSON.parse(localStorage.getItem(SCHLUESSEL)) || {};
    for (const k in stand) if (Number.isFinite(alt[k]) && alt[k] >= 0) stand[k] = Math.floor(alt[k]);
    for (const id in alt.gesehen) if (Array.isArray(alt.gesehen[id])) gesehen[id] = alt.gesehen[id].filter(f => typeof f === 'string');
  } catch (e) { /* kein oder kaputter Spielstand: neu anfangen */ }

  const horcher = [];
  const sichern = () => {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify({ ...stand, gesehen })); } catch (e) { /* nur für diese Sitzung */ }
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
    losFertig(gewinn) { const neu = gewinn > stand.bestesLos; if (neu) { stand.bestesLos = gewinn; sichern(); } return neu; }
  };
})();
