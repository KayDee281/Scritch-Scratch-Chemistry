/* Los „Süßes oder Saures“ zum Thema Alkene und Alkine (nach Vorlage „Trick or Treat“): Kürbis und eine Schüssel mit sechs Bonbons */
(function () {
  'use strict';
  window.LOSE = window.LOSE || {};

  const STAMM = ['', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct'], f = (c, h) => 'C' + (c > 1 ? c : '') + 'H' + h;
  const ART = { an: ['Alkan', 'nur Einfachbindungen', n => 2 * n + 2, 'doppelt so viele H wie C, plus 2'], en: ['Alken', 'eine Doppelbindung', n => 2 * n, 'genau doppelt so viele H wie C'], in: ['Alkin', 'eine Dreifachbindung', n => 2 * n - 2, 'doppelt so viele H wie C, minus 2'] };
  const T = (name, art, schild, grund, klasse) => ({ name, art, schild, grund, klasse: 'mitte ' + klasse });
  const formel = art => n => { const s = f(n, ART[art][2](n)); return T(`{${s}}`, art, RL.formel(s), `${n} C und ${ART[art][2](n)} H: ${ART[art][3]}. Das ist ein ${ART[art][0]}.`, 'wuerfel'); };
  const name = art => s => T(s, art, s, `Die Endung -${art} heißt: ${ART[art][1]}. Das ist ein ${ART[art][0]}.`, s.length > 6 ? 'klein' : 'halb');
  const bau = art => ([s, was]) => T(`{${s}}`, art, RL.formel(s), `${was} Das ist ein ${ART[art][0]}.`, s.includes('[') ? 'halb' : 'klein');
  const alle = [].concat(
    [2, 3, 4, 5, 6, 7, 8].map(formel('en')), ['Ethen', 'Propen', 'But-1-en', 'But-2-en', 'Pent-1-en', 'Hex-3-en'].map(name('en')), [['H2C=CH2', 'Zwei Striche zwischen den C: Doppelbindung.'], ['C_[n]H_[2n]', 'Doppelt so viele H wie C.']].map(bau('en')),
    [2, 3, 4, 5, 6, 7, 8].map(formel('in')), ['Ethin', 'Propin', 'But-1-in', 'But-2-in', 'Pent-1-in', 'Hex-2-in'].map(name('in')), [['HC≡CH', 'Drei Striche zwischen den C: Dreifachbindung.'], ['C_[n]H_[2n-2]', 'Doppelt so viele H wie C, minus 2.']].map(bau('in')),
    [1, 2, 3, 4, 5, 6, 7, 8].map(formel('an')), ['Ethan', 'Propan', 'Butan', 'Hexan', 'Octan'].map(name('an')), [['H3C-CH3', 'Nur ein Strich zwischen den C.'], ['C_[n]H_[2n+2]', 'Doppelt so viele H wie C, plus 2.']].map(bau('an')));
  const suche = (aufgabe, gesucht, tipp, arten) => ({ aufgabe, gesucht, tipp, dinge: alle.map(d => { const gut = arten.includes(d.art); return { f: d.name.replace(/[{}]/g, ''), schild: d.schild, klasse: d.klasse, gut, text: `**${d.name}${gut ? ':** Stimmt! ' : '?** Nein. '}${d.grund}` }; }) });

  // Richtig gezählt? Die Mehrfachbindung bekommt die kleinere Zahl.
  const gezaehlt = ['en', 'in'].flatMap(art => [4, 5, 6, 7].flatMap(n => Array.from({ length: n - 1 }, (_, i) => i + 1).map(p => {
    const kurz = Math.min(p, n - p), s = STAMM[n] + '-' + p + '-' + art, gut = p === kurz, kette = `${n} C, ${art === 'en' ? 'Doppel' : 'Dreifach'}bindung hinter C${p}`;
    return { f: s, schild: s, klasse: 'mitte klein', gut, text: gut ? `**${s}:** Stimmt! ${kette}. ${p === n - p ? 'Von beiden Seiten gleich.' : `Von der anderen Seite wäre es die ${n - p}, das ist größer.`}` : `**${s}?** Nein. Zähl von der anderen Seite, dann wird die Zahl kleiner: ${STAMM[n]}-${kurz}-${art}.` };
  })));

  const BONBON = [['#8a3fb0', '#b76ede', '#5a2378'], ['#5f9c2a', '#92cf4c', '#3b6817'], ['#3148c0', '#6580ee', '#1c2c80'], ['#e0751c', '#ffa953', '#9c4a0a'], ['#8a3fb0', '#b76ede', '#5a2378'], ['#5f9c2a', '#92cf4c', '#3b6817']];

  LOSE.alkene = {
    titel: 'Süßes oder Saures',
    bild: 'suesses',
    varianten: [
      suche('Rubbel nur Alkene frei!', 'Alkene', 'Alk**en**: Endung -en, Doppelbindung, genau doppelt so viele H wie C. Ringe kommen hier nicht vor.', ['en']),
      { aufgabe: 'Rubbel nur richtige Namen frei!', gesucht: 'richtigen Namen', tipp: 'Die Zahl sagt, wo die Mehrfachbindung sitzt. Zähl von beiden Seiten, die **kleinere** gilt. Pent 5 C, Hex 6, Hept 7.', dinge: gezaehlt },
      suche('Rubbel nur Alkine frei!', 'Alkine', 'Alk**in**: Endung -in, Dreifachbindung, doppelt so viele H wie C, **minus 2**. Ringe kommen hier nicht vor.', ['in']),
      suche('Rubbel nur Ungesättigtes frei!', 'ungesättigten Stoffe', 'Ungesättigt heißt: Doppel- oder Dreifachbindung. Also alles außer den Alkanen (-an, plus 2 H). Ringe kommen hier nicht vor.', ['en', 'in'])
    ],
    plaetze: [[25, 68], [60, 68], [95, 68], [25, 98], [60, 98], [95, 98]],
    radius: 14,
    rand: '#1d1440',
    feld: ['#fff3dc', '#ecd3a6'],
    stil: { '--titel': '#ffa53a', '--titel-tief': '#7a2c0a', '--titel-rand': '#3a1230', '--titel-g': 11.6, '--titel-y': 7, '--aufgabe-y': 115, '--aufgabe-h': 10.5, '--aufgabe-g': 6.4, '--aufgabe-farbe': '#ffd9a0', '--aufgabe-schatten': '#3a1230' },

    folie(r) {
      this.plaetze.forEach(([x, y], i) => {
        const k = REGELN.kasten(this, i), [mitte, hell, tief] = BONBON[i]; r.im(...k, () => true, mitte);
        // Drehbonbon: Wirbel, Glanz und Papierrand
        r.im(...k, (a, b) => { const w = Math.atan2(b - y, a - x) / 6.283 * 6 + Math.hypot(a - x, b - y) / 7 + 12; return w % 1 < .42; }, hell).im(...k, (a, b) => Math.hypot(a - x, b - y) > 11.8, tief).oval(x - 5, y - 6, 2.2, 1.5, '#ffffff');
      });
    },

    zeichnen(r, zufall) {
      // Abendhimmel mit Mond und Wolke, darunter der Tisch
      r.eck(0, 0, 120, 160, '#b0401c').streuen(0, 0, 120, 60, (x, y) => 1 - y / 50, '#7a2360').streuen(0, 20, 120, 80, (x, y) => (y - 22) / 60, '#e8822a').eck(0, 82, 120, 160, '#7d3f14').streuen(0, 82, 120, 160, (x, y) => (y - 86) / 80, '#57280b');
      r.oval(22, 32, 7, 7, '#ffd27a').oval(25, 30, 6.4, 6.4, '#8f2c50');
      [[6, 48, 10, 5], [18, 45, 9, 6], [31, 48, 9, 5], [44, 50, 8, 3.5]].forEach(([x, y, a, b]) => r.oval(x, y, a, b, '#4a1f86')); r.eck(0, 47, 50, 53, '#4a1f86').streuen(0, 47, 52, 54, (x, y) => (y - 46) / 9, '#341361');
      // Kürbis
      const um = '#3a1230';
      r.oval(84, 45, 28, 22, um); [[62, 46, 9, 17], [106, 46, 9, 17], [72, 45, 12, 20], [96, 45, 12, 20], [84, 44, 12, 21]].forEach(([x, y, a, b]) => r.oval(x, y, a, b, '#c65a0e').oval(x - 1, y - 1, a - 1.6, b - 1.6, '#f28a1c').oval(x - 2, y - 4, a - 5, b - 7, '#ffa53a'));
      r.vieleck([[81, 24], [87, 24], [90, 19], [85, 20]], '#3f7a1f').linie([[86, 23], [96, 21], [102, 24], [107, 21]], 1, '#3f7a1f').linie([[82, 23], [73, 21], [68, 24]], 1, '#3f7a1f');
      [[73, -1], [95, 1]].forEach(([x, s]) => r.oval(x, 38, 5.4, 4.4, um).oval(x + s, 41, 4.4, 3.4, '#f28a1c')); r.vieleck([[84, 40], [87.4, 46], [80.6, 46]], um);
      r.vieleck([[66, 47], [76, 51], [84, 52], [92, 51], [102, 47], [97, 57], [71, 57]], um).eck(78, 51, 82, 54, '#f28a1c').eck(89, 50, 93, 53, '#f28a1c');
      // Schüssel voller Bonbons
      r.oval(60, 86, 57, 33.6, um).oval(60, 86, 56, 32.6, '#4a48c0').oval(60, 82, 54, 28.6, '#7d7bee').oval(60, 82, 52.4, 27.2, um);
      for (let i = 0; i < 430; i++) { const w = zufall() * 6.283, g = Math.sqrt(zufall()), x = 60 + 51 * g * Math.cos(w), y = 82 + 25.6 * g * Math.sin(w); r.oval(x, y, 2.6, 1.8, ['#8a3fb0', '#5f9c2a', '#3148c0', '#e0751c', '#a8871e', '#6b2a8c'][i % 6]); }
      this.plaetze.forEach(([x, y], i) => { const [mitte, , tief] = BONBON[i]; [-1, 1].forEach(s => r.vieleck([[x + s * 12, y], [x + s * 18, y - 6], [x + s * 18, y + 6]], um).vieleck([[x + s * 12, y], [x + s * 17, y - 4.4], [x + s * 17, y + 4.4]], s < 0 ? mitte : tief)); });
      r.rund(11, 127, 109, 156, 2, um).rund(12, 128, 108, 155, 2, '#f28a1c').eck(14, 129.5, 106, 153.5, '#fff8ea');
    }
  };
})();
