/* Regeln: reine Spiellogik ohne Seite und Zeichnung. Getestet in tests/logik.test.js */
window.REGELN = (function () {
  'use strict';
  const GANZ = .78; // ab diesem Anteil gilt ein Feld als freigerubbelt (ohne Verbesserung)
  // Verbesserungen: Preis je Stufe. Münzgröße macht die Münze breiter, Rubbelkraft lässt Felder früher aufspringen,
  // Glück macht Nieten seltener.
  const VERBESSERN = { muenze: [50, 150, 450, 1350, 4000], kraft: [50, 150, 450, 1350, 4000], glueck: [100, 300, 900, 2700, 8000] };
  const nieten = glueck => .2 - glueck * .03; // Anteil der Nieten: 20 % ohne Glück, 5 % auf der höchsten Stufe
  const muenzRadius = stufe => 5 + stufe * .8;
  const TELLER = 3; // Lohn für einen sauberen Teller

  /* Lernstufen je Thema, 1 bis 5. Für jede Stufe braucht man so viele Treffer (richtig freigerubbelte Felder, zusammengezählt)
     und muss dann eine Bonusaufgabe lösen. Beim ersten Versuch gibt es die volle Prämie, danach die halbe. */
  const LERNSTUFEN = [4, 9, 15, 22], HOECHSTE = LERNSTUFEN.length + 1;
  // Ein neues Los gibt es erst, wenn das vorige diese Stufe hat. So überspringt niemand ein Thema.
  const FREI_AB = 2;
  const bonusBereit = l => l.stufe < HOECHSTE && l.punkte >= LERNSTUFEN[l.stufe - 1];
  const fehltBisBonus = l => l.stufe < HOECHSTE ? Math.max(0, LERNSTUFEN[l.stufe - 1] - l.punkte) : 0;
  const praemie = (s, versuche) => s.richtig * (versuche ? 2 : 4);

  // Geräte: einmal kaufen. serie: je fehlerfreiem Los in Folge ein Fünftel eines Feldes extra, höchstens fünfmal. detektor: lädt mit fehlerfreien Losen.
  const GERAETE = { pse: 30, baukasten: 60, radio: 80, bot: 200, brenner: 120, serie: 400, detektor: 900 };
  const DETEKTOR = 3, AUFTRAG = 10; // Lose je Ladung, Lohn für einen gelösten Auftrag
  const serienBonus = (serie, s) => s.richtig / 5 * Math.min(5, serie);

  // Super Jackpot: selten sind alle Felder eines Loses richtig. wert: Vielfaches eines richtigen Feldes
  const JACKPOT = { anteil: .03, wert: 10 };

  /* Preisleiter: Wert eines richtigen Feldes je Thema, vom ersten bis zum letzten Los.
     Alles andere hängt fest daran, damit jedes Los gleich fair ist:
     Fehler −60 %, fehlerfrei +200 %, Super Jackpot +1000 %, Los kaufen 120 %, freischalten 3-mal der Wert des vorigen Loses.
     So abgestimmt, dass das ganze Spiel mit 22 Losen etwa 30 Minuten dauert (Test „Spieldauer“). */
  const WERTE = [5, 15, 25, 35, 45, 60, 75, 95, 120, 150, 190, 240, 300, 380, 480, 600, 750, 950, 1200, 1500, 1900, 2400];
  const stufe = i => {
    const w = WERTE[Math.min(i, WERTE.length - 1)];
    return { richtig: w, falsch: -w * 3 / 5, perfekt: w * 2, jackpot: w * JACKPOT.wert, preis: w * 6 / 5, frei: i ? WERTE[Math.min(i, WERTE.length) - 1] * 3 : 0 };
  };

  /* Wie viele Felder richtig sind, wenn es keine Niete ist, mit Gewicht. Nur 1 Treffer = Niete (Anteil: nieten()): Sie bringt weniger, als das Los kostet,
     auch wenn man alles weiß. Dafür gibt es Glückslose mit fast nur Treffern und selten den Super Jackpot.
     So gewichtet, dass blindes Aufrubbeln auch mit viel Glück Verlust macht (Test „Glück“). */
  const TREFFER = {
    5: [[2, 55], [3, 20], [4, 5]],
    6: [[2, 38], [3, 26], [4, 12], [5, 4]],
    7: [[2, 24], [3, 32], [4, 16], [5, 6], [6, 2]]
  };
  function anzahlRichtig(felder, glueck = 0) {
    const r = Math.random();
    if (r < nieten(glueck)) return 1;
    if (r < nieten(glueck) + JACKPOT.anteil) return felder;
    const t = TREFFER[felder]; let z = Math.random() * t.reduce((a, x) => a + x[1], 0);
    for (const [n, g] of t) if ((z -= g) < 0) return n;
    return t[0][0];
  }

  /* Zieht n Dinge, die möglichst lange nicht dran waren: erst alle ungesehenen,
     danach zufällig aus der länger nicht gezeigten Hälfte (die neuesten, Anzahl schutz, bleiben immer draußen). reihe: gezeigte Namen, ältester zuerst. */
  function ziehen(dinge, n, reihe, schutz = 0) {
    const neu = dinge.filter(d => !reihe.includes(d.f));
    const wahl = RL.probe(neu, Math.min(n, neu.length));
    if (wahl.length < n) {
      const alt = dinge.filter(d => reihe.includes(d.f)).sort((a, b) => reihe.indexOf(a.f) - reihe.indexOf(b.f));
      const fehlt = n - wahl.length;
      wahl.push(...RL.probe(alt.slice(0, Math.max(fehlt, Math.min(Math.floor(dinge.length / 2), alt.length - schutz))), fehlt));
    }
    return wahl;
  }

  // Mindestens ein richtiges Feld, in zufälliger Reihenfolge. Geschützt sind die Dinge der letzten zwei Lose.
  // fehler: was zuletzt falsch war. Davon kommt ein Feld wieder dran, sobald zwei andere Lose dazwischen lagen.
  function zusammenstellen(dinge, reihe, felder, glueck, fehler = []) {
    const gut = dinge.filter(d => d.gut), n = Math.min(anzahlRichtig(felder, glueck), gut.length);
    const letzte = reihe.slice(-2 * felder), name = fehler.find(f => !letzte.includes(f)), alt = dinge.find(d => d.f === name);
    const holen = (vorrat, anzahl, schutz) => {
      const w = alt && anzahl && vorrat.includes(alt) ? [alt] : [];
      return w.concat(ziehen(vorrat.filter(d => d !== w[0]), anzahl - w.length, reihe, schutz));
    };
    return RL.mischen(holen(gut, n, 2 * felder).concat(holen(dinge.filter(d => !d.gut), felder - n, 2 * (felder - 1))));
  }

  /* Inhalt für ein neues Los. Ein Los hat eine feste Aufgabe oder mehrere varianten, die sich abwechseln.
     Das Gedächtnis (STAND) sorgt dafür, dass sich Varianten und Felder möglichst spät wiederholen. */
  function neuesLos(id, art, stand) {
    let v = art, merk = id;
    if (art.varianten) {
      const reihe = stand.gesehen(id + '#'), mitFehler = art.varianten.findIndex((_, i) => stand.fehler(id + '#' + i).length && !reihe.slice(-2).includes(String(i)));
      const [w] = mitFehler >= 0 ? [{ f: String(mitFehler) }] : ziehen(art.varianten.map((_, i) => ({ f: String(i) })), 1, reihe);
      stand.merken(id + '#', [w.f]); v = art.varianten[w.f]; merk = id + '#' + w.f;
    }
    const dinge = zusammenstellen(v.dinge, stand.gesehen(merk), art.plaetze.length, stand.stand.glueck, stand.fehler(merk));
    stand.merken(merk, dinge.map(d => d.f));
    return { v, dinge, merk };
  }

  const istFrei = (weg, voll, kraft = 0) => weg / voll >= GANZ - kraft * .04;
  const punkte = (ding, s) => ding.gut ? s.richtig : s.falsch;

  // felder: [{ ding, offen }]
  function abrechnen(felder, s) {
    const gut = felder.filter(f => f.ding.gut), verpasst = gut.filter(f => !f.offen);
    const perfekt = !verpasst.length && !felder.some(f => !f.ding.gut && f.offen);
    const art = gut.length === felder.length ? 'jackpot' : gut.length === 1 ? 'niete' : gut.length >= felder.length - 1 ? 'glueck' : 'normal';
    return { verpasst, perfekt, art, extra: !perfekt || art === 'niete' ? 0 : art === 'jackpot' ? s.jackpot : s.perfekt };
  }

  /* Guthaben fällt nie unter 0. Was nicht bezahlt werden kann, wird mit den nächsten Treffern verrechnet,
     solange noch Lose auf dem Tisch liegen. Sonst wären Fehler mit leerer Kasse umsonst. */
  function verrechnen(taler, schuld, n) {
    const summe = taler - schuld + n;
    return summe >= 0 ? { taler: summe, schuld: 0 } : { taler: 0, schuld: -summe };
  }

  /* Form der Rubbelfelder. Abstand eines Punkts zum Rand von Feld i: innen negativ, außen positiv.
     radius: Zahl = rund (form 'eck': eckig mit abgeschnittenen Ecken), [halbe Breite, halbe Höhe] = Rechteck.
     formen: je Feld ein Vieleck ohne einspringende Ecken; ringsum bleiben 1,5 Punkte als Steg frei. */
  const kanten = new Map();
  function kantenVon(art) {
    if (!kanten.has(art)) kanten.set(art, art.formen.map(p => {
      const flaeche = p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0), z = Math.sign(flaeche);
      return p.map(([x, y], i) => { const [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - y) || 1, nx = z * (v - y) / l, ny = -z * (u - x) / l; return [nx, ny, nx * x + ny * y]; });
    }));
    return kanten.get(art);
  }
  function abstand(art, i, x, y) {
    if (art.formen) return Math.max(...kantenVon(art)[i].map(([nx, ny, c]) => nx * x + ny * y - c)) + 1.5;
    const [fx, fy] = art.plaetze[i], dx = Math.abs(x - fx), dy = Math.abs(y - fy), R = art.radius;
    if (Array.isArray(R)) return Math.max(dx - R[0], dy - R[1]);
    return (art.form === 'eck' ? Math.max(dx, dy, (dx + dy) * .58) : Math.hypot(dx, dy)) - R;
  }
  // Rechteck um das Feld: [links, oben, rechts, unten]
  function kasten(art, i) {
    if (art.formen) { const xs = art.formen[i].map(p => p[0]), ys = art.formen[i].map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
    const [x, y] = art.plaetze[i], [b, h] = Array.isArray(art.radius) ? art.radius : [art.radius, art.radius];
    return [x - b, y - h, x + b, y + h];
  }

  /* Was hat man auf einem Los entschieden? Ein richtiges Feld zählt immer (gefunden oder übersehen),
     ein falsches nur, wenn es freigerubbelt wurde: Stehenlassen kann auch Zufall sein. */
  function auswerten(felder) {
    const treffer = felder.filter(f => f.ding.gut && f.offen), falsch = felder.filter(f => f.ding.gut !== !!f.offen);
    return { punkte: treffer.length, verlauf: '1'.repeat(treffer.length) + '0'.repeat(falsch.length), falsch: falsch.map(f => f.ding.f), richtig: felder.filter(f => f.ding.gut === !!f.offen).map(f => f.ding.f) };
  }
  // Sicherheit in Prozent aus den letzten Entscheidungen, null solange es zu wenige sind
  const sicherheit = verlauf => verlauf.length < 5 ? null : Math.round([...verlauf].filter(z => z === '1').length / verlauf.length * 100);

  return { FREI_AB, LERNSTUFEN, HOECHSTE, bonusBereit, fehltBisBonus, praemie, GERAETE, DETEKTOR, AUFTRAG, serienBonus, auswerten, sicherheit, JACKPOT, abstand, kasten, TELLER, VERBESSERN, muenzRadius, nieten, WERTE, TREFFER, stufe, anzahlRichtig, verrechnen, ziehen, zusammenstellen, neuesLos, istFrei, punkte, abrechnen };
})();
