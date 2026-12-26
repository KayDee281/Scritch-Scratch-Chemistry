/* Erzeugt den Fragenkatalog zum Prüfen als Word-Datei aus den Spieldaten.
   Aufruf: node werkzeuge/katalog.js <Zieldatei.docx>   (nur Entwicklung, braucht die Pakete docx und playwright) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const D = require('docx'), { chromium } = require('playwright');
const WURZEL = path.join(__dirname, '..'), ziel = process.argv[2];

const win = {}, ctx = vm.createContext({ window: win, Math });
Object.defineProperty(ctx, 'RL', { get: () => win.RL });
Object.defineProperty(ctx, 'LOSE', { get: () => win.LOSE });
['js/kern.js', 'js/bilder.js', ...fs.readdirSync(WURZEL + '/inhalt').sort().map(f => 'inhalt/' + f), ...fs.readdirSync(WURZEL + '/lose').sort().map(f => 'lose/' + f)]
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(WURZEL, f), 'utf8'), ctx, f));
const RL = win.RL;

// ---------- Text ----------
const laeufe = (text, stil = {}) => {
  const aus = []; let b = false, hoch = false, tief = false, umbruch = 0;
  RL.fmt(text).split(/(<[^>]+>)/).forEach(t => {
    if (t === '<b>') b = true; else if (t === '</b>') b = false;
    else if (t === '<sup>') hoch = true; else if (t === '</sup>') hoch = false;
    else if (t === '<sub>') tief = true; else if (t === '</sub>') tief = false;
    else if (t === '<br>') umbruch++;
    else if (t && t[0] !== '<') { aus.push(new D.TextRun({ ...stil, text: t.replace(/&lt;/g, '<').replace(/&gt;/g, '>'), bold: b || stil.bold, superScript: hoch, subScript: tief, break: umbruch || undefined })); umbruch = 0; }
  });
  return aus;
};
const abs = (vor, text, mehr = {}) => new D.Paragraph({ spacing: { after: 50 }, ...mehr, children: [...(vor ? [new D.TextRun({ text: vor + ' ', bold: true, color: mehr.farbe })] : []), ...laeufe(text)] });
const punkt = (text, vor, farbe) => abs(vor, text, { numbering: { reference: 'p', level: 0 }, spacing: { after: 20 }, farbe });

// ---------- Aufgaben: alle Varianten einsammeln ----------
const ART = { wahl: 'Auswahl', sortieren: 'Sortieren', luecke: 'Lückentext', zahlen: 'Zahlen eingeben', ausgleichen: 'Gleichung ausgleichen', salz: 'Salz bauen', kaestchen: 'Kästchen füllen' };
const fuellen = a => { let i = 0; return a.text.replace(/___/g, () => '**[' + a.antworten[i++] + ']**'); };
const loesung = a => ({
  wahl: () => a.richtig, luecke: () => fuellen(a), zahlen: () => a.felder.map(f => f[0] + ': **' + f[1] + '**').join(', '),
  ausgleichen: () => '{' + RL.gText(a) + '}', salz: () => a.erkl, kaestchen: () => '{' + RL.konfig(a.e) + '}'
})[a.typ]();
RL.gText = a => { const k = (f, i) => (a.loesung[i] > 1 ? a.loesung[i] + ' ' : '') + f; return a.links.map(k).join(' + ') + ' -> ' + a.rechts.map((f, i) => k(f, i + a.links.length)).join(' + '); };

const bilder = new Map(); // HTML -> {png, b, h}
const merkeBild = h => { if (h && h !== 'PSE') bilder.set(h, null); return h; };

function sammeln(gen) {
  const m = new Map(), dinge = new Map(), paare = new Map(), falsch = new Map(); let erste;
  for (let i = 0; i < 600; i++) {
    const a = gen(); erste = erste || a;
    if (a.typ === 'sortieren') { a.dinge.forEach(d => dinge.set(d[0], d[1])); continue; }
    if (a.typ === 'luecke' && /→ ___(\n|$)/.test(a.text) && a.text.includes('\n')) { a.text.split('\n').forEach((z, k) => paare.set(z.replace('___', '').trim(), a.antworten[k])); continue; }
    if (a.typ === 'wahl') a.falsch.forEach(f => falsch.set(f[0], f[1]));
    const s = a.q + '|' + loesung(a) + (a.typ === 'wahl' && a.bild ? '' : a.bild || '');
    if (!m.has(s)) m.set(s, a);
  }
  return { a: erste, varianten: [...m.values()], dinge, paare, falsch };
}

const bildAbs = h => {
  if (h === 'PSE') return [abs('', '(Im Spiel steht hier das Periodensystem.)')];
  const p = h && bilder.get(h); if (!p) return [];
  const f = Math.min(1, 460 / p.b) * .85;
  return [new D.Paragraph({ spacing: { before: 40, after: 60 }, keepNext: true, children: [new D.ImageRun({ type: 'png', data: p.png, transformation: { width: p.b * f, height: p.h * f } })] })];
};

function aufgabe(nr, s) {
  const a = s.a, v = s.varianten, viele = v.length > 1, aus = [];
  aus.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_3, children: [new D.TextRun('Frage ' + nr), new D.TextRun({ text: '   ' + ART[a.typ] + '   ☐ stimmt', bold: false, color: '666666', size: 19 })] }));
  aus.push(abs('', a.q, { keepNext: true }), ...bildAbs(a.bild));
  if (a.typ === 'sortieren') a.faecher.forEach((f, i) => aus.push(punkt([...s.dinge].filter(d => d[1] === i).map(d => d[0]).join(' · '), f + ':', '1D6B3A')));
  else if (s.paare.size) aus.push(abs('Zuordnungen (je 3 zufällig):', [...s.paare].map(p => p[0] + ' ' + p[1]).join(' · ')));
  else {
    aus.push(punkt(loesung(a), viele ? 'Richtig (Beispiel oben):' : 'Richtig:', '1D6B3A'));
    if (a.typ === 'wahl') a.falsch.forEach(f => aus.push(punkt(f[0] + (f[1] ? '  (Hinweis: ' + f[1] + ')' : ''), 'Falsch:', 'B3261E')));
    if (a.typ === 'luecke') aus.push(punkt(a.extra.join(' · '), 'Falsche Kärtchen:', 'B3261E'));
  }
  aus.push(abs('Tipp:', a.tipp), abs('Erklärung:', a.erkl));
  if (viele) {
    const gleich = v.every(x => x.q === a.q);
    // Gemeinsamen Anfang und Schluss der Fragen weglassen: nur der wechselnde Teil bleibt
    const w = v.map(x => x.q.split(' ')), kurz = Math.min(...w.map(x => x.length));
    let vorn = 0, hint = 0;
    while (vorn < kurz - 1 && w.every(x => x[vorn] === w[0][vorn])) vorn++;
    while (hint < kurz - vorn - 1 && w.every(x => x[x.length - 1 - hint] === w[0][w[0].length - 1 - hint])) hint++;
    const teile = () => w.map(x => x.slice(vorn, x.length - hint).join(' ').replace(/[?.:](\*\*)?$/, '$1'));
    const zahl = (x, r) => (x.match(r) || []).length;
    const ganz = x => zahl(x, /\*\*/g) % 2 === 0 && zahl(x, /\{/g) === zahl(x, /\}/g) && zahl(x, /\(/g) === zahl(x, /\)/g);
    while (vorn > 0 && !teile().every(ganz) && !(vorn--, teile().every(ganz)) && hint > 0) hint--;
    const teil = teile(), alleGleich = v.every(x => loesung(x) === loesung(a));
    const liste = v.length > 40 ? v.flatMap(x => x.felder.map(f => f[0] + ' = ' + f[1]))
      : a.typ === 'salz' || a.typ === 'luecke' ? v.map(x => (gleich || a.typ === 'salz' ? '' : teil[v.indexOf(x)] + ' → ') + (a.typ === 'salz' ? x.erkl : loesung(x)))
      : gleich && ['wahl', 'zahlen'].includes(a.typ) ? v.map(x => x.erkl.replace(/ Die Elektronen spielen.*/, ''))
      : !gleich && a.typ !== 'luecke' && a.typ !== 'salz' && teil.every(x => x.length < 60 && ganz(x)) ? teil.map((x, i) => x + (alleGleich ? '' : ' → ' + loesung(v[i]))) : null;
    if (liste) { const ohne = [...new Set(liste)]; aus.push(abs('Alle ' + ohne.length + ' Varianten' + (alleGleich ? ', die Antwort ist immer dieselbe' : '') + ':', ohne.join('  ·  '))); return aus; }
    aus.push(abs('Alle ' + v.length + ' Varianten, eine davon kommt zufällig:', '', { keepNext: true }));
    v.forEach(x => aus.push(punkt((gleich ? '' : x.q + ' → ') + loesung(x) + (gleich || x.typ === 'luecke' ? '. ' + (x.typ === 'salz' ? '' : x.erkl) : ''))));
  }
  return aus;
}

// Zeichnung unter einem Rubbelfeld (Strichformeln)
const feldBild = d => ((d.schild || '') + (d.symbol || '')).match(/<svg.*<\/svg>/s)?.[0];
const felderListe = dinge => {
  if (!feldBild(dinge[0])) return dinge.map(d => punkt(d.text));
  const ohne = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, rahmen = { top: ohne, bottom: ohne, left: ohne, right: ohne, insideHorizontal: { style: D.BorderStyle.SINGLE, size: 2, color: 'DDDDDD' }, insideVertical: ohne };
  const zelle = (breite, kinder) => new D.TableCell({ width: { size: breite, type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 40, bottom: 40 }, children: [new D.Paragraph({ spacing: { after: 0 }, children: kinder })] });
  return [new D.Table({ width: { size: 9400, type: D.WidthType.DXA }, columnWidths: [1300, 8100], borders: rahmen, rows: dinge.map(d => { const p = bilder.get(feldBild(d)), f = 50 / p.h; return new D.TableRow({ cantSplit: true, children: [zelle(1300, [new D.ImageRun({ type: 'png', data: p.png, transformation: { width: p.b * f, height: 50 } })]), zelle(8100, laeufe(d.text))] }); }) })];
};

// ---------- Lose: alles, was unter den Rubbelfeldern stehen kann ----------
function losInhalte() {
  const lose = RL.themen.filter(t => win.LOSE[t.id]), aus = [
    new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new D.Bookmark({ id: 'lose', children: [new D.TextRun('Die Lose im Spiel')] })] }),
    abs('', 'Diese Felder sind schon im Spiel. Bei jedem Los werden 5 bis 7 davon gezogen. Dahinter steht die Begründung, die im Spiel erscheint.')];
  lose.forEach((t, i) => {
    const l = win.LOSE[t.id], varianten = l.varianten || [l];
    aus.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, children: [new D.TextRun('Los ' + (i + 1) + ': ' + l.titel + ' (' + t.titel + ')')] }));
    varianten.forEach((v, k) => {
      const nr = 'L' + (i + 1) + '.' + (k + 1), atom = v.vorgabe && v.vorgabe.match(/<i>(\d+)<\/i><i>(\d+)<\/i><\/span>(\w+)<small>(.*)<\/small>/);
      aus.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_3, children: [new D.TextRun(nr + ' ' + v.aufgabe + (atom ? ' Vorgabe: ' + atom[3] + '-' + atom[1] + ' (' + atom[4] + ')' : '')), new D.TextRun({ text: '   ☐ stimmt', bold: false, color: '666666', size: 19 })] }), abs('Tipp:', v.tipp));
      // Dieselben Felder wie in einer früheren Aufgabe des Loses, nur anders gefragt: nicht alles noch einmal aufzählen
      const gleich = varianten.slice(0, k).findIndex(x => x.dinge.length === v.dinge.length && x.dinge.every(d => v.dinge.some(e => e.f === d.f)));
      if (gleich >= 0) { aus.push(abs('Richtige Felder:', [...new Set(v.dinge.filter(d => d.gut).map(d => feldBild(d) ? d.text.split(/[:?]\*\*/)[0].replace('**', '') : (d.text.match(/^\*\*(.+?)[:?]\*\*/) || [, d.f])[1]))].join('  ·  '), { farbe: '1D6B3A' }), abs('Falsche Felder:', 'alle anderen aus L' + (i + 1) + '.' + (gleich + 1) + ', mit denselben Begründungen.', { farbe: 'B3261E' })); return; }
      [[true, 'Richtige Felder:', '1D6B3A'], [false, 'Falsche Felder:', 'B3261E']].forEach(([gut, kopf, farbe]) => aus.push(abs(kopf, '', { keepNext: true, farbe }), ...felderListe(v.dinge.filter(d => d.gut === gut))));
    });
  });
  return aus;
}

(async () => {
  const themen = RL.themen.map(t => ({ t, auf: t.aufgaben.map(sammeln) }));
  themen.forEach(({ t, auf }) => { t.karten.forEach(k => merkeBild(k.bild)); auf.forEach(s => merkeBild(s.a.bild)); });
  Object.values(win.LOSE).forEach(l => (l.varianten || [l]).forEach(v => v.dinge.forEach(d => merkeBild(feldBild(d)))));
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 900, height: 700 } });
  const css = fs.readFileSync(WURZEL + '/css/bilder.css', 'utf8');
  for (const h of bilder.keys()) {
    await p.setContent('<style>body{margin:0;background:#fff}#x{display:inline-block}#x svg{display:block}' + css + '</style><div id="x">' + h.replace(/viewBox="0 0 ([\d.]+) ([\d.]+)"/g, '$& width="$1" height="$2"') + '</div>');
    const e = p.locator('#x'), g = await e.boundingBox();
    bilder.set(h, { png: await e.screenshot(), b: g.width, h: g.height });
  }
  await b.close();

  const kinder = [
    new D.Paragraph({ heading: D.HeadingLevel.TITLE, children: [new D.TextRun('Scritch Scratch Chemistry: Fragenkatalog')] }),
    abs('', 'Alle Lernkarten und Fragen, die für das Spiel vorgesehen sind: ' + themen.length + ' Themen, ' + themen.reduce((n, x) => n + x.auf.length, 0) + ' Fragen. Von den Grundlagen bis zu den Kohlenwasserstoffen, ohne Alkohole.'),
    abs('So kannst du prüfen:', 'Schreib mir einfach die Nummer, zum Beispiel „Frage 5.3: Antwort muss … heißen“, „Karte 7.2 streichen“ oder „L12.1: Feld … ist falsch“. In der Word-Fassung kannst du auch direkt im Text ändern, am besten farbig.'),
    abs('Varianten:', 'Viele Fragen wechseln bei jedem Spielen, zum Beispiel das Element. Dann stehen alle Möglichkeiten mit Lösung dabei.', { spacing: { after: 200 } }),
    ...themen.flatMap(({ t }, i) => [
      ...(i === 0 || themen[i - 1].t.k !== t.k ? [abs('', '**Kapitel ' + t.k + ': ' + RL.kapitel.find(x => x.nr === t.k).titel + '**', { spacing: { before: 120, after: 30 } })] : []),
      new D.Paragraph({ indent: { left: 300 }, spacing: { after: 20 }, children: [new D.InternalHyperlink({ anchor: 'thema' + (i + 1), children: [new D.TextRun({ text: 'Thema ' + (i + 1) + ': ' + t.titel, color: '1F5A6B', underline: {} })] })] })
    ])
  ];
  kinder.push(abs('', '**Zum Schluss**', { spacing: { before: 120, after: 30 } }), new D.Paragraph({ indent: { left: 300 }, children: [new D.InternalHyperlink({ anchor: 'lose', children: [new D.TextRun({ text: 'Die Lose im Spiel', color: '1F5A6B', underline: {} })] })] }));
  let kap = -1;
  themen.forEach(({ t, auf }, i) => {
    const n = i + 1;
    if (t.k !== kap) { kap = t.k; const k = RL.kapitel.find(x => x.nr === kap); kinder.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new D.TextRun('Kapitel ' + kap + ': ' + k.titel)] })); }
    kinder.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_2, children: [new D.Bookmark({ id: 'thema' + n, children: [new D.TextRun('Thema ' + n + ': ' + t.titel)] })] }), abs('Ziel:', t.ziel));
    t.karten.forEach((k, j) => kinder.push(
      new D.Paragraph({ heading: D.HeadingLevel.HEADING_3, children: [new D.TextRun('Karte ' + n + '.' + (j + 1) + ': ' + k.h), new D.TextRun({ text: '   ☐ stimmt', bold: false, color: '666666', size: 19 })] }),
      abs('', k.t), ...bildAbs(k.bild), abs('Denkfrage:', k.frage), abs('Zum Freirubbeln:', k.a)));
    kinder.push(new D.Paragraph({ heading: D.HeadingLevel.HEADING_3, children: [new D.TextRun('Merksätze zu Thema ' + n)] }), ...t.merke.map(m => punkt(m)));
    auf.forEach((s, j) => kinder.push(...aufgabe(n + '.' + (j + 1), s)));
  });
  kinder.push(...losInhalte());
  const kopf = (size, before, after, color) => ({ run: { font: 'Arial', size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true } });
  const doc = new D.Document({
    title: 'Scritch Scratch Chemistry: Fragenkatalog', features: { updateFields: false },
    styles: { default: { document: { run: { font: 'Arial', size: 22 } }, title: kopf(44, 0, 160, '1F5A6B'), heading1: kopf(36, 0, 160, '1F5A6B'), heading2: kopf(29, 360, 100, '1F5A6B'), heading3: kopf(23, 220, 60, '222222') } },
    numbering: { config: [{ reference: 'p', levels: [{ level: 0, format: D.LevelFormat.BULLET, text: '•', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 240 } } } }] }] },
    sections: [{ properties: { page: { margin: { top: 1100, bottom: 1100, left: 1200, right: 1200 } } }, footers: { default: new D.Footer({ children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.TextRun({ children: ['Seite ', D.PageNumber.CURRENT] })] })] }) }, children: kinder }]
  });
  fs.writeFileSync(ziel, await D.Packer.toBuffer(doc));
  console.log('Fragen', themen.reduce((n, x) => n + x.auf.length, 0), 'Karten', RL.themen.reduce((n, t) => n + t.karten.length, 0), 'Bilder', bilder.size);
})();
