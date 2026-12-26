/* Los „Glückskatze“ zum Thema Das Periodensystem lesen (nach Vorlage „Lucky Cat“) */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // ---------- Aufgabe 1: Metall oder Nichtmetall ----------
  const LINKS = [['Li', 'Lithium'], ['Na', 'Natrium'], ['K', 'Kalium'], ['Be', 'Beryllium'], ['Mg', 'Magnesium'], ['Ca', 'Calcium'], ['Ba', 'Barium']];
  const MITTE = [['Al', 'Aluminium'], ['Fe', 'Eisen'], ['Cu', 'Kupfer'], ['Zn', 'Zink'], ['Ag', 'Silber'], ['Au', 'Gold'], ['Pb', 'Blei'], ['Sn', 'Zinn'], ['Ni', 'Nickel'], ['Co', 'Cobalt'], ['Ti', 'Titan'], ['Cr', 'Chrom'], ['Mn', 'Mangan'], ['Pt', 'Platin'], ['Hg', 'Quecksilber'], ['W', 'Wolfram']];
  const NICHT = [['He', 'Helium', 'Edelgas'], ['Ne', 'Neon', 'Edelgas'], ['Ar', 'Argon', 'Edelgas'], ['Kr', 'Krypton', 'Edelgas'], ['Xe', 'Xenon', 'Edelgas'], ['F', 'Fluor', 'Halogen'], ['Cl', 'Chlor', 'Halogen'], ['Br', 'Brom', 'Halogen'], ['I', 'Iod', 'Halogen'],
    ['C', 'Kohlenstoff'], ['N', 'Stickstoff'], ['O', 'Sauerstoff'], ['P', 'Phosphor'], ['S', 'Schwefel'], ['Se', 'Selen']];
  const TRENNEN = { Wasserstoff: 'Wasser-<br>stoff', Kohlenstoff: 'Kohlen-<br>stoff', Stickstoff: 'Stick-<br>stoff', Sauerstoff: 'Sauer-<br>stoff', Quecksilber: 'Queck-<br>silber' };
  const ding = (gut, text) => ([s, name, extra]) => ({ f: s, symbol: s, name: TRENNEN[name] || name, klasse: TRENNEN[name] ? 'klein lang' : 'klein', gut, text: `**${name} (${s}):** ${text(extra)}` });
  const metalle = LINKS.map(ding(true, () => 'steht links im Periodensystem. Metall!'))
    .concat(MITTE.map(ding(true, () => 'glänzt und leitet Strom. Metall!')))
    .concat(NICHT.map(ding(false, x => (x ? 'ein ' + x + ', ' : '') + 'steht rechts oben. Kein Metall.')))
    .concat([{ f: 'H', symbol: 'H', name: TRENNEN.Wasserstoff, klasse: 'klein lang', gut: false, text: '**Wasserstoff (H):** steht zwar links, ist aber die Ausnahme: ein Nichtmetall.' }]);

  // ---------- Aufgabe 2: Periode und Hauptgruppe der Elemente 1 bis 20 ----------
  const lage = RL.elemente.flatMap(({ s, p, hg }) => {
    const wo = `Zeile ${p} = Periode ${p}, Spalte ${RL.roem(hg)} = Hauptgruppe ${RL.roem(hg)}.`;
    const d = (name, gut) => ({ f: s + ' ' + name, symbol: s, name, gut, text: `**${s}, ${name}${gut ? ':** Stimmt! ' : '?** Nein. '}${wo}` });
    // Häufigster Fehler: Zeile und Spalte vertauscht. Sind beide gleich, eins daneben.
    const falschHG = p !== hg ? p : hg + 1, falschP = hg !== p && hg <= 7 ? hg : p + 1;
    return [d('Periode ' + p, true), d('HG ' + RL.roem(hg), true), d('Periode ' + falschP, false), d('HG ' + RL.roem(falschHG), false)];
  });

  LOSE.pse = {
    titel: 'Glückskatze',
    bild: 'glueckskatze',
    plaetze: [[17, 84], [48, 84], [79, 84], [17, 113], [48, 113], [79, 113]],
    radius: 13,
    rand: '#8c3a50',
    bonus: true,
    stil: { '--titel': '#f58aa5', '--titel-tief': '#b8405f', '--titel-rand': '#6b1f35', '--titel-g': 15, '--titel-y': 5, '--aufgabe-y': 56.5, '--aufgabe-h': 8, '--aufgabe-g': 6, '--aufgabe-farbe': '#7a2540', '--aufgabe-schatten': 'transparent', '--bonus-x': 104.5, '--bonus-y': 98, '--bonus-farbe': '#7a2540' },
    varianten: [
      { aufgabe: 'Rubbel nur die Metalle frei!', gesucht: 'Metalle', tipp: '**Metalle** stehen links und unten, **Nichtmetalle** rechts oben. Eine Ausnahme: ganz links oben.', dinge: metalle },
      { aufgabe: 'Rubbel nur, was stimmt!', gesucht: 'richtigen Angaben', tipp: 'Zeile = **Periode**, Spalte = **HG** (Hauptgruppe). 2: Li Be B C N O F Ne, 3: Na Mg Al Si P S Cl Ar', dinge: lage }
    ],

    zeichnen(r, zufall) {
      const um = '#6b2438', rosa = '#f7a8b8', creme = '#fdf0dc';
      r.eck(0, 0, 120, 160, rosa).eck(4, 5, 116, 155, '#e07d95').eck(5, 6, 115, 154, creme);
      r.wo((x, y) => x > 5 && x < 115 && y > 6 && y < 55, '#fde3b8').wo((x, y) => x > 5 && x < 115 && y > 6 && y < 55 && Math.hypot(x - 60, (y - 40) * 1.3) < 36, '#fef3cf').wo((x, y) => x > 5 && x < 115 && y > 46 && y < 55, '#fbc9cc');

      const bluete = (x, y, g = 1) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; r.oval(x + 2.7 * g * Math.cos(a), y + 2.7 * g * Math.sin(a), 2.1 * g, 2.1 * g, '#d9607f'); } for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; r.oval(x + 2.5 * g * Math.cos(a), y + 2.5 * g * Math.sin(a), 1.5 * g, 1.5 * g, '#ffb9c8'); } r.oval(x, y, 1.1 * g, 1.1 * g, '#fff2a8'); };
      const ast = p => p.slice(1).forEach(([x, y], i) => { const [a, b] = p[i], n = Math.ceil(Math.hypot(x - a, y - b)); for (let k = 0; k <= n; k++) r.oval(a + (x - a) * k / n, b + (y - b) * k / n, 1.1, 1.1, '#6d4038'); });
      ast([[5, 48], [14, 42], [21, 36], [30, 33]]); ast([[14, 42], [23, 44], [29, 48]]); ast([[115, 44], [106, 38], [98, 30]]); ast([[106, 38], [98, 42], [93, 47]]);
      [[14, 36], [24, 33], [31, 31], [22, 45], [31, 49], [9, 45], [106, 33], [98, 28], [97, 43], [111, 42], [92, 49]].forEach(p => bluete(...p));
      for (let i = 0; i < 14; i++) { const x = 8 + zufall() * 104, y = 24 + zufall() * 28; r.eck(x, y, x + 2, y + 1.4, '#f590a8'); }

      // Winkekatze
      const w = '#fffaf0', fell = (x, y, a, b) => r.oval(x, y, a, b, w);
      const form = (d, c) => { r.oval(60, 51, 13 + d, 9 + d, c).oval(60, 37, 14 + d, 11 + d, c).vieleck([[46 - d, 34], [47 - d, 21 - d * 1.4], [58 + d, 28]], c).vieleck([[74 + d, 34], [73 + d, 21 - d * 1.4], [62 - d, 28]], c).oval(80, 34, 4 + d, 5 + d, c).vieleck([[70 - d, 50 + d], [77 - d, 37], [83 + d, 38], [77 + d, 52 + d]], c); };
      form(1.2, um); form(0, w);
      r.vieleck([[49, 29], [49.5, 24.5], [54, 28]], '#f590a8').vieleck([[71, 29], [70.5, 24.5], [66, 28]], '#f590a8');
      r.wo((x, y, c) => c === w && (Math.hypot(x - 57, y - 27) < 4.5 || Math.hypot(x - 70, y - 53) < 5 || Math.hypot(x - 82, y - 30) < 3), '#e0a862');
      [[53, 37], [67, 37]].forEach(([x, y]) => r.eck(x - 3, y, x - 2, y + 1, um).eck(x - 2, y - 1, x + 2, y, um).eck(x + 2, y, x + 3, y + 1, um));
      r.eck(59, 39, 61, 40, '#d9607f').eck(57, 41, 59, 42, um).eck(61, 41, 63, 42, um).eck(59, 40, 61, 41, um).oval(49.5, 41, 2, 1.2, '#ffc3cd').oval(70.5, 41, 2, 1.2, '#ffc3cd');
      r.eck(51, 46, 69, 48.6, '#c22d3c').oval(60, 49.4, 2.8, 2.8, um).oval(60, 49.4, 2, 2, '#ffd23f').eck(59, 50, 61, 51, um);
      r.eck(79, 36, 80, 38, '#e8b7bd').eck(82, 36, 83, 38, '#e8b7bd');
      fell(50, 55, 4, 2.6); fell(66, 55, 4, 2.6);

      r.eck(5, 55, 115, 66, '#f7a8b8').eck(5, 56, 115, 65, '#fff6e6');
      // Pfoten: Zehen hinter den Rubbelfeldern
      this.plaetze.forEach(([x, y]) => [-2.62, -1.9, -1.24, -.52].forEach(a => r.oval(x + 15 * Math.cos(a), y + 15.5 * Math.sin(a), 4.2, 4.6, '#d9607f')));
      this.plaetze.forEach(([x, y]) => [-2.62, -1.9, -1.24, -.52].forEach(a => r.oval(x + 15 * Math.cos(a), y + 15.5 * Math.sin(a), 3.3, 3.7, '#f9a9ba')));
      // Bonusfeld
      r.eck(95, 74, 114, 122, '#d9607f').eck(96, 75, 113, 121, '#fff6e6').eck(97, 76, 112, 120, '#ffdfe4'); bluete(104.5, 82, .9); bluete(104.5, 115, .9);
      r.eck(11, 127, 109, 156, um).eck(12, 128, 108, 155, rosa).eck(14, 129, 106, 154, '#fffaf0');
      [[9, 10], [111, 10]].forEach(p => bluete(...p));
    }
  };
})();
