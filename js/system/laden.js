// SYSTEM (ab 0.60.0, Wunsch Lukas: „Start ruckelig – Bilder erscheinen nacheinander, Neuigkeiten rutschen rein“):
// Ladebildschirm. Liegt über allem, bis die Welt steht und die sichtbaren Bilder geladen sind; dann blendet er weich aus.
// Was beim Start aufgeht (Offline-Ertrag, Neuigkeiten, Login-Serie …), ist dann schon fertig aufgebaut.
// Klassisches Skript in einfachstem JavaScript (ES5) wie altgeraet.js: steht sofort, noch bevor die Module geladen sind.
// Texte: js/inhalte/texte/laden.js (IDLECHURCH_LADEN). Aussehen: design/laden.css. Ende: js/start.js → idlechurchLadeEnde().
// Sicherheitsnetz: Nach LADEN_HOECHSTENS_MS (25 s) verschwindet er in jedem Fall (z. B. Fehler beim Start → Hinweis bleibt sichtbar).
(function () {
  var LADEN_HOECHSTENS_MS = 25000; // 3G-Test: erster Besuch ohne Speicher braucht bis ~15 s
  var TIPP_WECHSEL_MS = 3500;
  var AUSBLENDEN_MS = 350;
  var huelle = document.getElementById('laden');
  if (!huelle) return;
  var T = window.IDLECHURCH_LADEN || { titel: '', laedt: '', tippTitel: '', tipps: [] };
  // ab 1.0.0: gewählter Ladebildschirm (Belohnung Dreieinigkeit, js/system/ladebild.js)
  try { var bild = localStorage.getItem('idlechurch_laden'); if (bild === 'dreieinigkeit') huelle.className += ' laden-dreieinigkeit'; } catch (e) { /* Speicher gesperrt: Standard-Ladebild */ }
  function feld(klasse, text) {
    var e = document.createElement('div');
    e.className = klasse;
    if (text) e.appendChild(document.createTextNode(text));
    huelle.appendChild(e);
    return e;
  }
  feld('laden-titel', T.titel);
  var balken = feld('laden-balken');
  var fuellung = document.createElement('div');
  fuellung.className = 'laden-fuellung';
  balken.appendChild(fuellung);
  feld('laden-zeile', T.laedt);
  var tipp = feld('laden-tipp');
  var tippKopf = document.createElement('b');
  tippKopf.appendChild(document.createTextNode(T.tippTitel));
  var tippText = document.createElement('span');
  tipp.appendChild(tippKopf); tipp.appendChild(tippText);

  var nr = Math.floor(Math.random() * Math.max(1, T.tipps.length));
  function tippZeigen() {
    if (!T.tipps.length) { tipp.style.display = 'none'; return; }
    tippText.textContent = T.tipps[nr % T.tipps.length];
    nr++;
  }
  tippZeigen();
  var wechsel = setInterval(function () {
    tipp.className = 'laden-tipp weg';
    setTimeout(function () { tippZeigen(); tipp.className = 'laden-tipp'; }, 250);
  }, TIPP_WECHSEL_MS);

  // Balken: läuft immer langsamer Richtung 95 % (genretypisch, steht auch bei langsamem Netz nie ganz still), springt beim Ende auf 100 %
  var anteil = 0;
  var schritt = setInterval(function () {
    anteil += (95 - anteil) * 0.025;
    fuellung.style.width = anteil.toFixed(1) + '%';
  }, 100);

  var fertig = false;
  window.idlechurchLadeEnde = function () {
    if (fertig) return;
    fertig = true;
    clearInterval(schritt); clearInterval(wechsel);
    fuellung.style.width = '100%';
    setTimeout(function () {
      huelle.className = 'weg';
      setTimeout(function () { if (huelle.parentNode) huelle.parentNode.removeChild(huelle); }, AUSBLENDEN_MS + 50);
    }, 120);
  };
  setTimeout(window.idlechurchLadeEnde, LADEN_HOECHSTENS_MS);
})();
