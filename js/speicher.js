/* Speicher: Spielstand und Rekorde in localStorage. Läuft auch weiter, wenn der Browser das Speichern verbietet. */
window.STAND = (function () {
  'use strict';
  // Alter Spielname im Schlüssel: nicht ändern, sonst geht der Spielstand verloren
  const SCHLUESSEL = 'rubbellabor.v1';
  const stand = { taler: 0, verdient: 0, bestesLos: 0, teller: 0, pfand: 0, erklaert: 0, muenze: 0, kraft: 0, glueck: 0, serie: 0, ladung: 0, musik: 1 };
  const gesehen = {}; // je Los: gezeigte Dinge, das älteste zuerst
  let frei = []; // freigeschaltete Lose
  const lernen = {}; // je Thema: Treffer, Stufe, Erklärung gelesen, Versuche an der Bonusaufgabe, letzte Entscheidungen als 1 und 0
  const fehler = {}; // je Los (bei Varianten je Variante): was zuletzt falsch war, das älteste zuerst
  const geraete = {}; // gekaufte Geräte: 1 an, 0 aus
  const LEER = { punkte: 0, stufe: 1, gelesen: 0, versuche: 0, verlauf: '' }, ganz = n => Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  try {
    const alt = JSON.parse(localStorage.getItem(SCHLUESSEL)) || {};
    for (const k in stand) if (Number.isFinite(alt[k]) && alt[k] >= 0) stand[k] = Math.floor(alt[k]);
    for (const id in alt.gesehen) if (Array.isArray(alt.gesehen[id])) gesehen[id] = alt.gesehen[id].filter(f => typeof f === 'string');
    // Ältere Spielstände kannten kein Freischalten: schon gespielte Lose bleiben offen
    frei = Array.isArray(alt.frei) ? alt.frei.filter(f => typeof f === 'string') : Object.keys(gesehen).filter(id => !id.includes('#'));
    for (const id in alt.lernen) { const l = alt.lernen[id] || {}; lernen[id] = { punkte: ganz(l.punkte), stufe: Math.min(5, Math.max(1, ganz(l.stufe))), gelesen: ganz(l.gelesen), versuche: ganz(l.versuche), verlauf: String(l.verlauf || '').replace(/[^01]/g, '').slice(-30) }; }
    for (const id in alt.fehler) if (Array.isArray(alt.fehler[id])) fehler[id] = alt.fehler[id].filter(f => typeof f === 'string');
    for (const g in alt.geraete) geraete[g] = alt.geraete[g] ? 1 : 0;
    // Lose gekauft, aber vor dem ersten Rubbeln die Seite geschlossen: Geld zurück
    stand.taler += stand.pfand; stand.pfand = 0;
  } catch (e) { /* kein oder kaputter Spielstand: neu anfangen */ }

  const horcher = [];
  const sichern = () => {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify({ ...stand, gesehen, frei, lernen, fehler, geraete })); } catch (e) { /* nur für diese Sitzung */ }
    horcher.forEach(f => f(stand));
  };
  const lern = id => lernen[id] = lernen[id] || { ...LEER };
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
    lernstand: id => ({ ...LEER, ...lernen[id] }),
    fehler: merk => fehler[merk] || [],
    // Los ist fertig: Treffer zählen, Fehler merken, Verbessertes streichen. Gibt zurück, welche alten Fehler jetzt richtig waren.
    gelernt(id, merk, a) {
      const l = lern(id), alt = fehler[merk] || [], gut = alt.filter(f => a.richtig.includes(f));
      l.punkte += a.punkte; l.verlauf = (l.verlauf + a.verlauf).slice(-30);
      fehler[merk] = alt.filter(f => !gut.includes(f) && !a.falsch.includes(f)).concat(a.falsch).slice(-20);
      if (!fehler[merk].length) delete fehler[merk];
      sichern(); return gut;
    },
    gelesen(id) { const l = lern(id), neu = !l.gelesen; l.gelesen = 1; if (neu) sichern(); return neu; },
    bonusFalsch(id) { lern(id).versuche++; sichern(); },
    stufeHoch(id) { const l = lern(id); l.stufe++; l.versuche = 0; sichern(); return l.stufe; },
    serie(ok) { stand.serie = ok ? stand.serie + 1 : 0; sichern(); },
    laden(n) { stand.ladung = Math.max(0, stand.ladung + n); sichern(); },
    geraet: name => geraete[name], // undefined: nicht gekauft
    // Der Detektor kommt voll geladen
    geraetKaufen(name, preis) { stand.taler -= preis; geraete[name] = 1; if (name === 'detektor') stand.ladung = 3; sichern(); },
    geraetStellen(name, an) { geraete[name] = an ? 1 : 0; sichern(); },
    tellerFertig(lohn) { stand.teller++; this.taler(lohn); },
    losFertig(gewinn) { const neu = gewinn > stand.bestesLos; if (neu) { stand.bestesLos = gewinn; sichern(); } return neu; }
  };
})();
