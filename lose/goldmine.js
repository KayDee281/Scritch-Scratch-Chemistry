/* Los „Goldmine“ zum Thema Stoffe und Teilchen: Elemente von Verbindungen unterscheiden */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // Anordnungen der Atome: [Nummer der Sorte, x, y, Radius]
  const FORM = {
    metall: [[0, -5, 3], [0, 5, 3], [0, 0, -4]],
    einzeln: [[0, 0, 0, 6]],
    paar: [[0, -4, 0], [0, 4, 0]],
    drei: [[0, -7, 2], [0, 7, 2], [0, 0, -2]],
    vier: [[0, 0, -5], [0, -6, 3], [0, 6, 3], [0, 0, 1]],
    ring: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [0, 6.5 * Math.cos(i * Math.PI / 4), 6 * Math.sin(i * Math.PI / 4), 3]),
    ab: [[0, -4, 0], [1, 4, 0]],
    gitter: [[0, -4, -5, 4.2], [1, 4, -5, 4.2], [1, -4, 2, 4.2], [0, 4, 2, 4.2]],
    a2b: [[0, -6, 3], [0, 6, 3], [1, 0, -1]],
    ab2: [[1, -7, 0], [1, 7, 0], [0, 0, 0]],
    ab2w: [[1, -7, 3], [1, 7, 3], [0, 0, -1]],
    ab3: [[1, -7, 3], [1, 7, 3], [1, 0, -6], [0, 0, 1]],
    ab4: [[1, -6, -5, 3], [1, 6, -5, 3], [1, -6, 3, 3], [1, 6, 3, 3], [0, 0, -1]],
    a2b2: [[1, -8, -3], [1, 8, 3], [0, -4, 0], [0, 4, 0]],
    h2o2: [[0, -8, -3], [0, 8, 3], [1, -4, 0], [1, 4, 0]],
    a2b3: [[1, -8, 1, 3.8], [1, 0, 1, 3.8], [1, 8, 1, 3.8], [0, -4, -4, 3.8], [0, 4, -4, 3.8]],
    c2h2: [[1, -9, 0], [1, 9, 0], [0, -4, 0], [0, 4, 0]],
    c2h4: [[1, -8, -5, 3], [1, -8, 3, 3], [1, 8, -5, 3], [1, 8, 3, 3], [0, -4, -1], [0, 4, -1]],
    c2h6: [[1, -9, -1, 3], [1, 9, -1, 3], [1, -4, -6, 3], [1, 4, -6, 3], [1, -4, 4, 3], [1, 4, 4, 3], [0, -4, -1, 4], [0, 4, -1, 4]],
    abc: [[0, -7, 0], [2, 7, 0], [1, 0, 0]],
    abc3: [[2, -2, 3, 3.2], [2, 8, 3, 3.2], [2, 3, -7, 3.2], [1, 3, -1, 3.4], [0, -7, -3, 4.2]]
  };
  const sorten = f => [...new Set(f.match(/[A-Z][a-z]?/g))];
  const kugeln = (f, form) => FORM[form].map(([i, x, y, g]) => [sorten(f)[i], x, y, g]);
  const ZAHL = ['', '', 'zwei', 'drei', 'vier', '', '', '', 'acht'];

  const element = ([f, name, form]) => {
    const n = FORM[form].length;
    const grund = form === 'metall' ? `nur ${name}atome, also ein Element.`
      : form === 'einzeln' ? `einzelne ${name}atome, nur eine Sorte. Element!`
      : `${ZAHL[n]} Atome, aber nur eine Sorte. Element!`;
    return { f, gut: true, kugeln: kugeln(f, form), text: `**${name} {${f}}:** ${grund}` };
  };
  const verbindung = ([f, name, form]) => {
    const s = sorten(f);
    return { f, gut: false, kugeln: kugeln(f, form), text: `**${name} {${f}}:** ${s.slice(0, -1).join(', ')} und ${s[s.length - 1]} sind ${ZAHL[s.length]} Sorten, also eine Verbindung.` };
  };

  const ELEMENTE = [
    ['Au', 'Gold', 'metall'], ['Ag', 'Silber', 'metall'], ['Cu', 'Kupfer', 'metall'], ['Fe', 'Eisen', 'metall'], ['Al', 'Aluminium', 'metall'],
    ['Mg', 'Magnesium', 'metall'], ['Zn', 'Zink', 'metall'], ['Na', 'Natrium', 'metall'], ['K', 'Kalium', 'metall'], ['Ca', 'Calcium', 'metall'],
    ['Pb', 'Blei', 'metall'], ['Sn', 'Zinn', 'metall'], ['Ni', 'Nickel', 'metall'], ['Co', 'Cobalt', 'metall'], ['Ti', 'Titan', 'metall'],
    ['C', 'Kohlenstoff', 'metall'], ['Si', 'Silicium', 'metall'],
    ['He', 'Helium', 'einzeln'], ['Ne', 'Neon', 'einzeln'], ['Ar', 'Argon', 'einzeln'],
    ['H2', 'Wasserstoff', 'paar'], ['O2', 'Sauerstoff', 'paar'], ['N2', 'Stickstoff', 'paar'], ['F2', 'Fluor', 'paar'],
    ['Cl2', 'Chlor', 'paar'], ['Br2', 'Brom', 'paar'], ['I2', 'Iod', 'paar'],
    ['O3', 'Ozon', 'drei'], ['P4', 'Phosphor', 'vier'], ['S8', 'Schwefel', 'ring']
  ];
  const VERBINDUNGEN = [
    ['H2O', 'Wasser', 'a2b'], ['CO2', 'Kohlenstoffdioxid', 'ab2'], ['CO', 'Kohlenstoffmonoxid', 'ab'], ['CH4', 'Methan', 'ab4'], ['NH3', 'Ammoniak', 'ab3'],
    ['C2H6', 'Ethan', 'c2h6'], ['C2H4', 'Ethen', 'c2h4'], ['C2H2', 'Ethin', 'c2h2'],
    ['HCl', 'Chlorwasserstoff', 'ab'], ['HF', 'Fluorwasserstoff', 'ab'], ['H2S', 'Schwefelwasserstoff', 'a2b'], ['H2O2', 'Wasserstoffperoxid', 'h2o2'],
    ['SO2', 'Schwefeldioxid', 'ab2w'], ['SO3', 'Schwefeltrioxid', 'ab3'], ['NO', 'Stickstoffmonoxid', 'ab'], ['NO2', 'Stickstoffdioxid', 'ab2w'],
    ['NaCl', 'Kochsalz', 'gitter'], ['KCl', 'Kaliumchlorid', 'gitter'], ['KBr', 'Kaliumbromid', 'gitter'], ['NaF', 'Natriumfluorid', 'gitter'],
    ['MgO', 'Magnesiumoxid', 'gitter'], ['CaO', 'Branntkalk', 'gitter'], ['CuO', 'Kupferoxid', 'gitter'], ['ZnS', 'Zinksulfid', 'gitter'],
    ['CaCl2', 'Calciumchlorid', 'ab2'], ['MgCl2', 'Magnesiumchlorid', 'ab2'], ['Al2O3', 'Aluminiumoxid', 'a2b3'], ['Fe2O3', 'Eisenoxid (Rost)', 'a2b3'],
    ['NaOH', 'Natriumhydroxid', 'abc'], ['CaCO3', 'Kalk', 'abc3']
  ];

  LOSE.stoffe = {
    titel: 'Goldmine',
    aufgabe: 'Rubbel nur die Elemente frei!',
    tipp: 'Zähle nicht die Atome, sondern die **verschiedenen Sorten**. Eine Sorte = Element.',
    gesucht: 'Elemente',
    bild: 'los0',
    plaetze: [[25, 79], [60, 79], [95, 79], [25, 111], [60, 111], [95, 111]],
    radius: 14,
    dinge: ELEMENTE.map(element).concat(VERBINDUNGEN.map(verbindung)),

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
