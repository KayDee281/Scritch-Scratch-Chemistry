/* Los „Sammelkarten“ zum Thema Elektronenpaarbindung (nach Vorlage „Booster Pack“): sechs Karten mit Valenzstrichformeln */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  // Bauteile: Atom [Symbol, x, y, freie Paare als Winkel], Bindung [von, nach, Striche]
  const MX = 60, MY = 44, D = 31.5, L = [[], [180], [135, 225], [180, 90, 270]], R = [[], [0], [45, 315], [0, 90, 270]];
  const zwei = (s, t, o, a, b) => ({ a: [[s, MX - 16, MY, L[a]], [t, MX + 16, MY, R[b]]], b: [[0, 1, o]] });
  const drei = (l, m, re, o, p, a, frei, b) => ({ a: [[l, MX - D, MY, L[a]], [m, MX, MY, frei], [re, MX + D, MY, R[b]]], b: [[0, 1, o], [1, 2, p]] });
  const stern = (m, aussen, frei) => ({ a: [[m, MX, MY, frei], ...aussen.map(([s, i, p]) => [s, MX + [-D, D, 0, 0][i], MY + [0, 0, D, -D][i], p ? [L[3], R[3], [0, 90, 180], [0, 180, 270]][i] : []])], b: aussen.map((_, i) => [0, i + 1, 1]) });
  const H = n => Array.from({ length: n }, (_, i) => ['H', i]), hal = (s, n) => Array.from({ length: n }, (_, i) => [s, i, 1]);
  const kette = (s, o, frei) => ({ a: [['H', MX - 1.5 * D, MY], [s, MX - D / 2, MY, frei], [s, MX + D / 2, MY, frei], ['H', MX + 1.5 * D, MY]], b: [[0, 1, 1], [1, 2, o], [2, 3, 1]] });
  const ethen = o => ({ a: [['C', MX - 16, MY], ['C', MX + 16, MY], ['H', MX - 40, MY - 24], ['H', MX - 40, MY + 24], ['H', MX + 40, MY - 24], ['H', MX + 40, MY + 24]], b: [[0, 1, o], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] });
  const ethan = n => ({ a: [['C', MX - 16, MY], ['C', MX + 16, MY], ...[[-47, 0], [47, 0], [-16, -D], [-16, D], [16, -D], [16, D]].slice(0, n).map(([x, y]) => ['H', MX + x, MY + y])], b: [[0, 1, 1], ...[0, 1, 0, 0, 1, 1].slice(0, n).map((c, i) => [c, i + 2, 1])] });
  const OBEN = [270], BEIDE = [90, 270];

  // [Formel, Zeichnung, Bemerkung]
  const RICHTIG = [
    ['H2', zwei('H', 'H', 1, 0, 0), 'Beide H teilen sich ein Paar, jedes hat 2 wie Helium.'], ['F2', zwei('F', 'F', 1, 3, 3), 'F fehlt nur 1 Elektron, also reicht ein Strich.'], ['Cl2', zwei('Cl', 'Cl', 1, 3, 3), 'Cl fehlt nur 1 Elektron, also reicht ein Strich.'], ['Br2', zwei('Br', 'Br', 1, 3, 3), 'Br fehlt nur 1 Elektron, also reicht ein Strich.'], ['I2', zwei('I', 'I', 1, 3, 3), 'I fehlt nur 1 Elektron, also reicht ein Strich.'],
    ['O2', zwei('O', 'O', 2, 2, 2), 'Jedem O fehlen 2 Elektronen, darum die Doppelbindung.'], ['N2', zwei('N', 'N', 3, 1, 1), 'Jedem N fehlen 3 Elektronen, darum die Dreifachbindung.'], ['HF', zwei('H', 'F', 1, 0, 3), 'H hat 2, F hat 1 bindendes und 3 freie Paare.'], ['HCl', zwei('H', 'Cl', 1, 0, 3), 'H hat 2, Cl hat 1 bindendes und 3 freie Paare.'], ['HBr', zwei('H', 'Br', 1, 0, 3), 'H hat 2, Br hat 1 bindendes und 3 freie Paare.'],
    ['H2O', stern('O', H(2), BEIDE), 'O hat 2 bindende und 2 freie Paare, also 8.'], ['H2S', stern('S', H(2), BEIDE), 'S steht unter O und bindet genauso.'], ['OF2', drei('F', 'O', 'F', 1, 1, 3, BEIDE, 3), 'O hat zwei Arme, jedes F einen.'], ['NH3', stern('N', H(3), OBEN), 'N hat 3 bindende und 1 freies Paar, also 8.'], ['PH3', stern('P', H(3), OBEN), 'P steht unter N und bindet genauso.'], ['NF3', stern('N', hal('F', 3), OBEN), 'N hat drei Arme, jedes F einen.'],
    ['CH4', stern('C', H(4), []), 'C hat vier Arme, also 4 bindende Paare.'], ['SiH4', stern('Si', H(4), []), 'Si steht unter C und bindet genauso.'], ['CH3Cl', stern('C', [['H', 0], ['Cl', 1, 1], ['H', 2], ['H', 3]], []), 'Ein H ist durch Cl ersetzt, beide haben einen Arm.'], ['CO2', drei('O', 'C', 'O', 2, 2, 2, [], 2), 'C hat vier Arme: zwei Doppelbindungen.'], ['CS2', drei('S', 'C', 'S', 2, 2, 2, [], 2), 'S steht unter O, also wie bei {CO2}.'], ['HCN', drei('H', 'C', 'N', 1, 3, 0, [], 1), 'C hat vier Arme: 1 zum H und 3 zum N.'],
    ['C2H4', ethen(2), 'C hat vier Arme: 2 zu H, 2 zum anderen C.'], ['C2H2', kette('C', 3, []), 'C hat vier Arme: 1 zu H, 3 zum anderen C.'], ['C2H6', ethan(6), 'Jedes C hat vier Arme: 3 zu H, 1 zum anderen C.'], ['H2O2', kette('O', 1, BEIDE), 'Jedes O hat 2 bindende und 2 freie Paare.']
  ], FALSCH = [
    ['O2', zwei('O', 'O', 1, 2, 2), 'Es muss eine Doppelbindung sein.'], ['N2', zwei('N', 'N', 2, 1, 1), 'Es muss eine Dreifachbindung sein.'], ['N2', zwei('N', 'N', 1, 1, 1), 'Es muss eine Dreifachbindung sein.'], ['F2', zwei('F', 'F', 2, 3, 3), 'Ein Strich genügt.'], ['Cl2', zwei('Cl', 'Cl', 2, 3, 3), 'Ein Strich genügt.'], ['Cl2', zwei('Cl', 'Cl', 1, 2, 2), 'Jedes Cl braucht 3 freie Paare.'], ['Br2', zwei('Br', 'Br', 1, 0, 0), 'Hier fehlen die freien Paare, 3 je Atom.'], ['I2', zwei('I', 'I', 1, 2, 2), 'Jedes I braucht 3 freie Paare.'],
    ['H2', zwei('H', 'H', 2, 0, 0), 'H kann nur einen Strich haben.'], ['HF', zwei('H', 'F', 1, 0, 0), 'Hier fehlen 3 freie Paare.'], ['HCl', zwei('H', 'Cl', 1, 0, 2), 'Hier fehlt ein freies Paar.'], ['HBr', zwei('H', 'Br', 2, 0, 2), 'H kann nur einen Strich haben.'],
    ['H2O', stern('O', H(2), []), 'Es fehlen 2 freie Paare.'], ['H2O', stern('O', H(2), OBEN), 'Es fehlt ein freies Paar.'], ['H2S', stern('S', H(2), []), 'Es fehlen 2 freie Paare.'], ['OF2', drei('F', 'O', 'F', 1, 1, 3, [], 3), 'Es fehlen 2 freie Paare.'], ['NH3', stern('N', H(3), []), 'Es fehlt ein freies Paar.'], ['NH3', stern('N', H(2), OBEN), 'Es fehlt ein H.'], ['PH3', stern('P', H(3), []), 'Es fehlt ein freies Paar.'], ['NF3', stern('N', hal('F', 3), []), 'Es fehlt ein freies Paar.'],
    ['CH4', stern('C', H(3), []), 'Es fehlt ein H.'], ['CH4', stern('C', H(4), [315]), 'C hat hier kein freies Paar.'], ['SiH4', stern('Si', H(3), []), 'Es fehlt ein H.'], ['CO2', drei('O', 'C', 'O', 1, 1, 2, [], 2), 'Es müssen zwei Doppelbindungen sein.'], ['CO2', drei('O', 'C', 'O', 2, 1, 2, [], 2), 'Es müssen zwei Doppelbindungen sein.'], ['CS2', drei('S', 'C', 'S', 1, 1, 2, [], 2), 'Es müssen zwei Doppelbindungen sein.'], ['HCN', drei('H', 'C', 'N', 1, 2, 0, [], 1), 'Zwischen C und N muss eine Dreifachbindung sein.'],
    ['C2H4', ethen(1), 'Zwischen den C muss eine Doppelbindung sein.'], ['C2H2', kette('C', 2, []), 'Zwischen den C muss eine Dreifachbindung sein.'], ['C2H6', ethan(5), 'Es fehlt ein H.'], ['H2O2', kette('O', 1, []), 'Jedem O fehlen 2 freie Paare.']
  ];
  // Außenelektronen jedes Atoms: jeder Strich zählt für beide Atome, jedes freie Paar für eines
  const aussen = m => m.a.map(([s, , , frei = []], i) => [s, 2 * (frei.length + m.b.reduce((n, [x, y, o]) => n + (x === i || y === i ? o : 0), 0))]);
  // Kleine Moleküle größer zeichnen: Ausschnitt so eng wie möglich, immer im Seitenverhältnis der Karte
  const nah = m => {
    const halb = (i, mitte) => Math.max(...m.a.map(a => Math.abs(a[i] - mitte) + (a[0] === 'H' ? 13 : 23))), w = 2 * Math.max(halb(1, MX), halb(2, MY) * 29 / 24, 42), h = w * 24 / 29;
    return { w, h, b: m.b, a: m.a.map(([s, x, y, frei]) => [s, x - MX + w / 2, y - MY + h / 2, frei]) };
  };
  const ding = gut => ([f, m, grund], nr, liste) => {
    const daneben = aussen(m).find(([s, n]) => n !== (s === 'H' ? 2 : 8)), gleich = liste.slice(0, nr).filter(x => x[0] === f).length;
    return { f: f + (gut ? '' : ' falsch' + (gleich ? ' ' + (gleich + 1) : '')), symbol: RL.B.mol(f, nah(m)), name: RL.formel(f), klasse: 'sammel', gut, male: rahmen(nr + (gut ? 0 : 2)), aussen: aussen(m),
      text: `**{${f}}${gut ? ':** Stimmt! ' : `?** Nein, ${daneben[0]} hat hier ${daneben[1] < 8 && daneben[0] !== 'H' ? 'nur ' : ''}${daneben[1]} Außenelektronen statt ${daneben[0] === 'H' ? 2 : 8}. `}${grund}` };
  };
  const BUNT = ['#e88a2a', '#d42f35', '#3f8fd0', '#58a83c', '#8a4fc4'];
  const rahmen = nr => (r, x, y) => { const c = BUNT[nr % 5]; r.eck(x - 16, y - 18, x + 16, y + 18, c).eck(x - 14.5, y - 16.5, x + 14.5, y + 7.5, '#fbfdff').eck(x - 14.5, y + 9, x + 14.5, y + 16.5, '#f7e6c8'); };

  LOSE.bindung = {
    titel: 'Sammelkarten',
    bild: 'sammelkarten',
    aufgabe: 'Rubbel nur richtige Strichformeln!',
    gesucht: 'richtigen Strichformeln',
    tipp: 'Zähl jeden Strich am Atom als **2** Elektronen, auch die blauen freien Paare. Jedes Atom braucht 8, **H nur 2**.',
    plaetze: [[22, 63], [60, 63], [98, 63], [22, 105], [60, 105], [98, 105]],
    radius: [16, 18],
    rand: '#17100c',
    stil: { '--titel': '#ffd84a', '--titel-tief': '#d98a14', '--titel-rand': '#24104f', '--titel-g': 15, '--titel-y': 6, '--aufgabe-y': 25, '--aufgabe-h': 11, '--aufgabe-g': 6.1, '--aufgabe-farbe': '#ffffff', '--aufgabe-schatten': '#24104f' },
    dinge: RICHTIG.map(ding(true)).concat(FALSCH.map(ding(false))),

    folie(r) {
      this.plaetze.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i); r.im(...k, () => true, '#9a4f22').streuen(...k, (a, b) => (b - y + 4) / 40, '#8a4119');
        r.im(...k, (a, b) => { const d = Math.max(Math.abs(a - x) - 13.5, Math.abs(b - y) - 15.5); return d < 0 && d > -1; }, '#6f3010').im(...k, (a, b) => Math.abs(a - x) + Math.abs(b - y) < 7, '#b8672f').im(...k, (a, b) => Math.abs(a - x) + Math.abs(b - y) < 4, '#ffd84a');
      });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#4a2a9c').streuen(0, 0, 120, 160, (x, y) => .8 - Math.hypot((x - 60) / 70, (y - 60) / 60), '#6a3fd0').wo((x, y) => (x * .7 + y) % 46 < 5, '#7d55e0');
      // Aufgerissene Folie hinter den Karten
      r.vieleck([[0, 58], [10, 44], [38, 48], [60, 41], [84, 47], [112, 43], [120, 60], [120, 116], [106, 124], [80, 120], [58, 125], [30, 121], [8, 125], [0, 112]], '#b9d2dc').wo((x, y, c) => c === '#b9d2dc' && (x + y * .5) % 17 < 3, '#dcebf1');
      this.plaetze.forEach(([x, y]) => r.eck(x - 15, y - 16, x + 18.5, y + 21, '#33195f').rund(x - 17.6, y - 19.6, x + 17.6, y + 19.6, 2, '#17100c'));
      const funkel = (x, y, g, c) => r.linie([[x - g, y], [x + g, y]], 1, c).linie([[x, y - g], [x, y + g]], 1, c).punkt(x, y, '#ffffff');
      funkel(7, 22, 2, '#ffd84a'); funkel(113, 23, 2, '#ffd84a'); funkel(14, 40, 1, '#ffffff'); funkel(105, 38, 1, '#ffffff'); funkel(5, 138, 2, '#ffd84a'); funkel(114, 146, 2, '#ffd84a');
      r.rund(11, 128, 109, 156, 2, '#17100c').rund(12, 129, 108, 155, 2, '#e88a2a').eck(14, 130.5, 106, 153.5, '#fff6e2');
    }
  };
})();
