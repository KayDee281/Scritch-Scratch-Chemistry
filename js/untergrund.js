/* Untergrund: Wand und Holztisch, grob gerastert auf ein Canvas gezeichnet.
   Der Tisch richtet sich nach dem Element #tisch (Lage und Größe stehen in css/style.css). */
(function () {
  'use strict';

  const leinwand = document.getElementById('untergrund');
  const tisch = document.getElementById('tisch');
  const ctx = leinwand.getContext('2d');

  const FARBE = {
    wand: [[27, 26, 40], [30, 29, 45], [24, 23, 36]],
    holz: [139, 95, 62],
    holzHell: [147, 102, 67],
    holzDunkel: [131, 88, 57],
    maser: [120, 79, 50],
    fuge: [110, 71, 45],
    rille: [84, 53, 33],
    kanteHell: [164, 116, 77],
    rahmen: [133, 90, 58],
    front: [98, 62, 38],
    frontDunkel: [78, 48, 30],
    bein: [104, 67, 42],
    beinDunkel: [80, 50, 31],
    umriss: [44, 28, 22]
  };

  // Wiederholbares Rauschen: Die Maserung sieht bei jedem Start gleich aus
  const zufall = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const glatt = t => t * t * (3 - 2 * t);
  const rauschen = (x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), u = glatt(x - x0), v = glatt(y - y0);
    const oben = zufall(x0, y0) * (1 - u) + zufall(x0 + 1, y0) * u;
    const unten = zufall(x0, y0 + 1) * (1 - u) + zufall(x0 + 1, y0 + 1) * u;
    return oben * (1 - v) + unten * v;
  };

  // Astlöcher: Lage in Anteilen der Tischfläche, dazu Breite, Höhe (Rasterpunkte) und Stärke
  const AESTE = [[.17, .13, 34, 9, 3], [.70, .37, 40, 10, 3], [.86, .62, 32, 9, 3], [.32, .86, 38, 9, 3]];
  const BRETTER = 4;

  function zeichnen() {
    const w = innerWidth, h = innerHeight;
    const px = Math.max(2, Math.round(Math.min(w, h) / 250)); // Kantenlänge eines Rasterpunkts
    document.documentElement.style.setProperty('--px', px + 'px'); // auch für die Gegenstände
    const B = Math.ceil(w / px), H = Math.ceil(h / px);
    leinwand.width = B;
    leinwand.height = H;
    leinwand.style.width = B * px + 'px';
    leinwand.style.height = H * px + 'px';

    const r = tisch.getBoundingClientRect();
    const L = Math.round(r.left / px), O = Math.round(r.top / px), R = Math.round(r.right / px), U = Math.round(r.bottom / px);
    const RAND = 6, FRONT = 7;
    const aL = L - RAND, aR = R + RAND, aO = O - RAND, aU = U + RAND; // Außenkanten der Platte
    const bild = ctx.createImageData(B, H), d = bild.data;
    const punkt = (x, y, f) => {
      if (x < 0 || y < 0 || x >= B || y >= H) return;
      const i = (y * B + x) * 4;
      d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2]; d[i + 3] = 255;
    };
    const flaeche = (x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) punkt(x, y, f); };

    // Wand mit leichten Flecken
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      const n = rauschen(x / 26, y / 18) * .7 + rauschen(x / 7, y / 5) * .3;
      punkt(x, y, FARBE.wand[n > .62 ? 1 : n < .36 ? 2 : 0]);
    }

    // Beine, mit Schatten der Platte am oberen Ende
    const beinB = Math.max(9, Math.round((aR - aL) * .05)), ein = Math.round((aR - aL) * .045);
    [aL + ein, aR - ein - beinB].forEach(x => {
      flaeche(x - 1, aU, x + beinB + 1, H, FARBE.umriss);
      flaeche(x, aU, x + beinB, H, FARBE.bein);
      flaeche(x + beinB - 3, aU, x + beinB, H, FARBE.beinDunkel);
      flaeche(x, aU, x + beinB, aU + FRONT + 4, FARBE.beinDunkel);
    });

    // Umriss und Vorderkante
    flaeche(aL - 1, aO + 1, aR + 1, aU + FRONT - 1, FARBE.umriss);
    flaeche(aL + 1, aO - 1, aR - 1, aU + FRONT + 1, FARBE.umriss);
    flaeche(aL, aU, aR, aU + FRONT, FARBE.front);
    flaeche(aL, aU + FRONT - 2, aR, aU + FRONT, FARBE.frontDunkel);

    // Platte mit Maserung: Höhenlinien eines verzogenen Feldes
    const brettH = (U - O) / BRETTER;
    const feld = (x, y, brett) => {
      let f = y / 9 + rauschen((x + brett * 71) / 64, y / 20 + brett * 9) * 2.6;
      AESTE.forEach(a => {
        const dx = (x - L - a[0] * (R - L)) / a[2], dy = (y - O - a[1] * (U - O)) / a[3];
        f += a[4] * Math.exp(-(dx * dx + dy * dy));
      });
      return Math.floor(f);
    };
    for (let y = aO; y < aU; y++) for (let x = aL; x < aR; x++) {
      const ecke = (x === aL || x === aR - 1) && (y === aO);
      if (ecke) continue;
      const innen = x >= L && x < R && y >= O && y < U;
      const brett = Math.floor((y - O) / brettH);
      let f;
      if (innen) {
        const vx = brett * 71; // jedes Brett bekommt eine eigene Maserung
        const hier = feld(x, y, brett);
        const linie = hier !== feld(x, y + 1, brett) || hier !== feld(x + 1, y, brett);
        const ton = rauschen((x + vx) / 70, y / 9 + 30);
        f = ton > .66 ? FARBE.holzHell : ton < .34 ? FARBE.holzDunkel : FARBE.holz;
        if (linie && rauschen((x + vx) / 34 + 50, y / 9) > .4) f = FARBE.maser;
        if (brett > 0 && y - O - brett * brettH < 1) f = FARBE.fuge;
      } else {
        // Rahmen mit Gehrung in den Ecken
        const a = Math.min(x - aL, aR - 1 - x), b = Math.min(y - aO, aU - 1 - y);
        f = a === b ? FARBE.rille : rauschen(x / (a < b ? 3 : 24), y / (a < b ? 24 : 3)) > .68 ? FARBE.maser : FARBE.rahmen;
        if (y === aO || x === aL) f = FARBE.kanteHell;
      }
      // Rille um die Tischfläche, Lichtkante unten und rechts
      if ((x === L || x === R - 1) && y >= O && y < U || (y === O || y === U - 1) && x >= L && x < R) f = FARBE.rille;
      punkt(x, y, f);
    }
    ctx.putImageData(bild, 0, 0);
  }

  let geplant = 0;
  addEventListener('resize', () => { cancelAnimationFrame(geplant); geplant = requestAnimationFrame(zeichnen); });
  zeichnen();
})();
