/* Läuft im Browser: löst eine gezeichnete Aufgabe über ihre echten Knöpfe, auf Wunsch absichtlich falsch. Für browser.js und durchspielen.js. */
window.loesen = function (a, wurzel, richtig) {
  const alle = (s, w = wurzel) => [...w.querySelectorAll(s)], text = s => { const e = document.createElement('div'); e.innerHTML = RL.fmt(s); return e.textContent; };
  const pruefen = () => alle('.knopf').find(k => k.textContent === 'Prüfen').click();
  const setzen = werte => alle('.zaehler input').forEach((f, i) => { f.focus(); f.value = werte[i]; f.dispatchEvent(new Event('input', { bubbles: true })); f.blur(); });
  const T = {
    wahl() { alle('.antwort').find(k => (k.textContent === text(a.richtig)) === richtig).click(); },
    sortieren() {
      if (richtig) { pruefen(); if (!/Ordne erst/.test(wurzel.textContent)) throw Error('unfertig muss gemeldet werden'); }
      alle('.typ-sortieren .zeile').forEach((z, i) => { const j = a.dinge[i][1]; alle('.fach-knopf', z)[richtig || i ? j : (j + 1) % a.faecher.length].click(); }); pruefen();
    },
    luecke() {
      const w = richtig ? a.antworten : [a.extra[0], ...a.antworten.slice(1)];
      w.forEach(x => alle('.karte').find(k => !k.hidden && k.textContent === text(x)).click()); pruefen();
    },
    zahlen() { setzen(a.felder.map(f => f[1] + (richtig ? 0 : 1))); pruefen(); },
    ausgleichen() { if (richtig) { setzen(a.loesung.map(n => 2 * n)); pruefen(); if (!/kleineren Zahlen/.test(wurzel.textContent)) throw Error('doppelte Zahlen müssen gemeldet werden'); } setzen(a.loesung.map((n, i) => n + (richtig || i ? 0 : 1))); pruefen(); },
    salz() { const g = RL.ggt(a.kq, a.aq); setzen([a.aq / g + (richtig ? 0 : 1), a.kq / g]); pruefen(); },
    kaestchen() {
      const k = alle('.kasten'); let i = 0;
      RL.besetzung(a.e).forEach(([, n, x]) => { for (let j = 0; j < n; j++) for (let m = 0; m < Math.floor(x / n) + (j < x % n ? 1 : 0); m++) k[i + j].click(); i += n; });
      if (!richtig) k[0].click(); pruefen();
    }
  };
  T[a.typ]();
  const m = wurzel.querySelector('.meldung.ergebnis').textContent;
  if (/Richtig!/.test(m) !== richtig) throw Error(a.typ + ' falsch gewertet: ' + text(a.q) + ' → ' + m);
};
