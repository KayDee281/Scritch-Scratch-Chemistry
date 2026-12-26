/* Los „Goldmine“ zum Thema Stoffe und Teilchen: Elemente von Verbindungen unterscheiden */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  LOSE.stoffe = {
    titel: 'Goldmine',
    aufgabe: 'Rubbel nur die Elemente frei!',
    tipp: 'Zähle nicht die Atome, sondern die **verschiedenen Sorten**. Eine Sorte = Element.',
    gesucht: 'Elemente',
    dinge: [
      { f: 'Au', gut: true, kugeln: [['Au', -5, 3], ['Au', 5, 3], ['Au', 0, -4]], text: '**Gold {Au}:** nur Goldatome, also ein Element.' },
      { f: 'Fe', gut: true, kugeln: [['Fe', -5, 3], ['Fe', 5, 3], ['Fe', 0, -4]], text: '**Eisen {Fe}:** nur Eisenatome, also ein Element.' },
      { f: 'O2', gut: true, kugeln: [['O', -4, 0], ['O', 4, 0]], text: '**Sauerstoff {O2}:** zwei Atome, aber nur eine Sorte. Element!' },
      { f: 'N2', gut: true, kugeln: [['N', -4, 0], ['N', 4, 0]], text: '**Stickstoff {N2}:** zwei Atome, aber nur eine Sorte. Element!' },
      { f: 'H2O', gut: false, kugeln: [['H', -6, 3], ['H', 6, 3], ['O', 0, -1]], text: '**Wasser {H2O}:** H und O sind zwei Sorten, also eine Verbindung.' },
      { f: 'CO2', gut: false, kugeln: [['O', -7, 0], ['O', 7, 0], ['C', 0, 0]], text: '**Kohlenstoffdioxid {CO2}:** C und O sind zwei Sorten, also eine Verbindung.' },
      { f: 'CH4', gut: false, kugeln: [['H', -5, -4], ['H', 5, -4], ['H', -5, 4], ['H', 5, 4], ['C', 0, 0]], text: '**Methan {CH4}:** C und H sind zwei Sorten, also eine Verbindung.' },
      { f: 'NaCl', gut: false, kugeln: [['Na', -4, -4], ['Cl', 4, -4], ['Cl', -4, 4], ['Na', 4, 4]], text: '**Kochsalz {NaCl}:** Na und Cl sind zwei Sorten, also eine Verbindung.' }
    ],

    // Zeichnung in Rasterpunkten (120 x 160). Felder und Textflächen: siehe js/los.js
    zeichnen(r, zufall) {
      // Felswand aus kantigen Brocken
      const brocken = Array.from({ length: 70 }, () => [zufall() * 120, zufall() * 160, Math.floor(zufall() * 3)]);
      const stein = ['#5d4538', '#523c31', '#68503f'];
      for (let y = 0; y < 160; y++) for (let x = 0; x < 120; x++) {
        let a = 1e9, b = 1e9, c = 0;
        for (const p of brocken) { const d = Math.hypot(x - p[0], (y - p[1]) * 1.25); if (d < a) { b = a; a = d; c = p[2]; } else if (d < b) b = d; }
        r.punkt(x, y, b - a < 1 ? '#3f2d25' : stein[c]);
      }
      // Lichtschein hinter der Lore
      r.wo((x, y, c) => c === '#523c31' && Math.hypot(x - 60, (y - 30) * 1.4) < 44, '#7a5b3c').wo((x, y, c) => (c === '#5d4538' || c === '#68503f') && Math.hypot(x - 60, (y - 30) * 1.4) < 44, '#8a6843');

      const balken = (x0, y0, x1, y1) => {
        r.eck(x0 - 1, y0 - 1, x1 + 1, y1 + 1, '#2b1a10').eck(x0, y0, x1, y1, '#9a6535');
        if (x1 - x0 > y1 - y0) { r.eck(x0, y0, x1, y0 + 1, '#c08a4d').eck(x0, y1 - 1, x1, y1, '#70451f'); for (let x = x0 + 5; x < x1 - 8; x += 17) r.eck(x, y0 + 2 + x % 3, x + 8, y0 + 3 + x % 3, '#7f5128'); }
        else { r.eck(x0, y0, x0 + 1, y1, '#c08a4d').eck(x1 - 1, y0, x1, y1, '#70451f'); for (let y = y0 + 6; y < y1 - 8; y += 15) r.eck(x0 + 2 + y % 3, y, x0 + 3 + y % 3, y + 8, '#7f5128'); }
      };
      const nugget = (x, y, g) => r.oval(x, y, g + 1, g * .8 + 1, '#4a2a08').oval(x, y, g, g * .8, '#e9a820').oval(x - g * .2, y - g * .2, g * .65, g * .45, '#ffd84a').punkt(Math.round(x - g * .4), Math.round(y - g * .4), '#fff6c2');
      const funkeln = (x, y) => { [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].forEach(p => r.punkt(x + p[0], y + p[1], p[0] || p[1] ? '#ffe98a' : '#ffffff')); };

      // Stützbalken
      balken(4, 46, 9, 156); balken(111, 46, 116, 156);

      // Spitzhacken links und rechts der Lore
      [[26, 1], [94, -1]].forEach(([x, s]) => {
        for (let i = 0; i < 17; i++) r.eck(x + s * (i * .7 - 6) - 1.6, 46 - i - 1, x + s * (i * .7 - 6) + 1.6, 46 - i + 1, '#2b1a10');
        for (let i = 0; i < 17; i++) r.eck(x + s * (i * .7 - 6) - .6, 46 - i - 1, x + s * (i * .7 - 6) + .6, 46 - i + 1, '#c08a4d');
        const k = (x2, y2, a, i) => { const d = Math.hypot(x2 - (x - s * 2), y2 - 43); return d < a && d > i && y2 < 36 && s * (x2 - x) > -9 && s * (x2 - x) < 13; };
        r.wo((X, Y) => k(X, Y, 15.5, 10.5), '#1d2329').wo((X, Y) => k(X, Y, 14.5, 11.5), '#aab6bf').wo((X, Y) => k(X, Y, 14.5, 13.4), '#e6edf1');
      });

      // Lore voller Gold
      [[52, 33, 5], [68, 33, 5], [60, 31, 6], [47, 35, 3.5], [73, 35, 3.5], [56, 34, 4], [64, 35, 4]].forEach(n => nugget(...n));
      r.vieleck([[41, 35], [79, 35], [75, 46], [45, 46]], '#1d2329').vieleck([[42.5, 36], [77.5, 36], [74, 45], [46, 45]], '#6b7883').vieleck([[42.5, 36], [77.5, 36], [77, 38], [43, 38]], '#9aa8b2');
      r.eck(50, 38, 51, 45, '#46525c').eck(60, 38, 61, 45, '#46525c').eck(70, 38, 71, 45, '#46525c');
      r.oval(51, 46, 3.4, 3.4, '#1d2329').oval(51, 46, 1.4, 1.4, '#9aa8b2').oval(69, 46, 3.4, 3.4, '#1d2329').oval(69, 46, 1.4, 1.4, '#9aa8b2');

      // Schild mit der Aufgabe
      balken(3, 49, 117, 60);
      [[7, 54], [113, 54]].forEach(p => r.oval(p[0], p[1], 1.6, 1.6, '#2b1a10').punkt(p[0] - 1, p[1] - 1, '#d9dfe3'));

      // Goldadern zwischen den Feldern
      [[43, 66, 3], [78, 67, 2.4], [42.5, 95, 3.6], [77.5, 94, 3.2], [43, 123, 2.4], [78, 122, 3], [14, 94, 2.2], [106, 95, 2.6], [12, 12, 3.6], [108, 13, 3.2], [16, 18, 2.2], [103, 20, 2]].forEach(n => nugget(...n));
      [[47, 91], [81, 98], [9, 24], [111, 24], [57, 27], [39, 119]].forEach(p => funkeln(...p));

      // Textfeld unten
      r.eck(12, 127, 108, 156, '#1b120d').eck(13, 128, 107, 155, '#c08a4d').eck(14, 129, 106, 154, '#f4e6c8');
    }
  };
})();
