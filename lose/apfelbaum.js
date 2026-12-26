/* Los „Apfelbaum“ zum Thema Elementsymbole: passt das Symbol zum Namen? (nach Vorlage „Apple Tree“) */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const richtig = grund => ([s, name, alt]) => ({ f: s + '=' + name, symbol: s, name, gut: true, text: `**${s} = ${name}:** Stimmt! ${grund(alt)}` });
  const ausName = [
    ['Li', 'Lithium'], ['Be', 'Beryllium'], ['B', 'Bor'], ['F', 'Fluor'], ['Ne', 'Neon'], ['He', 'Helium'], ['Na', 'Natrium'], ['Mg', 'Magnesium'],
    ['Al', 'Aluminium'], ['Si', 'Silicium'], ['P', 'Phosphor'], ['S', 'Schwefel'], ['Cl', 'Chlor'], ['Ar', 'Argon'], ['K', 'Kalium'], ['Ca', 'Calcium'],
    ['Ti', 'Titan'], ['Co', 'Cobalt'], ['Ni', 'Nickel'], ['Zn', 'Zink'], ['Br', 'Brom'], ['I', 'Iod']
  ].map(richtig(() => 'Die Buchstaben stecken im Namen.'));
  const ausAlt = [
    ['H', 'Wasserstoff', 'hydrogenium'], ['C', 'Kohlenstoff', 'carboneum'], ['N', 'Stickstoff', 'nitrogenium'], ['O', 'Sauerstoff', 'oxygenium'],
    ['Fe', 'Eisen', 'ferrum'], ['Cu', 'Kupfer', 'cuprum'], ['Ag', 'Silber', 'argentum'], ['Au', 'Gold', 'aurum'], ['Pb', 'Blei', 'plumbum'],
    ['Sn', 'Zinn', 'stannum'], ['Hg', 'Quecksilber', 'hydrargyrum']
  ].map(richtig(alt => `Es kommt vom alten Namen ${alt}.`));

  const falsch = [
    ['K', 'Kupfer', 'K ist Kalium. Kupfer ist Cu (cuprum).'],
    ['Ei', 'Eisen', 'Ei gibt es nicht. Eisen ist Fe (ferrum).'],
    ['F', 'Eisen', 'F ist Fluor. Eisen ist Fe (ferrum).'],
    ['FE', 'Eisen', 'Der zweite Buchstabe ist immer klein: Fe.'],
    ['Go', 'Gold', 'Go gibt es nicht. Gold ist Au (aurum).'],
    ['Ag', 'Gold', 'Ag ist Silber (argentum). Gold ist Au.'],
    ['Si', 'Silber', 'Si ist Silicium. Silber ist Ag (argentum).'],
    ['Ar', 'Silber', 'Ar ist Argon. Silber ist Ag (argentum).'],
    ['Au', 'Silber', 'Au ist Gold (aurum). Silber ist Ag.'],
    ['Bl', 'Blei', 'Bl gibt es nicht. Blei ist Pb (plumbum).'],
    ['P', 'Blei', 'P ist Phosphor. Blei ist Pb (plumbum).'],
    ['N', 'Natrium', 'N ist Stickstoff. Natrium ist Na.'],
    ['N', 'Neon', 'N ist Stickstoff. Neon ist Ne.'],
    ['S', 'Stickstoff', 'S ist Schwefel. Stickstoff ist N.'],
    ['S', 'Sauerstoff', 'S ist Schwefel. Sauerstoff ist O.'],
    ['Sc', 'Schwefel', 'Sc ist Scandium. Schwefel ist nur S.'],
    ['W', 'Wasserstoff', 'W ist Wolfram. Wasserstoff ist H.'],
    ['H', 'Helium', 'H ist Wasserstoff. Helium ist He.'],
    ['K', 'Kohlenstoff', 'K ist Kalium. Kohlenstoff ist C.'],
    ['Ko', 'Kohlenstoff', 'Ko gibt es nicht. Kohlenstoff ist C.'],
    ['Ka', 'Kalium', 'Ka gibt es nicht. Kalium ist nur K.'],
    ['C', 'Calcium', 'C ist Kohlenstoff. Calcium ist Ca.'],
    ['CA', 'Calcium', 'Der zweite Buchstabe ist immer klein: Ca.'],
    ['C', 'Chlor', 'C ist Kohlenstoff. Chlor ist Cl.'],
    ['cL', 'Chlor', 'Erst groß, dann klein: Cl.'],
    ['mg', 'Magnesium', 'Der erste Buchstabe ist immer groß: Mg.'],
    ['Mn', 'Magnesium', 'Mn ist Mangan. Magnesium ist Mg.'],
    ['Zi', 'Zink', 'Zi gibt es nicht. Zink ist Zn.'],
    ['Zn', 'Zinn', 'Zn ist Zink. Zinn ist Sn (stannum).'],
    ['B', 'Brom', 'B ist Bor. Brom ist Br.'],
    ['Ph', 'Phosphor', 'Ph gibt es nicht. Phosphor ist nur P.'],
    ['CO', 'Cobalt', 'CO sind C und O. Cobalt ist Co, mit kleinem o.']
  ].map(([s, name, grund]) => ({ f: s + '=' + name, symbol: s, name, gut: false, text: `**${s} = ${name}?** ${grund}` }));

  LOSE.symbole = {
    titel: 'Apfelbaum',
    aufgabe: 'Rubbel nur richtige Paare frei!',
    tipp: 'Erst **groß**, dann **klein**. Manche Symbole kommen von alten Namen: ferrum, aurum, argentum …',
    gesucht: 'richtigen Paare',
    bild: 'apfelbaum',
    plaetze: [[27, 64], [86, 53], [63, 80], [38, 107], [95, 100]],
    radius: 16,
    stil: { '--titel': '#e3222b', '--titel-tief': '#8f1118', '--titel-rand': '#ffffff', '--titel-g': 17, '--titel-y': 3.6, '--aufgabe-y': 23.5, '--aufgabe-h': 9 },
    dinge: ausName.concat(ausAlt, falsch),

    zeichnen(r, zufall) {
      // Himmel mit Streifen und Wolken
      for (let y = 0; y < 160; y++) for (let x = 0; x < 120; x++) r.punkt(x, y, y < 28 ? '#5db8f0' : y < 70 ? '#74c6f5' : '#93d6f9');
      for (let i = 0; i < 16; i++) { const x = zufall() * 120, y = zufall() * 90, n = 5 + zufall() * 8; for (let k = 0; k < n; k++) r.punkt(Math.floor(x - k * .6), Math.floor(y + k), '#a6def9'); }
      const wolke = (x, y, g) => { [['#cbeafb', 1.6], ['#ffffff', 0]].forEach(([c, t]) => [[0, 0, 9, 5], [-9, 2, 7, 4], [9, 2, 8, 4], [3, -3, 6, 4]].forEach(o => r.oval(x + o[0] * g, y + o[1] * g + t, o[2] * g, o[3] * g, c))); };
      wolke(8, 32, 1); wolke(112, 26, .9); wolke(4, 100, .8); wolke(117, 74, .8);

      // Hügel
      r.wo((x, y) => y > 118 - Math.cos((x + 4) / 26) * 6, '#3f8f2c').wo((x, y) => y > 119.5 - Math.cos((x + 4) / 26) * 6, '#7ccb3f').wo((x, y) => y > 126 + Math.sin(x / 17) * 3, '#69b935');
      for (let i = 0; i < 90; i++) { const x = Math.floor(zufall() * 120), y = 122 + Math.floor(zufall() * 34); if (r.f[y * 120 + x] !== '#3f8f2c') r.punkt(x, y, '#4e9f2d').punkt(x + 1, y - 1, '#4e9f2d'); }

      // Stamm mit Ästen und Wurzeln
      const stamm = (d, c) => r.vieleck([[56 - d, 98], [76 + d, 98], [75 + d, 118], [82 + d, 130 + d], [50 - d, 130 + d], [57 - d, 118]], c).vieleck([[73, 112 + d], [88 + d, 98], [92 + d, 100], [76, 120 + d]], c);
      stamm(1.4, '#2f1a10'); stamm(0, '#8a5230');
      r.wo((x, y, c) => c === '#8a5230' && (x + Math.sin(y / 4) * 1.4) % 6 < 1.3, '#623619').wo((x, y, c) => c === '#8a5230' && x < 60, '#a86a40');

      // Krone aus vielen Büscheln
      const bueschel = [[60, 78, 45, 40], [30, 62, 21, 20], [22, 82, 18, 18], [36, 105, 22, 19], [48, 45, 20, 14], [74, 46, 22, 16], [94, 60, 20, 20], [99, 82, 18, 18], [94, 101, 21, 18], [66, 104, 20, 14]];
      const krone = (d, c) => bueschel.forEach(b => r.oval(b[0], b[1], b[2] + d, b[3] + d, c));
      krone(1.6, '#143d17'); krone(0, '#2c7a28');
      bueschel.slice(1).forEach(b => r.oval(b[0] - 2, b[1] - 3, b[2] * .8, b[3] * .72, '#37902f'));
      for (let i = 0; i < 80; i++) { const x = Math.floor(zufall() * 116), y = 34 + Math.floor(zufall() * 86), c = r.f[y * 120 + x]; if (c === '#37902f') r.eck(x, y, x + 3, y + 1, '#4fae3f').punkt(x + 1, y - 1, '#4fae3f'); else if (c === '#2c7a28') r.eck(x, y, x + 3, y + 1, '#1f5f1e'); }

      const blatt = (x, y) => r.vieleck([[x - 4, y + 2], [x - 1, y - 2], [x + 4, y - 3], [x + 2, y + 1], [x - 2, y + 3]], '#1a5219').vieleck([[x - 2.5, y + 1.5], [x, y - 1], [x + 2.5, y - 1.8], [x + 1, y + .4], [x - 1.5, y + 1.8]], '#6cc454');
      const apfel = (x, y) => r.oval(x, y, 4.6, 4.4, '#4a0c10').oval(x, y, 3.6, 3.4, '#d3202a').oval(x - .8, y - .8, 2.2, 2, '#f0474a').punkt(x - 2, y - 2, '#ffd0cc').eck(x - .5, y - 6, x + .7, y - 3, '#3a2010').eck(x + 1, y - 6, x + 4, y - 4, '#6cc454');
      const muenze = (x, y) => r.oval(x, y, 4, 4.4, '#5b3606').oval(x, y, 3, 3.4, '#e9a820').oval(x, y, 1.9, 2.3, '#ffd84a').eck(x - 1, y - 2, x, y + 1, '#fff6c2');
      [[43, 88], [62, 58], [84, 74], [15, 87], [68, 108]].forEach(p => blatt(...p));
      apfel(56, 45); apfel(107, 75); apfel(17, 97); muenze(47, 66); muenze(74, 105); muenze(106, 56);

      // Holzschild mit der Aufgabe
      r.eck(5, 22, 115, 34, '#2b1a10').eck(6, 23, 114, 33, '#9a6535').eck(6, 23, 114, 24, '#c08a4d').eck(6, 32, 114, 33, '#70451f');
      for (let x = 12; x < 104; x += 19) r.eck(x, 25 + x % 5, x + 9, 26 + x % 5, '#8a5a2e');
      r.eck(7, 27, 9, 29, '#d9dfe3').eck(111, 27, 113, 29, '#d9dfe3');

      // Textfeld unten
      r.eck(12, 127, 108, 156, '#143d17').eck(13, 128, 107, 155, '#4fae3f').eck(14, 129, 106, 154, '#fbf6e2');
    }
  };
})();
