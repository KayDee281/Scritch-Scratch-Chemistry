/* Pixelzeichner: kleine Grafiken aus Grundformen, ohne Kantenglättung.
   PIXEL.bild(name) liefert ein Canvas, dessen Größe über die CSS-Variable --px skaliert. */
window.PIXEL = (function () {
  'use strict';

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function Raster(b, h) {
    const f = new Array(b * h).fill(null);
    const R = {
      b, h, f,
      punkt(x, y, c) { if (x >= 0 && y >= 0 && x < b && y < h) f[y * b + x] = c; return R; },
      wo(test, c) { for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (test(x + .5, y + .5, f[y * b + x])) f[y * b + x] = c; return R; },
      // wie wo(), aber nur im Ausschnitt um die Form: viel schneller
      im(x0, y0, x1, y1, test, c) {
        const xe = Math.min(b, Math.ceil(x1)), ye = Math.min(h, Math.ceil(y1)), xa = Math.max(0, Math.floor(x0));
        for (let y = Math.max(0, Math.floor(y0)); y < ye; y++) for (let x = xa; x < xe; x++) if (test(x + .5, y + .5)) f[y * b + x] = c;
        return R;
      },
      eck(x0, y0, x1, y1, c) { return R.im(x0, y0, x1, y1, (x, y) => x > x0 && x < x1 && y > y0 && y < y1, c); },
      rund(x0, y0, x1, y1, r, c) { return R.im(x0, y0, x1, y1, (x, y) => { const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0); return x > x0 && x < x1 && y > y0 && y < y1 && dx * dx + dy * dy <= r * r; }, c); },
      oval(cx, cy, rx, ry, c) { return R.im(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c); },
      vieleck(p, c) {
        const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
        return R.im(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => { let drin = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, d] = p[i], [e, g] = p[j]; if ((d > y) !== (g > y) && x < (e - a) * (y - d) / (g - d) + a) drin = !drin; } return drin; }, c);
      },
      // Punktraster für weiche Übergänge: dichte(x, y) von 0 (nichts) bis 1 (voll)
      streuen(x0, y0, x1, y1, dichte, c) { return R.im(x0, y0, x1, y1, (x, y) => dichte(x, y) > (BAYER[(Math.floor(y) % 4) * 4 + Math.floor(x) % 4] + .5) / 16, c); },
      linie(p, dicke, c) { p.slice(1).forEach(([x, y], i) => { const [a, b2] = p[i], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b2) * 1.5)); for (let k = 0; k <= n; k++) { const X = a + (x - a) * k / n, Y = b2 + (y - b2) * k / n; if (dicke <= 1) R.punkt(Math.floor(X), Math.floor(Y), c); else R.oval(X, Y, dicke / 2, dicke / 2, c); } }); return R; },
      // Umriss um alles bisher Gezeichnete
      umriss(c) {
        const alt = f.slice(), voll = (x, y) => x >= 0 && y >= 0 && x < b && y < h && alt[y * b + x];
        for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (!alt[y * b + x] && (voll(x - 1, y) || voll(x + 1, y) || voll(x, y - 1) || voll(x, y + 1))) f[y * b + x] = c;
        return R;
      },
      schatten(dx, dy, c) { const alt = f.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (!alt[y * b + x] && x >= dx && y >= dy && alt[(y - dy) * b + x - dx]) f[y * b + x] = c; return R; }
    };
    return R;
  }

  const ZEICHNUNG = {
    telefon() {
      const rot = '#c9222c', hell = '#ea5550', dunkel = '#96161f', creme = '#f3d391', um = '#3a1216';
      const r = Raster(68, 48);
      // Gehäuse
      r.vieleck([[22, 14], [42, 14], [46, 24], [52, 39], [50, 42], [14, 42], [12, 39], [18, 24]], rot);
      r.vieleck([[12, 38], [52, 38], [52, 39.5], [50, 42], [14, 42], [12, 39.5]], dunkel);
      r.vieleck([[22, 14], [24, 14], [20, 25], [15, 37], [13, 37], [18, 24]], hell);
      // Gabel und Hörer
      r.eck(21, 9, 25, 15, dunkel).eck(39, 9, 43, 15, dunkel);
      r.wo((x, y) => y < 17 && ((x - 32) / 28) ** 2 + ((y - 19) / 17) ** 2 <= 1 && ((x - 32) / 21) ** 2 + ((y - 19) / 9.5) ** 2 > 1, rot);
      r.oval(9, 18, 8, 7, rot).oval(55, 18, 8, 7, rot);
      r.wo((x, y, c) => c === rot && y > 21 && (x < 17 || x > 47) && y < 26, dunkel);
      r.wo((x, y, c) => c && y < 6 && y > 3 && x > 20 && x < 44, hell).oval(7, 15, 3, 2, hell).oval(53, 15, 3, 2, hell);
      // Wählscheibe
      r.oval(32, 27, 10.5, 10.5, creme).oval(32, 27, 9.3, 9.3, dunkel);
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; r.oval(Math.round(32 + 6.6 * Math.cos(a)), Math.round(27 + 6.6 * Math.sin(a)), 1.3, 1.3, creme); }
      r.vieleck([[32, 23], [35.5, 25], [35.5, 29], [32, 31], [28.5, 29], [28.5, 25]], creme).oval(32, 27, 1.5, 1.5, dunkel);
      return r.umriss(um).schatten(-2 + 5, 3, 'rgba(30,16,10,.35)');
    },

    waschbecken() {
      const w = '#e9ecee', g = '#c3cace', d = '#98a2a9', dd = '#6f7a83', um = '#2b2f38';
      const r = Raster(44, 104);
      // Abfluss und Wandrohr
      r.eck(7, 60, 13, 99, d).eck(7, 60, 9, 99, g).eck(4, 72, 16, 75, g).eck(3, 97, 17, 101, dd);
      r.eck(22, 58, 29, 72, d).eck(22, 58, 24, 72, g).eck(20, 64, 31, 67, g).rund(22, 68, 44, 76, 3, d).eck(25, 69, 44, 71, g);
      // Beckenkörper
      r.vieleck([[2, 48], [40, 48], [36, 62], [33, 64], [6, 64], [3, 60]], g).vieleck([[2, 58], [37, 58], [33, 64], [6, 64]], d);
      r.vieleck([[0, 16], [37, 16], [41, 20], [42, 50], [0, 50]], w);
      r.eck(0, 47, 42, 53, g).eck(0, 47, 42, 48, w);
      r.rund(8, 21, 37, 45, 4, dd).rund(9, 22, 36, 44, 4, g).rund(11, 25, 34, 43, 4, '#d5dade');
      r.oval(23, 38, 4, 2.4, dd).oval(23, 38, 2.4, 1.2, um);
      // Hahn
      r.eck(3, 8, 7, 26, g).eck(6, 8, 7, 26, d);
      r.wo((x, y) => y < 9 && Math.hypot(x - 10.5, y - 9) <= 7.5 && Math.hypot(x - 10.5, y - 9) > 3.6, g).eck(14, 8, 18, 13, g).eck(17, 8, 18, 13, d).eck(13, 12, 19, 14, dd);
      r.eck(2, 24, 8, 29, d).eck(7, 26, 12, 28, dd).oval(12, 27, 2, 2, g);
      r.eck(15, 29, 16, 31, '#8fd0e8').eck(15, 35, 16, 37, '#8fd0e8');
      return r.umriss(um);
    },

    eimer0() { return eimer(0); },
    eimer1() { return eimer(1); },
    eimer2() { return eimer(2); },

    taler() { return Raster(14, 14).oval(7, 7, 6, 6, '#e0a02c').oval(6.6, 6.4, 5, 5, '#f7cf57').vieleck([[7, 3], [10, 5], [10, 9], [7, 11], [4, 9], [4, 5]], '#c07d1a').vieleck([[7, 5], [8.6, 6], [8.6, 8], [7, 9], [5.4, 8], [5.4, 6]], '#f7cf57').umriss('#4a2a10'); },
    los0() { return losBild('#e8c33f', '#7a3f10', r => r.oval(9, 10, 3.2, 3.2, '#7a3f10')); },
    apfelbaum() { return losBild('#8fd3f7', '#1c4a1e', r => r.eck(2, 15, 16, 18, '#6cb83a').eck(8, 11, 11, 17, '#7a4526').oval(9, 8.5, 6, 5, '#2f8a2c').oval(6.5, 8, 1.4, 1.4, '#e3222b').oval(11.5, 9.5, 1.4, 1.4, '#e3222b').oval(10, 5.5, 1.2, 1.2, '#e3222b')); },
    teller() { return Raster(20, 20).oval(10, 10, 9, 9, '#f5f0e4').wo((x, y) => { const d = Math.hypot(x - 10, y - 10); return d > 6.6 && d < 8; }, '#3f66c4').oval(8, 9, 2.6, 2.4, '#f0c4aa').oval(12, 11.5, 2.4, 2, '#e9c48e').umriss('#2a2850'); },
    schwamm() { return Raster(20, 20).vieleck([[7, 2], [17, 5], [13, 18], [3, 15]], '#f7e23c').vieleck([[3, 13], [13.6, 16], [13, 18], [3, 15]], '#c9a91c').oval(9, 7, 1.1, 1.1, '#cfae1e').oval(13, 9, 1.3, 1.1, '#cfae1e').oval(8, 12, 1.2, 1, '#cfae1e').oval(12, 13, .9, .9, '#cfae1e').umriss('#2b2108'); },
    glueckskatze() { return losBild('#fbd0d8', '#8c3a50', r => r.vieleck([[5, 9], [5, 4], [9, 7]], '#fffaf0').vieleck([[13, 9], [13, 4], [9, 7]], '#fffaf0').oval(9, 10, 5, 4.2, '#fffaf0').eck(6, 9, 8, 10, '#6b2438').eck(10, 9, 12, 10, '#6b2438').eck(6, 14, 12, 15.5, '#c22d3c').eck(8, 15, 10, 17, '#ffd23f')); },
    triple7() { return losBild('#c9222c', '#5b3606', r => { [3, 7, 11].forEach(x => r.eck(x, 6, x + 3, 8, '#ffd95c').vieleck([[x + 1.6, 8], [x + 3, 8], [x + 2, 14], [x + .4, 14]], '#ffd95c')); r.eck(2, 3, 16, 4, '#f2c14a').eck(2, 16, 16, 17, '#f2c14a'); }); },
    doppelglueck() { return losBild('#3f8a3a', '#0f3a1c', r => r.eck(3, 4, 15, 8, '#b9dced').oval(6, 13, 3, 3, '#e0b04a').oval(12, 13, 3, 3, '#e0b04a').oval(6, 13, 1.4, 1.4, '#fff6c2').oval(12, 13, 1.4, 1.4, '#fff6c2')); },
    // Lernheft auf dem Tisch: blauer Einband, Ringe, Etikett mit Kolben
    heft() {
      const r = Raster(36, 42);
      r.vieleck([[5, 6], [31, 2], [34, 36], [8, 40]], '#1f5a8a').vieleck([[8, 5.5], [31, 2], [34, 36], [11, 39.5]], '#3a86c4').vieleck([[8, 5.5], [31, 2], [31.3, 4], [8.2, 7.5]], '#6fb2e4').vieleck([[10, 37], [33.8, 33.4], [34, 36], [11, 39.5]], '#f2ead2');
      r.vieleck([[13, 11], [27, 9], [28.6, 25], [14.6, 27]], '#fbf4df').vieleck([[19, 12], [22.4, 11.6], [22.8, 15], [26, 22.6], [16.6, 24], [19.4, 15.4]], '#5d6773').vieleck([[18.2, 19], [23.6, 18.4], [25, 22], [17.6, 23]], '#46c46a');
      for (let y = 9; y < 38; y += 5) r.eck(4, y, 9, y + 2, '#d7dde4').punkt(4, y + 1, '#8a94a0');
      return r.umriss('#12263a').schatten(3, 3, 'rgba(30,16,10,.35)');
    },
    pse() { const r = Raster(20, 20).rund(1, 2, 19, 18, 1, '#f4ecd6'); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) if (y > 1 || x === 0 || x === 5 || (y === 1 && x !== 1)) r.eck(2 + x * 2.7, 4 + y * 2.6, 4 + x * 2.7, 6 + y * 2.6, ['#e2574c', '#f0a23a', '#5fb85a', '#3a9fc0', '#6a7fd8', '#a86ac8'][x]); return r.umriss('#2b1a10'); },
    baukasten() { return Raster(20, 20).wo((x, y) => { const d = Math.hypot((x - 10) / 9, (y - 10) / 9); return d <= 1 && d > .87; }, '#8fb4d8').wo((x, y) => { const d = Math.hypot((x - 10) / 6, (y - 10) / 6); return d <= 1 && d > .82; }, '#8fb4d8').oval(8.6, 9, 2, 2, '#e2483e').oval(11.4, 9.4, 2, 2, '#b9c2cc').oval(9.8, 11.6, 2, 2, '#e2483e').oval(3, 5, 1.6, 1.6, '#4aa8ff').oval(16, 13, 1.6, 1.6, '#4aa8ff').oval(11, 1.8, 1.6, 1.6, '#4aa8ff'); },
    radio() { return Raster(20, 20).linie([[13, 6], [17, 1]], 1, '#c3ccd6').rund(1, 6, 19, 18, 2, '#a85c32').rund(2, 7, 18, 9, 1, '#d08a55').oval(6.5, 13, 3.6, 3.6, '#3a2016').oval(6.5, 13, 2.4, 2.4, '#8a94a0').oval(6.5, 13, 1, 1, '#3a2016').eck(12, 10, 17, 13, '#ffe08a').eck(14, 10, 15, 13, '#d9302a').oval(13.4, 15.6, 1, 1, '#f4ecd6').oval(16.4, 15.6, 1, 1, '#f4ecd6').umriss('#241008'); },
    bot() { return Raster(20, 20).eck(9.5, 1, 10.5, 4, '#c3ccd6').oval(10, 1.6, 1.3, 1.3, '#ff5a4a').rund(4, 4, 16, 12, 2, '#9fb3c4').rund(5, 5, 15, 7, 1, '#cfdbe6').oval(7.6, 8.4, 1.6, 1.6, '#12303f').oval(12.4, 8.4, 1.6, 1.6, '#12303f').punkt(7, 7, '#7fe0ff').punkt(12, 7, '#7fe0ff').rund(6, 13, 14, 18, 1, '#7489a0').linie([[14, 14], [17, 12]], 1.6, '#7489a0').linie([[6, 14], [3, 16]], 1.6, '#7489a0').oval(17, 11, 2, 2, '#f7cf57').umriss('#1d2a36'); },
    brenner() { return Raster(20, 20).vieleck([[10, 0], [14, 7], [12.5, 11], [7.5, 11], [6, 7]], '#ff8a2a').vieleck([[10, 4], [12, 8], [11, 11], [9, 11], [8, 8]], '#ffe27a').eck(8, 11, 12, 17, '#9fb0c0').eck(8, 11, 9, 17, '#d5dee6').eck(12, 14, 16, 15.5, '#c78a3a').eck(5, 17, 15, 19, '#5d6773').umriss('#1d2a36'); },
    serie() { return Raster(20, 20).rund(1, 4, 19, 17, 1.5, '#3b3b56').rund(2, 5, 18, 7, 1, '#5b5b7c').eck(3, 8, 7.5, 15, '#f4ecd6').eck(8, 8, 12.5, 15, '#f4ecd6').eck(13, 8, 17.5, 15, '#ffd84a').eck(5, 9.5, 6, 13.5, '#2b1a10').eck(10, 9.5, 11, 13.5, '#2b1a10').eck(15, 9.5, 16, 13.5, '#2b1a10').umriss('#14141f'); },
    detektor() { return Raster(20, 20).linie([[15, 2], [17, 5]], 2, '#8a94a0').linie([[16, 4], [8, 14]], 2, '#6d7883').eck(11, 6, 15, 10, '#c9222c').punkt(12, 7, '#ffe27a').oval(6, 16, 5, 2.6, '#9fb3c4').oval(6, 16, 3, 1.2, '#3a4a58').umriss('#1d2a36'); },
    minidisco() { return losBild('#4a8bd0', '#24506f', r => r.eck(8.5, 2, 9.5, 6, '#ffffff').oval(9, 10.5, 5, 5, '#e6f1f9').wo((x, y) => Math.hypot(x - 9, y - 10.5) < 5 && (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0, '#a3c4e0').eck(6, 7, 8, 9, '#ffffff').punkt(3, 4, '#ece83f').punkt(14, 5, '#ff8fc4').punkt(3, 15, '#9df29a')); },
    adventskalender() { return losBild('#e21a24', '#7d0910', r => { r.eck(1, 1, 17, 6, '#7fd8ea').wo((x, y) => x > 1 && x < 17 && y > 5 && y < 7 + (Math.floor(x / 2) % 2), '#ffffff'); [[3, 9], [7, 9], [11, 9], [3, 13], [7, 13], [11, 13]].forEach(([x, y], i) => r.eck(x, y, x + 3, y + 3, i === 4 ? '#ffd84a' : '#8d0a12')); }); },
    schildkroete() { return losBild('#28c0e0', '#0f6a80', r => r.oval(9, 5, 2, 2.4, '#5a8a34').vieleck([[4, 8], [2, 12], [4, 12], [6, 9]], '#5a8a34').vieleck([[14, 8], [16, 12], [14, 12], [12, 9]], '#5a8a34').oval(9, 11, 5, 5.4, '#1c3d12').oval(9, 11, 4, 4.4, '#5c8a2c').vieleck([[7, 9], [11, 9], [12, 11], [11, 13], [7, 13], [6, 11]], '#eef5f4')); },
    strandgut() { return losBild('#e2b56f', '#26308f', r => r.eck(1, 1, 17, 7, '#5c82da').eck(1, 7, 17, 8, '#ffffff').vieleck([[9, 8.5], [10.3, 11.4], [13.6, 11.6], [11, 13.6], [12, 17], [9, 15], [6, 17], [7, 13.6], [4.4, 11.6], [7.7, 11.4]], '#d9562a')); },
    schnellekohle() { return losBild('#e86a1c', '#3a1a1c', r => r.eck(1, 1, 17, 5, '#eaae1c').eck(3, 7, 11, 16, '#b4643f').vieleck([[5, 13], [6, 9.5], [8.4, 9], [10, 12], [9, 14.5], [6, 14.5]], '#17111a').punkt(7, 10, '#b9b2cc').eck(12, 9, 16, 14, '#854726').eck(13, 10, 15, 13, '#ffe27a')); },
    abzummond() { return losBild('#8d8965', '#2f2e1c', r => r.eck(2, 3, 16, 14, '#dfe2b4').eck(3, 4, 15, 12, '#357a74').linie([[4, 10], [7, 8], [9, 9], [13, 5]], 1, '#8fe0c0').eck(6, 14, 12, 16, '#a9ad7e')); },
    secondhand() { return losBild('#a5cc98', '#2f5a2a', r => r.eck(1, 2, 17, 3.5, '#3d3f45').vieleck([[6, 6], [12, 6], [16, 9], [14, 12], [12, 10.6], [12, 16], [6, 16], [6, 10.6], [4, 12], [2, 9]], '#e0588f').linie([[9, 3], [9, 6]], 1, '#1b1c2a')); },
    wuerfelglueck() { return losBild('#4f8a45', '#1f3d1a', r => r.vieleck([[9, 2], [16, 6.5], [9, 11], [2, 6.5]], '#fbf6da').vieleck([[2, 6.5], [9, 11], [9, 17], [2, 12.5]], '#e8dcb0').vieleck([[16, 6.5], [9, 11], [9, 17], [16, 12.5]], '#cdbf8c').oval(9, 6.5, 1.4, 1, '#1f2320').punkt(5, 11, '#1f2320').punkt(12, 12, '#1f2320')); },
    beerenernte() { return losBild('#4ea6e6', '#0b3a14', r => r.oval(9, 11, 7.5, 6, '#14641f').oval(6, 9, 2.2, 2.2, '#cf2b4c').oval(12, 10, 2.2, 2.2, '#3f5fc4').oval(8.6, 14, 2.2, 2.2, '#7b3fa8')); },
    kurzschluss() { return losBild('#15152b', '#05050d', r => r.eck(2, 3, 11, 8, '#4d9a22').vieleck([[17, 2], [11, 4], [13, 6], [12, 9], [17, 8]], '#e8691c').linie([[5, 9], [5, 17]], 1, '#ef4a55').linie([[12, 9], [12, 17]], 1, '#4f74ff').rund(3, 11, 7, 15, 1, '#ffe14a').rund(10, 11, 14, 15, 1, '#ffe14a')); },
    kristallklar() { return losBild('#12b7ee', '#0a5f8a', r => r.vieleck([[9, 2], [11, 7], [16, 9], [11, 11], [9, 16], [7, 11], [2, 9], [7, 7]], '#ffffff').oval(9, 9, 2.4, 2.4, '#8fe4fd')); },
    sammelkarten() { return losBild('#4a2a9c', '#24104f', r => r.vieleck([[3, 5], [9, 3], [11, 14], [5, 16]], '#17100c').vieleck([[4, 6], [8.2, 4.6], [9.8, 13], [5.8, 14.6]], '#9a4f22').eck(8, 4, 15.5, 15.5, '#17100c').eck(9, 5, 14.5, 14.5, '#e88a2a').eck(10, 6, 13.5, 10, '#fbfdff')); },
    chemieprofi() { return losBild('#17727a', '#14213c', r => r.eck(7.6, 2, 10.4, 7, '#d9f6ea').vieleck([[7.6, 6], [10.4, 6], [15, 15], [3, 15]], '#d9f6ea').vieleck([[6.4, 9.6], [11.8, 9.6], [14, 14.4], [4, 14.4]], '#7ad83a').oval(8, 12, 1, 1, '#d9ffb0').eck(6.6, 1.6, 11.4, 2.8, '#d9f6ea')); },
    goldriegel() { return losBild('#ffd21a', '#8a5a06', r => r.vieleck([[1, 5], [5, 7], [5, 12], [1, 14]], '#dfa508').vieleck([[17, 5], [13, 7], [13, 12], [17, 14]], '#dfa508').eck(4, 5, 14, 14, '#a87408').eck(5, 6, 8.5, 9, '#f1ca4c').eck(9.5, 6, 13, 9, '#f1ca4c').eck(5, 10, 8.5, 13, '#f1ca4c').eck(9.5, 10, 13, 13, '#f1ca4c')); },
    tresorknacker() { return losBild('#5d6167', '#1d1f22', r => r.oval(9, 9, 7, 7, '#2f3237').oval(9, 9, 6, 6, '#a4a9b0').linie([[9, 3], [9, 15]], 1, '#4d5157').linie([[3, 9], [15, 9]], 1, '#4d5157').oval(9, 9, 2.6, 2.6, '#ffd84a')); },
    suesses() { return losBild('#7a2360', '#3a1230', r => r.oval(9, 10.5, 7, 6, '#f28a1c').oval(9, 10.5, 3, 6, '#ffa53a').eck(8, 2.6, 10, 5, '#3f7a1f').vieleck([[4, 10], [7.4, 10], [5.7, 7.4]], '#3a1230').vieleck([[10.6, 10], [14, 10], [12.3, 7.4]], '#3a1230').vieleck([[4, 12], [14, 12], [11, 14.6], [7, 14.6]], '#3a1230')); },
    bandit() { return losBild('#12122a', '#05050f', r => r.rund(1.6, 3, 14, 16.6, 2, '#c0152c').eck(3, 6, 12.6, 12, '#fffaf0').eck(6, 6, 6.8, 12, '#101018').eck(9, 6, 9.8, 12, '#101018').punkt(4, 8, '#f08c1a').punkt(7, 9, '#f08c1a').punkt(11, 8, '#f08c1a').linie([[16, 12], [16, 6]], 1, '#c3c3da').oval(16, 5, 1.5, 1.5, '#ff4a5a')); },
    los1() { return losBild('#4fb0c6', '#10394a', r => r.oval(9, 10, 5, 5, '#10394a').oval(9, 10, 4, 4, '#4fb0c6').oval(9, 10, 1.6, 1.6, '#10394a')); },
    los2() { return losBild('#e2743d', '#5b1d10', r => r.vieleck([[10, 4], [5, 11], [8.4, 11], [7, 16], [13, 9], [9.6, 9], [11, 4]], '#5b1d10')); },
    los3() { return losBild('#7cc46a', '#1d4a23', r => r.vieleck([[9, 4.5], [14, 7.5], [14, 12.5], [9, 15.5], [4, 12.5], [4, 7.5]], '#1d4a23').vieleck([[9, 7], [12, 8.6], [12, 11.4], [9, 13], [6, 11.4], [6, 8.6]], '#7cc46a')); },
    schloss() { return Raster(14, 16).wo((x, y) => y < 8 && Math.hypot(x - 7, y - 6) <= 5 && Math.hypot(x - 7, y - 6) > 3, '#6e6e78').eck(2, 6, 4, 9, '#6e6e78').eck(10, 6, 12, 9, '#6e6e78').rund(1, 8, 13, 15, 1, '#6e6e78').eck(6, 10, 8, 13, '#1a1a22'); },
    muenze() { const r = Raster(20, 20); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; r.oval(10 + 7.4 * Math.cos(a), 10 + 7.4 * Math.sin(a), 1.9, 1.9, '#f0bd3c'); } return r.oval(10, 10, 7.5, 7.5, '#d99a28').oval(10, 10, 5.4, 5.4, '#3b2a1a').oval(10, 10, 4, 4, '#f0bd3c').umriss('#1c120a'); },
    kraft() { return Raster(20, 20).vieleck([[12, 1], [3, 11.5], [9, 11.5], [6.5, 19], [17, 8], [11, 8], [14.5, 1]], '#ffd84d').vieleck([[12, 1], [3, 11.5], [5, 11.5], [13, 2.4]], '#fff1a8').umriss('#1c120a'); },
    glueck() { return Raster(20, 20).vieleck([[9.4, 10], [11, 10], [13.5, 19], [11.5, 19]], '#2f7a3a').oval(6.4, 6, 3.7, 3.7, '#4fb35a').oval(13.6, 6, 3.7, 3.7, '#4fb35a').oval(6.4, 12, 3.7, 3.4, '#43a04e').oval(13.6, 12, 3.7, 3.4, '#43a04e').oval(10, 9, 1.4, 1.4, '#c8efb4').umriss('#0f2414'); }
  };
  // Treteimer nach Vorlage. auf: 0 zu, 1 halb offen, 2 offen. Der Eimer selbst steht immer an derselben Stelle.
  function eimer(auf) {
    const um = '#141c2b', r = Raster(64, 118), cx = 27, oben = 50, unten = 108;
    const blech = x => x < 6 ? '#5f8194' : x < 9 ? '#86a5b3' : x < 14 ? '#a4bcc7' : x < 16 ? '#7b98a6' : x < 32 ? '#87a1ae' : x < 38 ? '#6d8a9b' : x < 47 ? '#566f82' : '#668394';
    const imOval = (x, y, X, Y, a, b) => ((x - X) / a) ** 2 + ((y - Y) / b) ** 2 <= 1;
    const mantel = (rx, ry, y0, y1, farbe) => { for (let y = 0; y < r.h; y++) for (let x = 0; x < r.b; x++) { const X = x + .5, Y = y + .5; if (Math.abs(X - cx) <= rx && Y >= y0 && (Y <= y1 || imOval(X, Y, cx, y1, rx, ry))) r.punkt(x, y, farbe(X, Y)); } };
    const kante = (rx, ry, Y0, c) => r.wo((x, y, f) => f && y > Y0 && Math.abs(((x - cx) / rx) ** 2 + ((y - Y0) / ry) ** 2 - 1) < .16, c);
    // Fuß, Rumpf, Kragen
    mantel(24, 7, oben, unten + 2, () => '#3a4557'); mantel(24, 7, oben, unten, blech);
    kante(24, 7, oben + 13, '#4c6679');
    mantel(25, 8, oben, oben + 8, x => blech(x + 1)); kante(25, 8, oben + 8, um);
    // Öffnung mit Müllbeutel
    r.oval(cx, oben, 25, 8.6, '#9db7c3').oval(cx, oben, 23.4, 7.4, '#57748a').oval(cx, oben + .8, 22, 6.6, '#1b1c26');
    if (auf) {
      r.wo((x, y, c) => c === '#1b1c26' && y < oben && Math.floor(x + (y - oben) * .4) % 5 === 0, '#383a48');
      const drin = (x, y) => imOval(x, y, cx, oben + .8, 21.4, 6.2);
      const zettel = (p, c) => r.wo((x, y, f) => { if (!drin(x, y)) return false; let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [q, w] = p[i], [e, g] = p[j]; if ((w > y) !== (g > y) && x < (e - q) * (y - w) / (g - w) + q) d = !d; } return d; }, c);
      zettel([[16, 58], [17, 53], [21, 52], [24, 58]], '#a8b4bb'); zettel([[19, 58], [22, 53], [26, 58]], '#c23c2c'); zettel([[22, 54], [25, 51], [27, 54]], '#4f8a4a');
      zettel([[25, 58], [28, 50], [33, 53], [35, 58]], '#e6dcc0'); zettel([[29, 58], [30, 54], [34, 54], [33, 58]], '#b9ab88'); zettel([[34, 58], [36, 52], [41, 51], [42, 58]], '#efe7cf');
    }
    // Pedal, bei offenem Deckel heruntergedrückt
    const p = auf ? 2 : 0;
    r.eck(6, 97, 17, 111, '#232b3b').vieleck([[1, 103 + p], [6, 99 + p], [16, 102 + p], [11, 107 + p]], '#93adba').vieleck([[1, 103 + p], [11, 107 + p], [11, 109 + p], [1, 105 + p]], '#5c7689');
    // Deckel: flach, halb oder ganz aufgeklappt
    if (!auf) {
      mantel(26, 9, 42, 50, x => blech(x + 1)); r.oval(cx, 42, 26, 9, '#a9c1cc').oval(cx, 42.4, 24, 7.6, '#7f9cab');
      r.wo((x, y) => imOval(x, y, cx, 42.4, 20, 5.6) && !imOval(x, y, cx + 3, 43.6, 20, 5.6), '#c3d6de'); kante(26, 9, 50, um);
    } else {
      r.eck(44, 38, 51, 47, '#232b3b').eck(46, 40, 49, 45, '#46526a');
      const [X, Y, A, Q, W, dx, dy] = auf === 1 ? [32, 28, 25, 9, .42, 1.5, -3.5] : [42, 20, 23, 13.5, .92, 3.6, -2.6];
      const co = Math.cos(W), si = Math.sin(W), schief = (x, y, g, h, ox, oy) => { const u = x - X - ox, v = y - Y - oy; return ((u * co + v * si) / (A * g)) ** 2 + ((v * co - u * si) / (Q * h)) ** 2 <= 1; };
      for (let i = 0; i <= 6; i++) r.wo((x, y) => schief(x, y, 1, 1, dx * i / 6, dy * i / 6), i > 4 ? '#a9c1cc' : '#7694a4');
      r.wo((x, y) => schief(x, y, 1, 1, 0, 0), '#b4cad4').wo((x, y) => schief(x, y, .93, .91, 0, 0), '#3d5266').wo((x, y) => schief(x, y, .89, .86, 0, 0), '#5a7488').wo((x, y) => schief(x, y, .74, .72, 1.2, 1.2), '#6f8c9c');
    }
    return r.umriss(um);
  }

  function losBild(papier, tinte, motiv) {
    const r = Raster(18, 20).rund(1, 1, 17, 19, 1, papier);
    motiv(r);
    for (let y = 3; y < 19; y += 4) r.punkt(1, y, null).punkt(16, y, null);
    return r.umriss(tinte);
  }

  return {
    Raster,
    bild(name) {
      const r = ZEICHNUNG[name](), c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = r.b; c.height = r.h; c.className = 'pixel ' + name;
      c.style.setProperty('--b', r.b); c.style.setProperty('--h', r.h);
      c.setAttribute('aria-hidden', 'true');
      r.f.forEach((f, i) => { if (f) { x.fillStyle = f; x.fillRect(i % r.b, Math.floor(i / r.b), 1, 1); } });
      return c;
    }
  };
})();
