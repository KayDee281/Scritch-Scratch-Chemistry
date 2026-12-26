/* Los „Kratz mich!“ zum Thema Ionen und Edelgasregel (nach Vorlage „Scratch my Back“): sieben Felder im Panzer */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const HOCH = q => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-'), zahlwort = n => n === 1 ? '1 Elektron' : n + ' Elektronen';
  // [Symbol, Name, richtige Ladung, Hauptgruppe, Edelgas davor oder danach, falsche Ladungen]
  const IONEN = [
    ['Li', 'Lithium', 1, 1, 'Helium', [2]], ['Na', 'Natrium', 1, 1, 'Neon', [2, -1]], ['K', 'Kalium', 1, 1, 'Argon', [2, -1]], ['Rb', 'Rubidium', 1, 1, 'Krypton', [2]], ['Cs', 'Caesium', 1, 1, 'Xenon', [-1]],
    ['Be', 'Beryllium', 2, 2, 'Helium', [1]], ['Mg', 'Magnesium', 2, 2, 'Neon', [1, -2]], ['Ca', 'Calcium', 2, 2, 'Argon', [1, 3]], ['Sr', 'Strontium', 2, 2, 'Krypton', [1]], ['Ba', 'Barium', 2, 2, 'Xenon', [1, -2]],
    ['Al', 'Aluminium', 3, 3, 'Neon', [2, -3]], ['N', 'Stickstoff', -3, 5, 'Neon', [3, -2]], ['P', 'Phosphor', -3, 5, 'Argon', [-2]],
    ['O', 'Sauerstoff', -2, 6, 'Neon', [-1, 2]], ['S', 'Schwefel', -2, 6, 'Argon', [-1, 2]], ['Se', 'Selen', -2, 6, 'Krypton', [-1]], ['Te', 'Tellur', -2, 6, 'Xenon', [-1]],
    ['F', 'Fluor', -1, 7, 'Neon', [1, -2]], ['Cl', 'Chlor', -1, 7, 'Argon', [1, -2]], ['Br', 'Brom', -1, 7, 'Krypton', [1]], ['I', 'Iod', -1, 7, 'Xenon', [-2]]
  ];
  const ding = (s, q, gut, text) => ({ f: s + '^' + HOCH(q), schild: s + '<sup>' + HOCH(q).replace('-', '−') + '</sup>', klasse: 'mitte', gut, text });
  const dinge = IONEN.flatMap(([s, name, q, hg, gas, falsch]) => {
    const grund = `${name} (HG ${RL.roem(hg)}) ${q > 0 ? 'gibt' : 'nimmt'} ${zahlwort(Math.abs(q))} ${q > 0 ? 'ab' : 'auf'}`;
    return [ding(s, q, true, `**{${s}^${HOCH(q)}}:** Stimmt! ${grund}, dann ist es außen wie ${gas}.`)]
      .concat(falsch.map(x => ding(s, x, false, `**{${s}^${HOCH(x)}}?** Nein. ${grund}: {${s}^${HOCH(q)}}.`)));
  }).concat([['He', 'Helium'], ['Ne', 'Neon'], ['Ar', 'Argon']].map(([s, name], i) => { const q = i === 1 ? -1 : 1; return ding(s, q, false, `**{${s}^${HOCH(q)}}?** Nein. ${name} ist ein Edelgas, außen sitzen schon ${i ? 8 : 2} Elektronen. Es bildet keine Ionen.`); }));

  // Panzer: Sechseck in der Mitte, sechs Platten ringsum (Lage in Rasterpunkten)
  const MX = 60, MY = 85.5, RX = 40.5, RY = 38, SX = 19.5, SY = 14.5;
  const bogen = (von, bis) => Array.from({ length: 9 }, (_, i) => { const a = (von + (bis - von) * i / 8) * Math.PI / 180; return [MX + RX * Math.cos(a), MY + RY * Math.sin(a)]; });
  const ecke = (x, y) => [MX + x * SX, MY + y * SY];
  const formen = [
    [ecke(-.5, -1), ecke(.5, -1), ...bogen(-60, -120)], [ecke(.5, -1), ecke(1, 0), ...bogen(0, -60)], [ecke(1, 0), ecke(.5, 1), ...bogen(60, 0)],
    [ecke(.5, 1), ecke(-.5, 1), ...bogen(120, 60)], [ecke(-.5, 1), ecke(-1, 0), ...bogen(180, 120)], [ecke(-1, 0), ecke(-.5, -1), ...bogen(240, 180)],
    [ecke(-.5, -1), ecke(.5, -1), ecke(1, 0), ecke(.5, 1), ecke(-.5, 1), ecke(-1, 0)]
  ];

  LOSE.ionen = {
    titel: 'Kratz mich!',
    bild: 'schildkroete',
    aufgabe: 'Rubbel nur richtige Ionen frei!',
    gesucht: 'richtigen Ionen',
    tipp: 'Außen wie ein Edelgas! HG I, II, III geben ab: 1+, 2+, 3+. HG V, VI, VII nehmen auf: 3−, 2−, 1−.',
    plaetze: [[60, 61], [84.5, 73], [84.5, 98], [60, 110], [35.5, 98], [35.5, 73], [60, 85.5]],
    radius: 11.5, // nur für die Textbreite, die Form steht in formen
    formen,
    rand: '#1c3d12',
    feld: ['#eef5f4', '#c5d9d8'],
    stil: { '--titel': '#2a8ea8', '--titel-tief': '#ffffff', '--titel-rand': '#ffffff', '--titel-g': 17, '--titel-y': 5, '--aufgabe-y': 22.5, '--aufgabe-h': 8, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#0f6a80' },
    dinge,

    folie(r) {
      const platte = ['#4d7a22', '#47721f', '#55832a', '#47721f', '#4d7a22', '#55832a', '#5c8a2c'];
      formen.forEach((_, i) => {
        const k = REGELN.kasten(this, i), innen = (x, y, t) => REGELN.abstand(this, i, x, y) <= t;
        r.im(...k, (x, y) => innen(x, y, 0), '#345a17').im(...k, (x, y) => innen(x, y, -1.6), platte[i]);
        r.im(...k, (x, y) => innen(x, y, -4.5) && !innen(x, y, -5.5), '#3d661b').im(...k, (x, y) => innen(x, y, -1.6) && !innen(x - 1, y - 1.4, -1.6), '#6d9c38');
      });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#28c0e0');
      // Strömung und Blasen
      [[14, 10, 4], [40, 7, 3], [84, 9, 4], [109, 8, 3]].forEach(([x, w, b], i) => r.wo((X, Y) => Math.abs(X - x - w * Math.sin(Y / 21 + i * 1.7)) < b * (.55 + .45 * Math.sin(Y / 34 + i)), '#62d8ea'));
      const blase = (x, y, g) => { r.wo((X, Y) => { const d = Math.hypot(X - x, Y - y); return d < g && d > g - 1.1; }, '#a5ecf5'); r.punkt(Math.floor(x - g * .4), Math.floor(y - g * .4), '#ffffff'); };
      [[9, 15, 4], [14, 21, 2.5], [110, 17, 5], [106, 32, 3], [12, 37, 5], [18, 44, 2.5], [107, 48, 4], [7, 100, 4], [113, 100, 3.5], [110, 112, 5], [8, 112, 2.5], [103, 121, 3], [22, 34, 2]].forEach(b => blase(...b));

      const gruen = '#5a8a34', um = '#1c3d12', schuppe = '#3f6a22';
      const flosse = p => { const s = [p, p.map(([x, y]) => [120 - x, y])]; s.forEach(q => { const cx = q.reduce((a, c) => a + c[0], 0) / q.length, cy = q.reduce((a, c) => a + c[1], 0) / q.length; r.vieleck(q.map(([x, y]) => [x + Math.sign(x - cx) * 1.3, y + Math.sign(y - cy) * 1.3]), um).vieleck(q, gruen); r.wo((x, y, c) => c === gruen && ((Math.floor(y / 4) % 2 * 2.5 + x) % 5 < 1 || y % 4 < 1), schuppe); }); };
      flosse([[30, 58], [24, 50], [16, 50], [9, 58], [5, 70], [3, 84], [5, 88], [10, 82], [16, 76], [24, 72]]);
      flosse([[34, 108], [24, 108], [15, 115], [11, 123], [14, 126], [24, 126], [36, 120]]);
      r.vieleck([[53, 48], [51, 40], [53, 34], [60, 30.5], [67, 34], [69, 40], [67, 48]], um).vieleck([[54, 48], [52.4, 40], [54, 35], [60, 31.8], [66, 35], [67.6, 40], [66, 48]], gruen).streuen(52, 31, 68, 40, (x, y) => .9 - Math.hypot(x - 60, y - 34) / 7, '#79a94a');
      [[55, 37], [64, 37]].forEach(([x, y]) => r.eck(x, y, x + 2, y + 2, '#10240a').punkt(x, y, '#ffffff')); r.linie([[58, 42], [60, 43], [62, 42]], 1, um);
      r.oval(MX, MY, RX + 1.6, RY + 1.6, um);
      r.rund(11, 127, 109, 156, 3, '#0f6a80').rund(12, 128, 108, 155, 3, '#8fe6f0').rund(14, 129.5, 106, 153.5, 2, '#f6fdfe');
    }
  };
})();
