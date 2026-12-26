/* Kern: Namensraum, Textformat, Chemiedaten, Bauhelfer für Aufgaben */
window.RL = { kapitel: [], themen: [] };
(function () {
  'use strict';

  // ---------- Zufall ----------
  RL.zufall = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  RL.eins = arr => arr[Math.floor(Math.random() * arr.length)];
  RL.mischen = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = RL.zufall(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  RL.probe = (arr, n) => RL.mischen(arr).slice(0, n);

  // ---------- Textformat ----------
  // {H2O} {SO4^2-} {^23Na} {C_[n]H_[2n+2]} -> Formel, **fett**, \n -> Umbruch
  RL.formel = s => {
    const lang = s.length > 26 || s.includes('->');
    const h = s.replace(/</g, '&lt;').replace(/->/g, '→')
      .replace(/\^(\d*[+-]?)|_\[([^\]]*)\]|([A-Za-z)])(\d+)|-/g, (m, hoch, tief, vor, zahl) => {
        if (hoch !== undefined) return '<sup>' + hoch.replace('-', '−') + '</sup>';
        if (tief !== undefined) return '<sub>' + tief.replace('-', '−') + '</sub>';
        if (vor !== undefined) return vor + '<sub>' + zahl + '</sub>';
        return '–';
      });
    return '<span class="fx' + (lang ? ' lang' : '') + '">' + h + '</span>';
  };
  RL.fmt = s => String(s)
    .split(/(\{[^}]*\})/)
    .map(t => t[0] === '{' ? RL.formel(t.slice(1, -1)) : t.replace(/</g, '&lt;').replace(/\n/g, '<br>').replace(/[A-Za-zÄÖÜäöü]*-?\d(,\d)*-[A-Za-zäöü]+(-[\da-z]+)*/g, '<span class="fx">$&</span>')) // Namen wie But-1-en nicht umbrechen
    .join('')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  // Atome in einer Formel zählen, auch mit Klammern: Al2(SO4)3
  RL.atome = f => {
    const stapel = [{}];
    const re = /([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/g;
    let m;
    f = f.replace(/\^\d*[+-]/g, '');
    while ((m = re.exec(f))) {
      if (m[1]) { const o = stapel[stapel.length - 1]; o[m[1]] = (o[m[1]] || 0) + (+m[2] || 1); }
      else if (m[3]) stapel.push({});
      else { const o = stapel.pop(), z = stapel[stapel.length - 1]; for (const k in o) z[k] = (z[k] || 0) + o[k] * (+m[4] || 1); }
    }
    return stapel[0];
  };
  RL.ggt = (a, b) => b ? RL.ggt(b, a % b) : a;

  // ---------- Elemente ----------
  // [Z, Symbol, Name, Masse, A des häufigsten Isotops, Hauptgruppe, Periode, Art]
  const roh = [
    [1, 'H', 'Wasserstoff', '1,01', 1, 1, 1, 'n'], [2, 'He', 'Helium', '4,00', 4, 8, 1, 'n'],
    [3, 'Li', 'Lithium', '6,94', 7, 1, 2, 'm'], [4, 'Be', 'Beryllium', '9,01', 9, 2, 2, 'm'],
    [5, 'B', 'Bor', '10,81', 11, 3, 2, 'h'], [6, 'C', 'Kohlenstoff', '12,01', 12, 4, 2, 'n'],
    [7, 'N', 'Stickstoff', '14,01', 14, 5, 2, 'n'], [8, 'O', 'Sauerstoff', '16,00', 16, 6, 2, 'n'],
    [9, 'F', 'Fluor', '19,00', 19, 7, 2, 'n'], [10, 'Ne', 'Neon', '20,18', 20, 8, 2, 'n'],
    [11, 'Na', 'Natrium', '22,99', 23, 1, 3, 'm'], [12, 'Mg', 'Magnesium', '24,31', 24, 2, 3, 'm'],
    [13, 'Al', 'Aluminium', '26,98', 27, 3, 3, 'm'], [14, 'Si', 'Silicium', '28,09', 28, 4, 3, 'h'],
    [15, 'P', 'Phosphor', '30,97', 31, 5, 3, 'n'], [16, 'S', 'Schwefel', '32,06', 32, 6, 3, 'n'],
    [17, 'Cl', 'Chlor', '35,45', 35, 7, 3, 'n'], [18, 'Ar', 'Argon', '39,95', 40, 8, 3, 'n'],
    [19, 'K', 'Kalium', '39,10', 39, 1, 4, 'm'], [20, 'Ca', 'Calcium', '40,08', 40, 2, 4, 'm']
  ];
  RL.elemente = roh.map(r => ({ Z: r[0], s: r[1], name: r[2], masse: r[3], A: r[4], hg: r[5], p: r[6], art: r[7] }));
  RL.weitere = [[26, 'Fe', 'Eisen'], [29, 'Cu', 'Kupfer'], [30, 'Zn', 'Zink'], [35, 'Br', 'Brom'], [47, 'Ag', 'Silber'], [53, 'I', 'Iod'], [79, 'Au', 'Gold'], [82, 'Pb', 'Blei']]
    .map(r => ({ Z: r[0], s: r[1], name: r[2] }));
  // Woran man das Element im Alltag erkennt (kurz, für die Begründungen auf den Losen)
  RL.fakt = {
    H: 'Das leichteste Gas überhaupt.', He: 'Füllt Luftballons.', Li: 'Steckt in Handy-Akkus.', Be: 'Sehr leicht und sehr hart.', B: 'Steckt in hitzefestem Glas.',
    C: 'Als Graphit und als Diamant bekannt.', N: 'Macht 78 % der Luft aus.', O: 'Macht 21 % der Luft aus.', F: 'Reagiert mit fast allem.', Ne: 'Leuchtet in Leuchtröhren rot.',
    Na: 'So weich, dass man es schneiden kann.', Mg: 'Verbrennt mit grellem Licht.', Al: 'Leicht, gut für Dosen und Flugzeuge.', Si: 'Daraus sind Computerchips.', P: 'Steckt in der Reibfläche von Streichhölzern.',
    S: 'Gelb und spröde.', Cl: 'Ein giftiges, gelbgrünes Gas.', Ar: 'Schutzgas beim Schweißen.', K: 'Reagiert heftig mit Wasser.', Ca: 'Steckt gebunden in Knochen und Kalk.',
    Ti: 'Leicht und fest, gut für Implantate.', Cr: 'Macht Stahl rostfrei.', Mn: 'Macht Stahl härter.', Fe: 'Hauptteil von Stahl, kann rosten.', Co: 'Steckt in Akkus und Magneten.', Ni: 'Steckt in Münzen.',
    Cu: 'Leitet Strom sehr gut: Kabel!', Zn: 'Schützt Eisen vor Rost.', Se: 'Der Körper braucht winzige Mengen davon.', Br: 'Eine rotbraune Flüssigkeit.', Kr: 'Ein Füllgas für Lampen.',
    Ag: 'Leitet Strom am besten von allen.', Sn: 'Damit wird gelötet.', I: 'Grauschwarze Kristalle, violetter Dampf.', Xe: 'Leuchtet in hellen Scheinwerfern.', Ba: 'Färbt Flammen grün.',
    W: 'Schmilzt erst bei über 3400 °C.', Pt: 'Steckt im Abgaskatalysator.', Au: 'Läuft an der Luft nicht an.', Hg: 'Das einzige Metall, das bei 20 °C flüssig ist.', Pb: 'Weich und sehr schwer.', Rn: 'Ein radioaktives Gas aus dem Boden.'
  };
  RL.el = s => RL.elemente.find(e => e.s === s);
  RL.roem = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][n];
  RL.stufen = e => { const r = []; for (const max of [2, 8, 8, 2]) { if (e <= 0) break; r.push(Math.min(max, e)); e -= max; } return r; };
  RL.unter = [['1s', 1], ['2s', 1], ['2p', 3], ['3s', 1], ['3p', 3], ['4s', 1]];
  RL.besetzung = e => RL.unter.map(([n, k]) => { const x = Math.min(2 * k, Math.max(0, e)); e -= x; return [n, k, x]; });
  RL.konfig = e => RL.besetzung(e).filter(b => b[2]).map(b => b[0] + '^' + b[2]).join(' ');

  // ---------- Bauhelfer für Aufgaben ----------
  // Falsche Antworten: 'Text' oder ['Text', 'Warum das nicht stimmt']
  RL.A = {
    wahl: (q, richtig, falsch, tipp, erkl, bild) => ({ typ: 'wahl', q, richtig, falsch: falsch.map(f => Array.isArray(f) ? f : [f, '']), tipp, erkl, bild }),
    sortieren: (q, faecher, dinge, tipp, erkl, n) => {
      // Zufallsauswahl, aber jedes Fach kommt mindestens einmal vor
      const pflicht = faecher.map((_, i) => RL.eins(dinge.filter(d => d[1] === i)));
      const rest = RL.mischen(dinge.filter(d => !pflicht.includes(d)));
      return { typ: 'sortieren', q, faecher, dinge: RL.mischen(pflicht.concat(rest).slice(0, n || 5)), tipp, erkl };
    },
    luecke: (q, text, antworten, extra, tipp, erkl, bild) => ({ typ: 'luecke', q, text, antworten, extra, tipp, erkl, bild }),
    zahlen: (q, felder, tipp, erkl, mehr) => Object.assign({ typ: 'zahlen', q, felder, tipp, erkl }, mehr),
    ausgleichen: (q, links, rechts, loesung, erkl, tipp) => ({
      typ: 'ausgleichen', q, links, rechts, loesung, erkl,
      tipp: tipp || 'Geh Element für Element vor: zuerst Metalle und C, dann H, ganz zuletzt O. Die Zähltabelle zeigt dir, was noch nicht passt.'
    }),
    salz: (name, kat, kq, an, aq, erkl) => ({
      typ: 'salz', q: 'Baue **' + name + '**. Nimm so viele Ionen, dass sich die Ladungen genau aufheben.', kat, kq, an, aq,
      tipp: 'Suche das kleinste gemeinsame Vielfache von ' + kq + ' und ' + aq + '. So viele Plus- und so viele Minusladungen brauchst du.', erkl
    }),
    kaestchen: (q, e, erkl) => ({
      typ: 'kaestchen', q, e, erkl,
      tipp: 'Fülle von links nach rechts. Bei den drei p-Kästchen kommt erst überall ein Pfeil hinein, dann wird gepaart. Tippe ein Kästchen mehrmals an, um es zu ändern.'
    })
  };
})();
