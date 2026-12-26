/* Pixelzeichner: kleine Grafiken aus Grundformen, ohne Kantenglättung.
   PIXEL.bild(name) liefert ein Canvas, dessen Größe über die CSS-Variable --px skaliert. */
window.PIXEL = (function () {
  'use strict';

  function Raster(b, h) {
    const f = new Array(b * h).fill(null);
    const R = {
      b, h, f,
      punkt(x, y, c) { if (x >= 0 && y >= 0 && x < b && y < h) f[y * b + x] = c; return R; },
      wo(test, c) { for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) if (test(x + .5, y + .5, f[y * b + x])) f[y * b + x] = c; return R; },
      eck(x0, y0, x1, y1, c) { return R.wo((x, y) => x > x0 && x < x1 && y > y0 && y < y1, c); },
      rund(x0, y0, x1, y1, r, c) { return R.wo((x, y) => { const dx = Math.max(x0 + r - x, x - x1 + r, 0), dy = Math.max(y0 + r - y, y - y1 + r, 0); return x > x0 && x < x1 && y > y0 && y < y1 && dx * dx + dy * dy <= r * r; }, c); },
      oval(cx, cy, rx, ry, c) { return R.wo((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c); },
      vieleck(p, c) {
        return R.wo((x, y) => { let drin = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, d] = p[i], [e, g] = p[j]; if ((d > y) !== (g > y) && x < (e - a) * (y - d) / (g - d) + a) drin = !drin; } return drin; }, c);
      },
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

    eimer() {
      const m = '#5f8193', h = '#7fa1b1', hh = '#a3c0cb', d = '#48667a', um = '#16202b';
      const r = Raster(52, 84);
      r.vieleck([[3, 24], [49, 24], [47, 84], [5, 84]], m).vieleck([[36, 26], [43, 26], [42, 84], [36, 84]], h).vieleck([[3, 24], [9, 24], [10, 84], [5, 84]], d);
      r.wo((x, y) => ((x - 26) / 24) ** 2 + ((y - 24) / 12) ** 2 <= 1 && y > 24, um);
      r.eck(2, 14, 50, 23, m).wo((x, y) => ((x - 26) / 24) ** 2 + ((y - 22) / 12) ** 2 <= 1 && y > 21, m);
      r.wo((x, y, c) => c === m && y > 14 && y < 35 && x > 37 && x < 43 && ((x - 26) / 24) ** 2 + ((y - 22) / 12) ** 2 <= 1, h);
      r.oval(26, 14, 24, 12, um).oval(26, 13, 24, 12, h).oval(26, 13.5, 21, 9.5, '#7697a7');
      r.wo((x, y) => ((x - 26) / 18) ** 2 + ((y - 13.5) / 7.5) ** 2 <= 1 && ((x - 28) / 18) ** 2 + ((y - 15) / 7.5) ** 2 > 1 && x < 26, hh);
      r.eck(47, 14, 50, 18, um);
      return r.umriss(um);
    },

    taler() { return Raster(14, 14).oval(7, 7, 6, 6, '#e0a02c').oval(6.6, 6.4, 5, 5, '#f7cf57').vieleck([[7, 3], [10, 5], [10, 9], [7, 11], [4, 9], [4, 5]], '#c07d1a').vieleck([[7, 5], [8.6, 6], [8.6, 8], [7, 9], [5.4, 8], [5.4, 6]], '#f7cf57').umriss('#4a2a10'); },
    los0() { return losBild('#e8c33f', '#7a3f10', r => r.oval(9, 10, 3.2, 3.2, '#7a3f10')); },
    apfelbaum() { return losBild('#8fd3f7', '#1c4a1e', r => r.eck(2, 15, 16, 18, '#6cb83a').eck(8, 11, 11, 17, '#7a4526').oval(9, 8.5, 6, 5, '#2f8a2c').oval(6.5, 8, 1.4, 1.4, '#e3222b').oval(11.5, 9.5, 1.4, 1.4, '#e3222b').oval(10, 5.5, 1.2, 1.2, '#e3222b')); },
    teller() { return Raster(20, 20).oval(10, 10, 9, 9, '#f5f0e4').wo((x, y) => { const d = Math.hypot(x - 10, y - 10); return d > 6.6 && d < 8; }, '#3f66c4').oval(8, 9, 2.6, 2.4, '#f0c4aa').oval(12, 11.5, 2.4, 2, '#e9c48e').umriss('#2a2850'); },
    schwamm() { return Raster(20, 20).vieleck([[7, 2], [17, 5], [13, 18], [3, 15]], '#f7e23c').vieleck([[3, 13], [13.6, 16], [13, 18], [3, 15]], '#c9a91c').oval(9, 7, 1.1, 1.1, '#cfae1e').oval(13, 9, 1.3, 1.1, '#cfae1e').oval(8, 12, 1.2, 1, '#cfae1e').oval(12, 13, .9, .9, '#cfae1e').umriss('#2b2108'); },
    los1() { return losBild('#4fb0c6', '#10394a', r => r.oval(9, 10, 5, 5, '#10394a').oval(9, 10, 4, 4, '#4fb0c6').oval(9, 10, 1.6, 1.6, '#10394a')); },
    los2() { return losBild('#e2743d', '#5b1d10', r => r.vieleck([[10, 4], [5, 11], [8.4, 11], [7, 16], [13, 9], [9.6, 9], [11, 4]], '#5b1d10')); },
    los3() { return losBild('#7cc46a', '#1d4a23', r => r.vieleck([[9, 4.5], [14, 7.5], [14, 12.5], [9, 15.5], [4, 12.5], [4, 7.5]], '#1d4a23').vieleck([[9, 7], [12, 8.6], [12, 11.4], [9, 13], [6, 11.4], [6, 8.6]], '#7cc46a')); },
    schloss() { return Raster(14, 16).wo((x, y) => y < 8 && Math.hypot(x - 7, y - 6) <= 5 && Math.hypot(x - 7, y - 6) > 3, '#6e6e78').eck(2, 6, 4, 9, '#6e6e78').eck(10, 6, 12, 9, '#6e6e78').rund(1, 8, 13, 15, 1, '#6e6e78').eck(6, 10, 8, 13, '#1a1a22'); },
    muenze() { const r = Raster(20, 20); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; r.oval(10 + 7.4 * Math.cos(a), 10 + 7.4 * Math.sin(a), 1.9, 1.9, '#f0bd3c'); } return r.oval(10, 10, 7.5, 7.5, '#d99a28').oval(10, 10, 5.4, 5.4, '#3b2a1a').oval(10, 10, 4, 4, '#f0bd3c').umriss('#1c120a'); },
    kraft() { return Raster(20, 20).vieleck([[12, 1], [3, 11.5], [9, 11.5], [6.5, 19], [17, 8], [11, 8], [14.5, 1]], '#ffd84d').vieleck([[12, 1], [3, 11.5], [5, 11.5], [13, 2.4]], '#fff1a8').umriss('#1c120a'); },
    glueck() { return Raster(20, 20).vieleck([[9.4, 10], [11, 10], [13.5, 19], [11.5, 19]], '#2f7a3a').oval(6.4, 6, 3.7, 3.7, '#4fb35a').oval(13.6, 6, 3.7, 3.7, '#4fb35a').oval(6.4, 12, 3.7, 3.4, '#43a04e').oval(13.6, 12, 3.7, 3.4, '#43a04e').oval(10, 9, 1.4, 1.4, '#c8efb4').umriss('#0f2414'); }
  };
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
