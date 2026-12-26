/* Los „Adventskalender“ zum Thema Orbitale und Kästchen (nach Vorlage „Xmas Countdown“) */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // u = Pfeil nach oben, d = Pfeil nach unten, ud = Paar
  const ZEICHEN = { '': '[ ]', u: '[↑]', d: '[↓]', ud: '[↑↓]', uu: '[↑↑]' }, HOCH = ['', '¹', '²', '³', '⁴', '⁵', '⁶'];
  function male(r, x, y) {
    const n = this.kaestchen.length, x0 = Math.floor(x - (n * 8 + 1) / 2), y0 = Math.floor(y) - 11;
    this.kaestchen.forEach((k, i) => {
      const X = x0 + i * 8;
      r.eck(X, y0, X + 9, y0 + 13, '#2b1a10').eck(X + 1, y0 + 1, X + 8, y0 + 12, '#ffffff');
      const pfeil = (m, hoch) => { // hoch rot, runter blau
        const c = hoch ? '#c8141f' : '#2456b8', z = (i, b) => r.eck(m - b, hoch ? y0 + 2 + i : y0 + 10 - i, m + b + 1, hoch ? y0 + 3 + i : y0 + 11 - i, c);
        z(0, 0); z(1, 1); z(2, 1); for (let i = 3; i < 9; i++) z(i, 0);
      };
      if (k.length === 1) pfeil(X + 4, k === 'u'); else if (k) { pfeil(X + 2, true); pfeil(X + 6, k[1] === 'u'); }
    });
  }
  const ding = (unter, e, kaestchen, gut, text) => ({
    f: `${unter}${e} ${kaestchen.join('|')}`, schild: unter + '<sup>' + e + '</sup>', klasse: 'unten', kaestchen, male, gut,
    text: `**${unter}${HOCH[e]} ${kaestchen.map(k => ZEICHEN[k]).join('')}${gut ? ':** Stimmt! ' : '?** Nein. '}${text}`
  });
  const PAAR = 'Zwei Pfeile im selben Kästchen zeigen in verschiedene Richtungen (Pauli).', EINZELN = 'Erst kommt in jedes Kästchen ein Pfeil, dann wird gepaart (Hund).', GLEICH = 'Einzelne Pfeile zeigen alle in dieselbe Richtung (Hund).';
  const anzahl = (ist, soll) => `Hier ${ist === 1 ? 'ist' : 'sind'} ${ist} ${ist === 1 ? 'Pfeil' : 'Pfeile'}, die kleine Zahl sagt ${soll}.`;
  const s = ['1s', '2s', '3s', '4s'].flatMap(u => [
    ding(u, 1, ['u'], true, 'Ein Elektron, ein Pfeil.'), ding(u, 2, ['ud'], true, 'Zwei Elektronen als Paar, der Spin ist verschieden.'),
    ding(u, 2, ['uu'], false, PAAR), ding(u, 1, ['ud'], false, anzahl(2, 1))
  ]);
  const p = ['2p', '3p', '4p'].flatMap(u => [
    ding(u, 1, ['u', '', ''], true, 'Ein Elektron, ein Pfeil.'), ding(u, 2, ['u', 'u', ''], true, 'Beide einzeln und gleich gerichtet.'),
    ding(u, 3, ['u', 'u', 'u'], true, 'Alle drei einzeln und gleich gerichtet.'), ding(u, 4, ['ud', 'u', 'u'], true, 'Erst drei einzelne, der vierte bildet ein Paar.'),
    ding(u, 5, ['ud', 'ud', 'u'], true, 'Zwei Paare, einer bleibt allein.'), ding(u, 6, ['ud', 'ud', 'ud'], true, 'Drei Paare, alles voll.'),
    ding(u, 2, ['ud', '', ''], false, EINZELN), ding(u, 2, ['u', 'd', ''], false, GLEICH), ding(u, 3, ['ud', 'u', ''], false, EINZELN), ding(u, 3, ['u', 'd', 'u'], false, GLEICH),
    ding(u, 4, ['ud', 'ud', ''], false, EINZELN), ding(u, 4, ['uu', 'u', 'u'], false, PAAR), ding(u, 5, ['ud', 'u', 'u'], false, anzahl(4, 5)), ding(u, 6, ['ud', 'uu', 'ud'], false, PAAR)
  ]);

  const ZIFFERN = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
  const rot = '#e21a24', tuer = '#b30f18';

  LOSE.orbitale = {
    titel: 'Adventskalender',
    bild: 'adventskalender',
    aufgabe: 'Rubbel nur richtige Kästchen frei!',
    gesucht: 'richtigen Kästchen',
    tipp: 'Höchstens **zwei** Pfeile je Kästchen, dann ↑↓. Erst bekommt jedes Kästchen einen Pfeil, alle gleich gerichtet. Dann wird gepaart.',
    plaetze: [[22, 79], [60, 79], [98, 79], [22, 111], [60, 111], [98, 111]],
    radius: 14,
    form: 'eck',
    rand: '#7d0910',
    feld: ['#f8ecd2', '#ddc9a0'],
    stil: { '--titel': '#d5202b', '--titel-tief': '#ffffff', '--titel-rand': '#ffffff', '--titel-g': 13, '--titel-y': 5.5, '--aufgabe-y': 55, '--aufgabe-h': 9, '--aufgabe-g': 6.2, '--aufgabe-farbe': '#fff0cf', '--aufgabe-schatten': '#7d0910' },
    dinge: s.concat(p),

    // Türchen mit Zahlen, jedes Mal anders. Die 24 hat einen Goldstern.
    folie(r) {
      const zahlen = RL.probe(Array.from({ length: 23 }, (_, i) => i + 1), 5); zahlen.splice(RL.zufall(0, 5), 0, 24);
      this.plaetze.forEach(([x, y], i) => {
        const z = String(zahlen[i]), x0 = Math.round(x - z.length * 4 + .5);
        r.eck(x - 14, y - 14, x + 14, y + 14, tuer).eck(x - 14, y - 14, x + 14, y - 13, '#d4343c').eck(x - 14, y - 14, x - 13, y + 14, '#d4343c').eck(x + 13, y - 14, x + 14, y + 14, '#7d0910').eck(x - 14, y + 13, x + 14, y + 14, '#7d0910');
        if (z === '24') r.vieleck([[x, y - 13], [x + 4.5, y - 4.5], [x + 13, y], [x + 4.5, y + 4.5], [x, y + 13], [x - 4.5, y + 4.5], [x - 13, y], [x - 4.5, y - 4.5]], '#e8a520').vieleck([[x, y - 10], [x + 3, y - 3], [x + 10, y], [x + 3, y + 3], [x, y + 10], [x - 3, y + 3], [x - 10, y], [x - 3, y - 3]], '#ffc93c');
        for (const [dx, c] of [[1, '#5b060b'], [0, '#fff0cf']]) [...z].forEach((n, k) => [...ZIFFERN[n]].forEach((b, j) => { if (b === '1') { const X = x0 + k * 8 + (j % 3) * 2 + dx, Y = y - 5 + Math.floor(j / 3) * 2 + dx; r.eck(X, Y, X + 2, Y + 2, c); } }));
      });
    },

    zeichnen(r, zufall) {
      r.eck(0, 0, 120, 160, '#7fd8ea').streuen(0, 0, 120, 34, (x, y) => 1 - y / 34, '#4d9fe0');
      const flocke = (x, y, g) => { r.linie([[x - g, y], [x + g, y]], 1, '#ffffff').linie([[x, y - g], [x, y + g]], 1, '#ffffff'); if (g > 1) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => r.punkt(x + a, y + b, '#ffffff')); };
      [[8, 25, 2], [20, 42, 1], [33, 22, 1], [48, 26, 2], [88, 24, 1], [104, 30, 2], [112, 22, 1], [96, 42, 1], [111, 42, 2], [6, 38, 1], [77, 43, 1]].forEach(p => flocke(...p));

      // Schlitten mit Sack und Weihnachtsmann, davor zwei Rentiere
      const um = '#3a1a14', braun = '#6d3020';
      r.linie([[56, 48], [59, 50.5], [86, 50.5], [91, 46]], 1.6, um).linie([[64, 46], [64, 50]], 1, um).linie([[81, 46], [81, 50]], 1, um);
      r.oval(69, 33, 8.6, 7.6, um).oval(69, 33, 7.6, 6.6, '#a8693f').oval(67, 31, 4.5, 3.6, '#c08250').eck(65, 25, 70, 28, '#8a5230');
      r.eck(59, 26, 63, 30, '#2f62c4').eck(60.5, 26, 61.5, 30, '#ffd84a').eck(72, 23, 76, 27, '#e65fa8').eck(73.5, 23, 74.5, 27, '#ffffff');
      r.vieleck([[55, 34], [60, 37], [80, 37], [83, 31], [89, 31], [90, 36], [86, 47], [61, 47]], um).vieleck([[57, 36.5], [60, 38.5], [81, 38.5], [84, 32.5], [88, 32.5], [88.5, 36], [85, 45.6], [62, 45.6]], braun).linie([[61, 42], [85, 42]], 1, '#e0a83a');
      r.oval(80.5, 33, 4.6, 5.4, um).oval(80.5, 33, 3.7, 4.5, '#d91f2a').oval(80.5, 26.5, 3.4, 3.2, um).oval(80.5, 26.8, 2.6, 2.4, '#f3c39d').vieleck([[77, 25.5], [84, 25.5], [86, 21], [81, 21.5]], '#d91f2a').eck(77, 25, 84, 26.2, '#ffffff').oval(86.4, 21.4, 1.3, 1.3, '#ffffff').oval(80.5, 29.4, 2.6, 1.9, '#ffffff').punkt(79, 27, um).punkt(82, 27, um);
      const ren = (x, y) => { r.oval(x, y, 5, 2.8, um).oval(x, y, 4.2, 2, '#b5713c').oval(x - 5, y - 2.6, 2.4, 1.9, um).oval(x - 5, y - 2.6, 1.7, 1.3, '#c88550').punkt(Math.floor(x - 7), Math.floor(y - 3), '#e3222b'); [[-3, 1], [-5, 0], [3, 2], [5, 1]].forEach(([dx, k]) => r.linie([[x + dx * .7, y + 1.5], [x + dx * 1.3, y + 5 - k]], 1, um)); r.linie([[x - 4, y - 4], [x - 4, y - 7], [x - 6, y - 8]], 1, um).linie([[x - 4, y - 6], [x - 2, y - 8]], 1, um); };
      r.linie([[24, 34], [42, 31], [58, 37]], 1, '#8a5230'); ren(24, 34); ren(41, 31);

      // Schneekante mit Zapfen, darunter der rote Kalender
      const kante = x => 46.5 + 2.2 * Math.sin(x / 15 + 1) + 1.2 * Math.sin(x / 5), zapfen = Array.from({ length: 24 }, () => zufall());
      const unten = x => { const k = Math.floor(x / 5), m = (x % 5) / 5; return 50.6 + zapfen[k] * 4 * Math.sin(m * 3.14); };
      r.wo((x, y) => y > 49, rot).streuen(0, 52, 120, 160, (x, y) => .75 - Math.hypot((x - 60) / 78, (y - 96) / 46), '#f04a26');
      r.wo((x, y) => y > kante(x) && y < unten(x), '#ffffff').wo((x, y) => y > kante(x) + 3 && y < unten(x) && (x + y * .6) % 11 < 4, '#cfeef7');
      r.eck(11, 127, 109, 156, '#7d0910').eck(12, 128, 108, 155, '#e8a520').eck(14, 129.5, 106, 153.5, '#fff8e8');
      [[5, 134], [114, 146]].forEach(([x, y]) => r.vieleck([[x, y - 5], [x + 1.4, y - 1.4], [x + 4.5, y], [x + 1.4, y + 1.4], [x, y + 5], [x - 1.4, y + 1.4], [x - 4.5, y], [x - 1.4, y - 1.4]], '#ffd84a'));
    }
  };
})();
