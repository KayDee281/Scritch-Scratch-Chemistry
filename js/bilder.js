/* Bilder: alle Zeichnungen als SVG-Text, ohne Bilddateien */
(function () {
  'use strict';
  const svg = (w, h, inhalt, text) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${text}">${inhalt}</svg>`;
  const t = (x, y, s, k = '', mehr = '') => `<text x="${x}" y="${y}" class="${k}" text-anchor="middle" ${mehr}>${s}</text>`;
  const pfeil = (x1, y1, x2, y2, k = '') => {
    const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${x2 - 9 * Math.cos(a + d)},${y2 - 9 * Math.sin(a + d)}`;
    return `<g class="pf ${k}"><path d="M${x1} ${y1}L${x2 - 6 * Math.cos(a)} ${y2 - 6 * Math.sin(a)}"/><polygon points="${x2},${y2} ${p(.45)} ${p(-.45)}"/></g>`;
  };
  const FARBE = { H: '#fff', O: '#e0483a', C: '#3a3a44', N: '#3f6fd8', Cu: '#d98248', Au: '#eab42c', Na: '#8d6fd1', Cl: '#3fa65a', S: '#eecb3a' };
  const HELL = { O: 1, C: 1, N: 1, Na: 1, Cl: 1 };
  const kugel = (s, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${FARBE[s]}" class="rand"/>` + t(x, y + 4, s, HELL[s] ? 'k hell' : 'k');
  const KUGELN = {
    H2: [['H', -9, 0], ['H', 9, 0]], O2: [['O', -13, 0], ['O', 13, 0]], N2: [['N', -13, 0], ['N', 13, 0]],
    H2O: [['H', -15, 11], ['H', 15, 11], ['O', 0, -3]], CO2: [['O', -24, 0], ['O', 24, 0], ['C', 0, 0]],
    CH4: [['H', -15, -13], ['H', 15, -13], ['H', -15, 13], ['H', 15, 13], ['C', 0, 0]],
    Cu: [['Cu', -14, 8], ['Cu', 14, 8], ['Cu', 0, -14]], Au: [['Au', -14, 8], ['Au', 14, 8], ['Au', 0, -14]], C: [['C', 0, 0]]
  };

  RL.B = {
    // Molekülreihe: ['H2','+','O2','->','H2O'] mit Beschriftung
    teilchen(folge, namen = []) {
      let x = 0, h = '';
      folge.forEach((f, i) => {
        if (f === '+' || f === '->') { x += 14; h += t(x, 46, f === '+' ? '+' : '→', 'gross'); x += 14; return; }
        const b = f === 'CO2' ? 40 : 34; x += b;
        h += KUGELN[f].map(a => kugel(a[0], x + a[1], 40 + a[2], a[0] === 'H' ? 10 : 14)).join('');
        if (namen[i]) h += t(x, 88, namen[i], 'klein');
        x += b;
      });
      return svg(x, 96, h, 'Teilchenbild');
    },

    atom(p, n, e, titel) {
      let h = '';
      RL.stufen(e).forEach((k, i) => {
        const r = 40 + i * 19;
        h += `<circle cx="120" cy="115" r="${r}" class="schale"/>`;
        for (let j = 0; j < k; j++) { const a = -Math.PI / 2 + j * 2 * Math.PI / k + i * .3; h += `<circle cx="${120 + r * Math.cos(a)}" cy="${115 + r * Math.sin(a)}" r="5.5" class="elek"/>`; }
      });
      h += `<circle cx="120" cy="115" r="27" class="kern"/>` + t(120, 112, p + ' p⁺', 'klein hell') + t(120, 126, n + ' n', 'klein hell');
      return svg(240, 232, h + (titel ? t(120, 12, titel, 'klein') : ''), `Atom mit ${p} Protonen, ${n} Neutronen, ${e} Elektronen`);
    },

    nuklid(s, A, Z) {
      return svg(372, 120, `<text x="118" y="88" class="riese">${s}</text>` + `<text x="110" y="48" text-anchor="end" class="gross blau">${A}</text><text x="110" y="90" text-anchor="end" class="gross rot">${Z}</text>`
        + `<text x="246" y="44" class="klein blau">Nukleonenzahl A</text><text x="246" y="58" class="klein">Protonen + Neutronen</text><text x="246" y="86" class="klein rot">Kernladungszahl Z</text><text x="246" y="100" class="klein">Protonen</text>`, `Nuklidschreibweise ${s}, A ${A}, Z ${Z}`);
    },

    stufen(bes, sprung) {
      const y = [170, 115, 72, 40], max = [2, 8, 18, 32]; let h = pfeil(18, 190, 18, 14) + t(40, 16, 'Energie', 'klein');
      y.forEach((yy, i) => {
        h += `<path d="M50 ${yy}H200" class="linie"/><text x="210" y="${yy + 4}" class="klein">n = ${i + 1} · max. ${max[i]}</text>`;
        for (let j = 0; j < (bes ? bes[i] || 0 : 0); j++) h += `<circle cx="${64 + j * 17}" cy="${yy - 8}" r="6" class="elek"/>`;
      });
      if (sprung) h += `<circle cx="100" cy="162" r="6" class="elek"/>` + pfeil(100, 152, 100, 76, 'rot') + pfeil(160, 74, 160, 113, 'gelb') + t(178, 99, 'Licht', 'klein') + t(72, 140, 'Wärme', 'klein');
      return svg(310, 200, h, 'Energiestufen');
    },

    kaestchen(e) {
      let x = 6, h = '';
      RL.besetzung(e).filter(b => b[2]).forEach(([n, k, z]) => {
        for (let i = 0; i < k; i++) {
          const p = z > i ? (z > k + i ? '↑↓' : '↑') : '';
          h += `<rect x="${x + i * 27}" y="6" width="27" height="30" class="kasten"/>` + t(x + i * 27 + 13.5, 27, p, 'mittel');
        }
        h += t(x + k * 13.5, 52, n, 'klein'); x += k * 27 + 9;
      });
      return svg(x, 58, h, 'Kästchenschreibweise ' + RL.konfig(e));
    },

    energie(exo) {
      const a = exo ? 90 : 140, b = exo ? 150 : 70;
      return svg(320, 200, pfeil(26, 180, 26, 12) + pfeil(26, 180, 306, 180) + t(52, 14, 'Energie', 'klein') + t(258, 195, 'Reaktionsverlauf', 'klein')
        + `<path d="M36 ${a}H90C130 ${a} 125 34 155 34S185 ${b} 225 ${b}H290" class="kurve ${exo ? 'rot' : 'blau'}"/><path d="M90 ${a}H262" class="strich"/>`
        + pfeil(155, a, 155, 40, 'gelb') + t(exo ? 138 : 178, a - 14 < 60 ? 72 : a - 14, 'E<tspan dy="4" font-size="9">A</tspan>', 'mittel')
        + pfeil(250, a, 250, b + (exo ? -3 : 3)) + t(272, (a + b) / 2 + 4, 'ΔH', 'mittel') + t(62, a - 8, 'Edukte', 'klein') + t(exo ? 210 : 280, b + (exo ? 18 : -10), 'Produkte', 'klein'), exo ? 'Energiediagramm exotherm' : 'Energiediagramm endotherm');
    },

    uebergang(links, rechts, n) {
      const k = (x, s, a, b, c) => `<rect x="${x}" y="20" width="116" height="78" rx="10" class="feld ${c}"/>` + t(x + 58, 50, s, 'gross') + t(x + 58, 70, a, 'klein') + t(x + 58, 86, b, 'klein');
      return svg(330, 112, k(4, links, 'gibt e⁻ ab', 'Oxidation', 'rot') + pfeil(128, 60, 202, 60, 'blau') + t(165, 50, n + ' e⁻', 'mittel') + k(210, rechts, 'nimmt e⁻ auf', 'Reduktion', 'blau'), `${links} gibt ${n} Elektronen an ${rechts}`);
    },

    elektrolyse() {
      return svg(320, 220, `<path d="M50 90V190Q50 206 66 206H254Q270 206 270 190V90" class="glas"/><path d="M52 104H268V188Q268 204 252 204H68Q52 204 52 188Z" class="wasser"/>`
        + `<rect x="92" y="50" width="14" height="135" class="elektrode"/><rect x="214" y="50" width="14" height="135" class="elektrode"/><path d="M99 50V26H148M221 50V26H172M148 16V36M172 10V42" class="linie"/>`
        + t(136, 20, '−', 'gross blau') + t(186, 20, '+', 'gross rot') + t(134, 135, 'Zn²⁺', 'mittel') + pfeil(152, 150, 112, 150) + t(188, 172, 'I⁻', 'mittel') + pfeil(168, 185, 208, 185)
        + t(52, 66, 'Kathode', 'klein') + t(52, 80, 'Zn entsteht', 'klein') + t(268, 66, 'Anode', 'klein') + t(272, 80, 'I₂ entsteht', 'klein'), 'Elektrolyse von Zinkiodid: Zinkionen wandern zur Kathode, Iodidionen zur Anode');
    },

    akku() {
      return svg(320, 170, `<rect x="70" y="8" width="180" height="42" rx="10" class="feld rot"/><rect x="70" y="120" width="180" height="42" rx="10" class="feld blau"/>`
        + t(160, 34, 'Zn + I₂ (energiereich)', 'mittel') + t(160, 146, 'ZnI₂ (energiearm)', 'mittel') + pfeil(205, 54, 205, 116) + pfeil(115, 116, 115, 54, 'rot')
        + t(262, 82, 'Entladen', 'mittel') + t(262, 97, 'freiwillig', 'klein') + t(60, 82, 'Laden', 'mittel') + t(60, 97, 'erzwungen', 'klein'), 'Akku: Entladen freiwillig, Laden erzwungen');
    },

    gitter(verschoben) {
      let h = '';
      const reihe = (y, ab, v) => { for (let i = 0; i < 6; i++) { const plus = (i + v) % 2 === 0; h += `<circle cx="${ab + i * 36}" cy="${y}" r="${plus ? 12 : 17}" class="${plus ? 'kat' : 'ani'}"/>` + t(ab + i * 36, y + 5, plus ? '+' : '−', 'mittel hell'); } };
      reihe(30, 40, 0); reihe(66, 40, 1);
      if (verschoben) { reihe(112, 76, 1); reihe(148, 76, 0); h += pfeil(12, 130, 46, 130, 'rot') + `<path d="M20 89H290" class="strich"/>`; }
      else { reihe(102, 40, 0); reihe(138, 40, 1); }
      return svg(300, 172, h, verschoben ? 'Verschobene Schichten: gleiche Ladungen stehen sich gegenüber' : 'Ionengitter: Plus und Minus wechseln sich ab');
    },

    // Valenzstrichformel aus RL.molekuele oder selbst angegeben: { a: Atome, b: Bindungen, w, h }
    mol(name, m = RL.molekuele[name]) {
      let h = '';
      m.b.forEach(([i, j, o]) => {
        const [, x1, y1] = m.a[i], [, x2, y2] = m.a[j], l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
        for (let k = 0; k < o; k++) { const d = (k - (o - 1) / 2) * 6; h += `<path d="M${x1 + ux * 13 - uy * d} ${y1 + uy * 13 + ux * d}L${x2 - ux * 13 - uy * d} ${y2 - uy * 13 + ux * d}" class="bind"/>`; }
      });
      m.a.forEach(([s, x, y, frei = [], q]) => {
        h += t(x, y + 6, s, 'atom');
        frei.forEach(g => { const a = g * Math.PI / 180, r = s.length > 1 ? 16 : 14, cx = x + r * Math.cos(a), cy = y + r * Math.sin(a), sx = -Math.sin(a) * 7, sy = Math.cos(a) * 7; h += `<path d="M${cx - sx} ${cy - sy}L${cx + sx} ${cy + sy}" class="frei"/>`; });
        if (q) h += t(x + (q[1] || 17), y + (q[2] || -14), q[0], 'mittel rot');
      });
      return svg(m.w, m.h, h, 'Valenzstrichformel ' + name);
    },

    // Ein Atom mit seinen Strichen: seiten links, oben, rechts, unten. 1 bis 3 = Bindung, 'f' = freies Paar, 0 = nichts
    lewisAtom(s, seiten) {
      const M = 33, r = s.length > 1 ? 16 : 14; let h = t(M, M + 6.5, s, 'atom');
      seiten.forEach((was, i) => {
        const [ux, uy] = [[-1, 0], [0, -1], [1, 0], [0, 1]][i], strich = (x1, y1, x2, y2, k) => { h += `<path d="M${M + x1} ${M + y1}L${M + x2} ${M + y2}" class="${k}"/>`; };
        if (was === 'f') strich(ux * r - uy * 7, uy * r - ux * 7, ux * r + uy * 7, uy * r + ux * 7, 'frei');
        else for (let k = 0; k < was; k++) { const d = (k - (was - 1) / 2) * 5.5; strich(ux * r - uy * d, uy * r - ux * d, ux * 31 - uy * d, uy * 31 - ux * d, 'bind'); }
      });
      return svg(66, 66, h, 'Atom ' + s);
    },

    // Kohlenstoffkette mit allen H-Atomen; Mehrfachbindung nach C-Atom pos
    kette(n, pos = 0, ord = 1) {
      const a = [], b = [], X = i => 50 + i * 42;
      for (let i = 0; i < n; i++) a.push(['C', X(i), 60]);
      for (let i = 0; i < n - 1; i++) b.push([i, i + 1, i + 1 === pos ? ord : 1]);
      for (let i = 0; i < n; i++) {
        const frei = 4 - b.filter(k => k[2] && k[0] < n && k[1] < n && (k[0] === i || k[1] === i)).reduce((s, k) => s + k[2], 0);
        const aussen = []; if (i === 0) aussen.push([-36, 0]); if (i === n - 1) aussen.push([36, 0]);
        const auf = [[0, -38], [0, 38]];
        const orte = (frei === 2 ? auf : frei === 1 && !aussen.length ? auf : aussen.concat(auf)).slice(0, frei);
        orte.forEach(o => { a.push(['H', X(i) + o[0], 60 + o[1]]); b.push([i, a.length - 1, 1]); });
      }
      RL.molekuele._kette = { w: X(n - 1) + 50, h: 120, a, b };
      return RL.B.mol('_kette').replace('_kette', n + ' C-Atome');
    },

    // Skelettformel: subs = [[C-Nummer, Zahl der C in der Seitenkette]]
    skelett(n, subs = [], dop = 0, nummern = false) {
      const P = i => [24 + i * 36, i % 2 ? 62 : 82]; let h = '';
      for (let i = 0; i < n - 1; i++) {
        const [x1, y1] = P(i), [x2, y2] = P(i + 1); h += `<path d="M${x1} ${y1}L${x2} ${y2}" class="bind"/>`;
        if (i + 1 === dop) h += `<path d="M${x1 + 5} ${y1 + (y2 > y1 ? -5 : -7)}L${x2 - 1} ${y2 - (y2 > y1 ? 8 : 5)}" class="bind"/>`;
      }
      const proC = {};
      subs.forEach(([c, len]) => {
        const [x, y] = P(c - 1), r = c % 2 ? 1 : -1, gleich = subs.filter(s => s[0] === c).length;
        proC[c] = (proC[c] || 0) + 1;
        const dx = gleich === 2 ? (proC[c] === 1 ? -16 : 16) : 0;
        h += `<path d="M${x} ${y}l${dx} ${r * 32}${len === 2 ? `l28 ${r * 16}` : ''}" class="bind"/>`;
      });
      if (nummern) for (let i = 0; i < n; i++) { const [x, y] = P(i); h += t(x, y + (i % 2 ? 19 : -9), i + 1, 'klein rot'); }
      return svg(48 + (n - 1) * 36, 138, h, 'Skelettformel, Hauptkette mit ' + n + ' C-Atomen');
    }
  };

  const o3 = (dop) => { // SO3: Doppelbindung an O Nr. dop
    const pos = [['O', 80, 26], ['O', 34, 108], ['O', 126, 108]], fr = [[180, 0, 270], [135, 225, 45], [45, 315, 135]], fd = [[215, 325], [100, 200], [80, 340]];
    return { w: 175, h: 140, a: [['S', 80, 78, [], ['2+', 22, 2]]].concat(pos.map((p, i) => p.concat([i === dop ? fd[i] : fr[i]], i === dop ? [] : [[i === 1 ? '−' : '−', i === 1 ? -22 : 22, i ? -10 : -8]]))), b: [0, 1, 2].map(i => [0, i + 1, i === dop ? 2 : 1]) };
  };
  RL.molekuele = {
    H2: { w: 100, h: 60, a: [['H', 25, 30], ['H', 75, 30]], b: [[0, 1, 1]] },
    Cl2: { w: 130, h: 70, a: [['Cl', 35, 35, [90, 180, 270]], ['Cl', 95, 35, [90, 0, 270]]], b: [[0, 1, 1]] },
    O2: { w: 120, h: 70, a: [['O', 35, 35, [135, 225]], ['O', 85, 35, [45, 315]]], b: [[0, 1, 2]] },
    N2: { w: 120, h: 60, a: [['N', 35, 30, [180]], ['N', 85, 30, [0]]], b: [[0, 1, 3]] },
    H2O: { w: 140, h: 90, a: [['O', 70, 32, [235, 305]], ['H', 32, 68], ['H', 108, 68]], b: [[0, 1, 1], [0, 2, 1]] },
    NH3: { w: 140, h: 100, a: [['N', 70, 32, [270]], ['H', 26, 52], ['H', 114, 52], ['H', 70, 78]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
    CH4: { w: 130, h: 130, a: [['C', 65, 65], ['H', 65, 22], ['H', 65, 108], ['H', 22, 65], ['H', 108, 65]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
    CO2: { w: 170, h: 70, a: [['O', 35, 35, [135, 225]], ['C', 85, 35], ['O', 135, 35, [45, 315]]], b: [[0, 1, 2], [1, 2, 2]] },
    HCl: { w: 120, h: 70, a: [['H', 25, 35], ['Cl', 80, 35, [90, 0, 270]]], b: [[0, 1, 1]] },
    'NH4+': { w: 130, h: 130, a: [['N', 65, 65, [], ['+', 16, -12]], ['H', 65, 22], ['H', 65, 108], ['H', 22, 65], ['H', 108, 65]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
    'OH-': { w: 120, h: 70, a: [['O', 45, 38, [90, 180, 270], ['−', -18, -14]], ['H', 95, 38]], b: [[0, 1, 1]] },
    'H3O+': { w: 140, h: 100, a: [['O', 70, 32, [270], ['+', 20, -10]], ['H', 26, 52], ['H', 114, 52], ['H', 70, 78]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
    SO3a: o3(0), SO3b: o3(1), SO3c: o3(2)
  };
})();
