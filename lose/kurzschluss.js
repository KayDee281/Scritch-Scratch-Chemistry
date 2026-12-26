/* Los „Kurzschluss“ zum Thema Elektrolyse (nach Vorlage „The Bomb“): sechs Bauteile zwischen roten und blauen Kabeln */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const zeilen = (...z) => z.map(t => '<span class="fx">' + t + '</span>').join(''), chem = s => RL.formel(s).replace(/<\/?span[^>]*>/g, '');
  // [Name, Zeilen, Begründung]; Teilgleichungen kommen unten dazu
  const KATHODE = [['Minuspol', ['Minuspol'], 'Bei der Elektrolyse ist die Kathode der Minuspol. Dort warten viele Elektronen.'], ['Reduktion', ['Reduktion'], 'Merkwort KatRed: Kathode = Reduktion.'], ['Elektronenaufnahme', ['nimmt', 'e⁻ auf'], 'An der Kathode nehmen die Ionen Elektronen auf.'], ['Kationen kommen an', ['zieht', 'Kationen an'], 'Die Kathode ist negativ. Sie zieht die positiven Ionen an.'], ['viele Elektronen', ['viele', 'Elektronen'], 'Die Stromquelle drückt Elektronen in die Kathode.'],
    ['Ein Metall entsteht', ['Metall', 'entsteht'], 'Metall-Ionen nehmen Elektronen auf und werden zu Metall-Atomen.'], ['Zink-Ionen wandern hin', [chem('Zn^2+'), 'wandert hin'], 'Positives Ion, negativer Pol: Sie ziehen sich an.'], ['Kupfer-Ionen wandern hin', [chem('Cu^2+'), 'wandert hin'], 'Positives Ion, negativer Pol: Sie ziehen sich an.'], ['Natrium-Ionen wandern hin', [chem('Na^+'), 'wandert hin'], 'Positives Ion, negativer Pol: Sie ziehen sich an.'], ['grauer Zinkbelag', ['grauer', 'Zinkbelag'], '{Zn^2+} nimmt hier 2 Elektronen auf und setzt sich als Zink ab.']];
  const ANODE = [['Pluspol', ['Pluspol'], 'Bei der Elektrolyse ist die Anode der Pluspol. Dort fehlen Elektronen.'], ['Oxidation', ['Oxidation'], 'Merkwort AnOx: Anode = Oxidation.'], ['Elektronenabgabe', ['gibt', 'e⁻ ab'], 'An der Anode geben die Ionen Elektronen ab.'], ['Anionen kommen an', ['zieht', 'Anionen an'], 'Die Anode ist positiv. Sie zieht die negativen Ionen an.'], ['wenig Elektronen', ['wenig', 'Elektronen'], 'Die Stromquelle zieht Elektronen aus der Anode heraus.'],
    ['Chlorgas entsteht', ['Chlorgas', 'entsteht'], 'Chlorid gibt Elektronen ab und wird zu {Cl2}.'], ['Chlorid-Ionen wandern hin', [chem('Cl^-'), 'wandert hin'], 'Negatives Ion, positiver Pol: Sie ziehen sich an.'], ['Iodid-Ionen wandern hin', [chem('I^-'), 'wandert hin'], 'Negatives Ion, positiver Pol: Sie ziehen sich an.'], ['Bromid-Ionen wandern hin', [chem('Br^-'), 'wandert hin'], 'Negatives Ion, positiver Pol: Sie ziehen sich an.'], ['braunes Iod', ['braunes', 'Iod'], 'Iodid gibt Elektronen ab und wird zu {I2}. Das sieht man an der braunen Farbe.']];
  const REDUKTION = [['Li^+', 'Li', 1], ['Na^+', 'Na', 1], ['K^+', 'K', 1], ['Ag^+', 'Ag', 1], ['Mg^2+', 'Mg', 2], ['Zn^2+', 'Zn', 2], ['Cu^2+', 'Cu', 2], ['Pb^2+', 'Pb', 2], ['Ni^2+', 'Ni', 2], ['Al^3+', 'Al', 3], ['2 H^+', 'H2', 2]], OXIDATION = [['2 F^-', 'F2', 2], ['2 Cl^-', 'Cl2', 2], ['2 Br^-', 'Br2', 2], ['2 I^-', 'I2', 2], ['2 O^2-', 'O2', 4]];
  const e = n => (n > 1 ? n + ' ' : '') + 'e^-';
  const alle = [...KATHODE.map(x => [true, ...x]), ...ANODE.map(x => [false, ...x])].map(([kat, f, z, grund]) => ({ kat, f, schild: zeilen(...z), grund }))
    .concat(REDUKTION.map(([l, r, n]) => ({ kat: true, f: `{${l} + ${e(n)} -> ${r}}`, schild: zeilen(chem(`${l} + ${e(n)}`), chem('-> ' + r)), grund: 'Hier werden Elektronen aufgenommen: Reduktion, also Kathode.' })))
    .concat(OXIDATION.map(([l, r, n]) => ({ kat: false, f: `{${l} -> ${r} + ${e(n)}}`, schild: zeilen(chem(l + ' ->'), chem(`${r} + ${e(n)}`)), grund: 'Hier werden Elektronen abgegeben: Oxidation, also Anode.' })));
  const variante = (kat, pol) => ({
    aufgabe: `Elektrolyse: Was gehört zur ${pol}?`,
    gesucht: `Felder zur ${pol}`,
    tipp: '**KatRed:** Kathode = Reduktion (nimmt {e^-} auf). **AnOx:** Anode = Oxidation. Kationen gehen zur Kathode, Anionen zur Anode.',
    dinge: alle.map(d => ({ f: d.f.replace(/[{}]/g, ''), schild: d.schild, klasse: 'mitte zeilen kabel', gut: d.kat === kat, text: `**${d.f}${d.kat === kat ? ':** Stimmt! ' : `?** Nein, das gehört zur ${d.kat ? 'Kathode' : 'Anode'}. `}${d.grund}` }))
  });

  const ROT = ['#c9182c', '#ef4a55'], BLAU = ['#1d3fc4', '#4f74ff'], GELB = ['#d9a800', '#ffe14a'];

  LOSE.elektrolyse = {
    titel: 'Kurzschluss',
    titelHtml: 'Kurz-<br>schluss',
    bild: 'kurzschluss',
    varianten: [variante(true, 'Kathode'), variante(false, 'Anode')],
    plaetze: [[22, 72], [60, 72], [98, 72], [22, 108], [60, 108], [98, 108]],
    radius: [16.5, 12.5],
    rand: '#05050d',
    feld: ['#dcecf2', '#b4d0dc'],
    stil: { '--titel': '#16301a', '--titel-schatten': 'none', '--titel-g': 14, '--titel-x': 6, '--titel-b': 66, '--titel-y': 9, '--aufgabe-y': 41, '--aufgabe-h': 11, '--aufgabe-g': 5.8, '--aufgabe-farbe': '#ffe14a', '--aufgabe-schatten': '#05050d' },

    folie(r) {
      this.plaetze.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i); r.im(...k, () => true, '#2b2b4a').im(...k, (a, b) => (Math.floor(a) + Math.floor(b)) % 4 === 0, '#33335a').eck(k[0], k[1], k[2], k[1] + 1, '#4a4a78').eck(k[0], k[1], k[0] + 1, k[3], '#4a4a78').eck(k[0], k[3] - 1, k[2], k[3], '#1a1a30');
        // Lämpchen zwischen den Anschlüssen
        const [tief, hell] = [ROT, GELB, BLAU, GELB, ROT, BLAU][i];
        r.linie([[x, y - 12], [x, y + 12]], 1.4, '#8b8ba8').rund(x - 4.5, y - 7.5, x + 4.5, y + 7.5, 4, '#05050d').rund(x - 3.5, y - 6.5, x + 3.5, y + 6.5, 3, tief).rund(x - 2.5, y - 5.5, x + .5, y + 3, 1.5, hell);
      });
    },

    zeichnen(r) {
      r.eck(0, 0, 120, 160, '#15152b').wo((x, y) => x > 3 && x < 117 && y > 6 && y < 154 && (Math.floor(x) % 6 === 0 || Math.floor(y) % 6 === 0), '#191932');
      // Explosion in der Ecke
      const M = [112, 14], zacken = (g, farbe, n = 11) => r.vieleck(Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n + .2, l = i % 2 ? g * .5 : g * (.85 + .3 * ((i * 7) % 5) / 5); return [M[0] + l * 1.15 * Math.cos(a), M[1] + l * .82 * Math.sin(a)]; }), farbe);
      zacken(37, '#7d2a0c'); zacken(35, '#e8691c'); zacken(23, '#ffa52a'); zacken(14, '#ffee5a');
      [[78, 36], [84, 40], [116, 50], [76, 9]].forEach(([x, y]) => r.eck(x, y, x + 2, y + 2, '#ffa52a'));
      // Anzeige
      r.rund(4, 8, 74, 40, 1.5, '#05050d').rund(5, 9, 73, 39, 1, '#4d9a22').wo((x, y, c) => c === '#4d9a22' && Math.floor(y) % 3 === 0, '#478f1f').eck(6, 10, 72, 11, '#6bbf38').oval(68, 34, 1.4, 1.4, '#ff4a4a');
      // Kabel und Anschlüsse über und unter jedem Bauteil
      this.plaetze.forEach(([x, y], i) => {
        const oben = i % 2 ? BLAU : ROT, unten = i % 2 ? ROT : BLAU, ende = (Y, farbe) => r.eck(x - 2, Y - 1.5, x + 2, Y + 1.5, '#8b8ba8').eck(x - 1, Y - 3, x + 1, Y + 3, farbe[0]).eck(x - 1, Y - 3, x, Y + 3, farbe[1]);
        ende(y - 15.4, oben); ende(y + 15.4, unten);
      });
      r.linie([[24, 90], [40, 91], [58, 89.5]], 1.4, ROT[0]).linie([[62, 90.5], [80, 89], [96, 91]], 1.4, BLAU[0]);
      [[5, 9], [114, 150], [5, 150]].forEach(([x, y]) => r.oval(x, y, 1.5, 1.5, '#5a5a80'));
      r.eck(11, 127, 109, 156, '#05050d').eck(12, 128, 108, 155, '#4d9a22').eck(14, 129.5, 106, 153.5, '#f3fbe8');
    }
  };
})();
