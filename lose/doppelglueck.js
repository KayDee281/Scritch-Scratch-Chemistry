/* Los „Doppelglück“ zum Thema Isotope: gleiches Element, andere Neutronenzahl (nach Vorlage „Two $ Win“) */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const NAME = ['', 'Wasserstoff', 'Helium', 'Lithium', 'Beryllium', 'Bor', 'Kohlenstoff', 'Stickstoff', 'Sauerstoff', 'Fluor', 'Neon', 'Natrium', 'Magnesium', 'Aluminium', 'Silicium', 'Phosphor', 'Schwefel', 'Chlor', 'Argon', 'Kalium', 'Calcium', 'Scandium', 'Titan'];
  // Leichteste Massenzahl von sieben aufeinanderfolgenden bekannten Isotopen (stabile und radioaktive)
  const AB = { C: 10, N: 12, O: 14, F: 17, Ne: 18, Na: 21, Mg: 23, Al: 25, Si: 27, P: 29, S: 32, Cl: 33, Ar: 36, K: 38, Ca: 40 };

  const varianten = Object.keys(AB).map(s => {
    const { Z, A, name } = RL.el(s), N = A - Z;
    const d = (p, n, gut, text) => ({ f: `${p}p${n}n`, symbol: `${p} p⁺`, name: `${n} n`, klasse: 'zwei', gut, text: `**${p} Protonen, ${n} Neutronen:** ${text}` });
    const gut = [0, 1, 2, 3, 4, 5, 6].map(i => AB[s] + i).filter(a => a !== A).map(a => d(Z, a - Z, true, `wieder ${name}, nur mit ${a - Z} statt ${N} Neutronen. Ein Isotop!`));
    const falsch = [-2, -1, 1, 2].flatMap(k => [A - Z - k, N].map(n => d(Z + k, n, false, `${Z + k} Protonen sind ${NAME[Z + k]}, nicht ${name}. Kein Isotop.`)));
    return {
      aufgabe: 'Rubbel nur Isotope davon frei!', gesucht: 'Isotope',
      vorgabe: `<span class="nuklid"><i>${A}</i><i>${Z}</i></span>${s}<small>${Z} p⁺, ${N} n</small>`,
      tipp: `Isotope: **gleich viele Protonen** (hier ${Z}), aber eine **andere Neutronenzahl**.`,
      dinge: gut.concat(falsch)
    };
  });

  LOSE.isotope = {
    titel: 'Doppelglück',
    bild: 'doppelglueck',
    plaetze: [[25, 78], [60, 78], [95, 78], [25, 111], [60, 111], [95, 111]],
    radius: 14,
    form: 'eck',
    rand: '#0f3a1c',
    stil: { '--titel': '#ffe83d', '--titel-tief': '#e08c12', '--titel-rand': '#123d1c', '--titel-g': 15.5, '--titel-y': 5, '--aufgabe-y': 53.5, '--aufgabe-h': 8, '--aufgabe-g': 6.2 },
    varianten,

    zeichnen(r, zufall) {
      r.eck(0, 0, 120, 160, '#1f5a2c').wo((x, y) => x > 4 && x < 116 && y > 6 && y < 154 && Math.abs(x - 60) + Math.abs(y - 80) < 124, '#3f8a3a');
      for (let i = 0; i < 46; i++) { const x = 6 + zufall() * 106, y = 8 + zufall() * 142; r.eck(x, y, x + 3, y + 1, '#367c33'); }
      const stern = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].forEach(([a, b]) => r.punkt(x + a, y + b, '#fff04d'));
      [[14, 23], [106, 23], [38, 23], [84, 24], [9, 61], [111, 61]].forEach(p => stern(...p));

      // Welliger Glanzstreifen mit der Vorgabe
      const welle = x => Math.sin(x / 13) * 1.6;
      r.wo((x, y) => x > 25 && x < 95 && y > 27 + welle(x) && y < 52 + welle(x), '#0f3a1c').wo((x, y) => x > 26 && x < 94 && y > 28 + welle(x) && y < 51 + welle(x), '#b9dced');
      r.wo((x, y, c) => c === '#b9dced' && (x + y * 1.2) % 21 < 6, '#dff2fa').wo((x, y, c) => c === '#b9dced' && Math.abs((y * 1.4 + Math.sin(x / 7) * 5) % 12) < 1, '#93bfd4');

      // Zwei Geldsäcke
      const sack = (x, y) => {
        const s = (d, c) => r.oval(x, y + 5, 9 + d, 8 + d, c).vieleck([[x - 4 - d, y - 1], [x - 7 - d, y - 8 - d], [x - 2, y - 6 - d], [x + 2, y - 9 - d], [x + 6 + d, y - 6 - d], [x + 4 + d, y - 1]], c);
        s(1.2, '#2a150a'); s(0, '#8a5527'); r.oval(x - 2, y + 3, 5.5, 5, '#a86d36').eck(x - 5, y - 2.4, x + 5, y - .6, '#e0b04a');
        r.oval(x, y + 6, 3.8, 3.8, '#5b3606').oval(x, y + 6, 2.9, 2.9, '#ffd84a').eck(x - 1, y + 4, x, y + 7, '#fff6c2');
      };
      sack(14, 39); sack(106, 39);
      const muenze = (x, y) => r.oval(x, y, 3.4, 3.4, '#5b3606').oval(x, y, 2.4, 2.4, '#ffd84a').punkt(Math.floor(x - 1), Math.floor(y - 1), '#fff6c2');
      [[42.5, 94.5], [77.5, 94.5], [8, 94.5], [112, 94.5]].forEach(p => muenze(...p));
      r.eck(11, 127, 109, 156, '#0f3a1c').eck(12, 128, 108, 155, '#8fd06a').eck(14, 129, 106, 154, '#f7fbe8');
    }
  };
})();
