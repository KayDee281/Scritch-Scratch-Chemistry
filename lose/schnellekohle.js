/* Los „Schnelle Kohle“ zum Thema Reaktionsgleichungen (nach Vorlage „Quick Cash“): eine große Rubbelfläche aus sechs Feldern */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const RICHTIG = ['2 H2 + O2 -> 2 H2O', 'H2 + Cl2 -> 2 HCl', 'H2 + Br2 -> 2 HBr', 'N2 + 3 H2 -> 2 NH3', 'N2 + O2 -> 2 NO', '2 NO + O2 -> 2 NO2', 'C + O2 -> CO2', '2 C + O2 -> 2 CO', '2 CO + O2 -> 2 CO2', 'C + 2 H2 -> CH4', 'S + O2 -> SO2', '2 SO2 + O2 -> 2 SO3',
    '2 Mg + O2 -> 2 MgO', '2 Ca + O2 -> 2 CaO', '2 Cu + O2 -> 2 CuO', '4 Na + O2 -> 2 Na2O', '4 Al + 3 O2 -> 2 Al2O3', '4 Fe + 3 O2 -> 2 Fe2O3', '2 Na + Cl2 -> 2 NaCl', '2 K + Cl2 -> 2 KCl', '2 Li + F2 -> 2 LiF', 'Mg + Cl2 -> MgCl2', '2 Al + 3 Cl2 -> 2 AlCl3',
    'Fe + S -> FeS', '2 Na + S -> Na2S', '2 HgO -> 2 Hg + O2', '2 H2O2 -> 2 H2O + O2', 'CaCO3 -> CaO + CO2', 'Mg + 2 HCl -> MgCl2 + H2', 'CH4 + 2 O2 -> CO2 + 2 H2O'];
  const FALSCH = ['H2 + O2 -> H2O', '2 H2 + O2 -> H2O', 'H2 + Cl2 -> HCl', 'H2 + Br2 -> HBr', 'N2 + H2 -> NH3', 'N2 + 2 H2 -> 2 NH3', 'N2 + O2 -> NO', 'NO + O2 -> NO2', 'C + O2 -> CO', 'CO + O2 -> CO2', 'C + H2 -> CH4', 'SO2 + O2 -> SO3',
    'Mg + O2 -> MgO', '2 Mg + O2 -> MgO', 'Ca + O2 -> CaO', 'Cu + O2 -> CuO', '2 Na + O2 -> Na2O', 'Al + O2 -> Al2O3', '2 Al + 3 O2 -> Al2O3', '4 Fe + O2 -> 2 Fe2O3', '2 Fe + O2 -> Fe2O3', 'Na + Cl2 -> NaCl', 'K + Cl2 -> 2 KCl', 'Li + F2 -> LiF', 'Al + Cl2 -> AlCl3',
    'Na + S -> Na2S', 'HgO -> Hg + O2', 'H2O2 -> H2O + O2', 'Mg + HCl -> MgCl2 + H2', 'CH4 + O2 -> CO2 + H2O', 'CH4 + O2 -> CO2 + 2 H2O'];
  // Atome einer Seite zählen
  const zaehlen = seite => { const z = {}; seite.split(' + ').forEach(t => { const [, k, f] = /^(\d*)\s*(.+)$/.exec(t.trim()), a = RL.atome(f); for (const e in a) z[e] = (z[e] || 0) + a[e] * (Number(k) || 1); }); return z; };
  const nackt = g => g.replace(/(^|[+>] )\d+ /g, '$1'), LOESUNG = Object.fromEntries(RICHTIG.map(g => [nackt(g), g]));
  const ding = gut => g => {
    const [links, rechts] = g.split(' -> '), a = zaehlen(links), b = zaehlen(rechts), schief = Object.keys(a).filter(e => a[e] !== b[e]);
    const text = schief.length ? `Links ${schief.map(e => a[e] + ' ' + e).join(' und ')}, rechts ${schief.map(e => b[e] + ' ' + e).join(' und ')}. Richtig: {${LOESUNG[nackt(g)]}}`
      : `Links und rechts gleich viele: ${Object.keys(a).map(e => a[e] + ' ' + e).join(', ').replace(/, ([^,]*)$/, ' und $1')}.`;
    return { f: g, schild: RL.formel(links) + RL.formel('-> ' + rechts), klasse: 'mitte zeilen' + (rechts.length > 9 ? ' eng' : ''), gut, text: `**{${g}}${gut ? ':** Stimmt! ' : '?** Nein. '}${text}` };
  };

  const kupfer = '#b4643f', X0 = 5, X1 = 93, Y0 = 65, Y1 = 125;

  LOSE.gleichungen = {
    titel: 'Schnelle Kohle',
    bild: 'schnellekohle',
    aufgabe: 'Rubbel nur ausgeglichene Gleichungen!',
    gesucht: 'ausgeglichenen Gleichungen',
    tipp: 'Zähl jede Atomsorte **links und rechts** vom Pfeil. Die große Zahl gilt für die ganze Formel dahinter. Alles gleich? Dann stimmt es.',
    plaetze: [[27, 75], [71, 75], [27, 95], [71, 95], [27, 115], [71, 115]],
    radius: [21.5, 9.5],
    dicht: true, // die Felder grenzen aneinander, wie auf der Vorlage
    rand: '#6b3420',
    feld: ['#eceae4', '#c9c5bb'],
    bonus: true,
    stil: { '--titel': '#ffc58a', '--titel-tief': '#ef7a3a', '--titel-rand': '#3a1a1c', '--titel-g': 16.5, '--titel-y': 6, '--aufgabe-y': 53, '--aufgabe-h': 9, '--aufgabe-g': 5.9, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#7a2c0c', '--bonus-x': 105.5, '--bonus-y': 107, '--bonus-farbe': '#ffe27a' },
    dinge: RICHTIG.map(ding(true)).concat(FALSCH.map(ding(false))),

    folie(r) {
      r.eck(X0, Y0, X1, Y1, kupfer).streuen(X0, Y0, X1, Y1, (x, y) => .9 - Math.hypot((X1 - 6 - x) / 60, (y - Y0 - 8) / 42), '#cb7d58').streuen(X0, Y0, X1, Y1, (x, y) => .55 - Math.hypot((X1 - 6 - x) / 40, (y - Y0 - 8) / 26), '#dd9873').streuen(X0, Y0, X1, Y1, (x, y) => .5 - Math.hypot((x - X0) / 50, (Y1 - y) / 34), '#99502f');
      // feine Linien zwischen den Feldern
      this.plaetze.forEach((_, i) => { const k = REGELN.kasten(this, i); r.im(...k, (x, y) => { const d = REGELN.abstand(this, i, x, y); return d <= 0 && d > -1 && (Math.floor(x) + Math.floor(y)) % 2 === 0; }, '#8a4528'); });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#e86a1c').streuen(0, 0, 120, 70, (x, y) => 1.15 - (y + x * .16) / 54, '#eaae1c');
      const um = '#3a1a1c';
      // Haufen aus Kohle, Münzstapel und Scheine
      const brocken = (x, y, a, b) => { r.vieleck([[x - a, y + b * .3], [x - a * .6, y - b * .8], [x + a * .2, y - b], [x + a, y - b * .2], [x + a * .7, y + b], [x - a * .7, y + b]], '#120d14').vieleck([[x - a * .7, y + b * .2], [x - a * .4, y - b * .6], [x + a * .15, y - b * .75], [x + a * .1, y + b * .1]], '#4a4456').vieleck([[x + a * .1, y + b * .1], [x + a * .15, y - b * .75], [x + a * .75, y - b * .15], [x + a * .5, y + b * .6]], '#2c2733').punkt(Math.floor(x - a * .25), Math.floor(y - b * .5), '#b9b2cc'); };
      [[45, 46, 7, 6], [58, 47, 8, 6], [71, 46, 7, 6], [51, 38, 7, 5.6], [64, 38, 7.4, 6], [58, 31, 6, 5]].forEach(b => brocken(...b));
      const stapel = (x, y, n) => { for (let i = 0; i < n; i++) r.oval(x, y - i * 3, 6, 2.6, um).oval(x, y - i * 3 - .3, 5, 1.8, '#f2b22a'); r.oval(x, y - (n - 1) * 3 - .5, 3.4, 1, '#ffe27a'); };
      stapel(32, 49, 4); stapel(22, 50, 6); stapel(12, 50.5, 3);
      const schein = (x, y) => { r.vieleck([[x, y], [x + 17, y - 5], [x + 22, y + 3], [x + 5, y + 9]], um).vieleck([[x + 1.4, y + .6], [x + 16.6, y - 3.8], [x + 20.4, y + 2.6], [x + 5.6, y + 7.6]], '#7fa65a').oval(x + 11, y + 2, 3, 2.2, '#c5e05a').linie([[x + 8, y - 1.6], [x + 13, y + 5.6]], 1, '#f4f0d8'); };
      schein(86, 45); schein(88, 39.5); schein(85, 34);
      [[7, 32, 9], [4, 37, 13], [9, 42, 6]].forEach(([x, y, l]) => r.linie([[x, y], [x + l, y]], 1, '#fff0b0'));

      r.eck(X0 - 1.5, Y0 - 1.5, X1 + 1.5, Y1 + 1.5, '#6b3420');
      // Bonus: Stern im braunen Kasten
      r.eck(96, 66, 115, 125, '#6b3420').eck(97, 67, 114, 124, '#854726');
      const stern = (g, c, dy = 0) => r.vieleck(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, l = i % 2 ? g * .45 : g; return [105.5 + l * Math.cos(a), 82 + dy + l * Math.sin(a)]; }), c);
      stern(9, '#3a1a1c', 1.2); stern(8, '#f2b22a'); stern(4.4, '#ffe27a');
      r.eck(11, 127, 109, 156, um).eck(12, 128, 108, 155, '#eaae1c').eck(14, 129.5, 106, 153.5, '#fff8ea');
    }
  };
})();
