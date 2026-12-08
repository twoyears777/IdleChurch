// SYSTEM (ab 0.40.3, Kompatibilitäts-Check): Hinweis statt weißem Bildschirm auf zu alten Geräten.
// Klassisches Skript in einfachstem JavaScript (ES5, kein Modul) – läuft auch dort, wo das Spiel selbst nicht startet:
//  • Browser ohne Module (z. B. iOS < 11): nomodule-Weg → sofort Hinweis.
//  • Browser mit Modulen, aber ohne neuere Sprachmittel (iOS < 13.4, Chrome < 80): Der Syntaxfehler im Spielcode kommt als
//    Fehler-Ereignis an window an → Hinweis.
// Texte: js/inhalte/texte/altgeraet.js (IDLECHURCH_ALTGERAET). Aussehen: wie der Fehler-Hinweis (.meldung.fehler-meldung).
(function () {
  var gezeigt = false;
  function zeigen() {
    if (gezeigt) return;
    var ebene = document.getElementById('ebene');
    if (!ebene) { document.addEventListener('DOMContentLoaded', zeigen); return; }
    gezeigt = true;
    if (window.idlechurchLadeEnde) window.idlechurchLadeEnde(); // ab 0.60.0: Ladebildschirm weg, Hinweis sichtbar
    var T = window.IDLECHURCH_ALTGERAET || { titel: '', text: '', knopf: '' };
    var hg = document.createElement('div');
    hg.className = 'hintergrund fehler-meldung';
    var box = document.createElement('div');
    box.className = 'meldung fehler-meldung';
    var h = document.createElement('h2'); h.appendChild(document.createTextNode(T.titel));
    var p = document.createElement('p'); p.appendChild(document.createTextNode(T.text));
    var b = document.createElement('button'); b.appendChild(document.createTextNode(T.knopf));
    b.onclick = function () { location.reload(); };
    box.appendChild(h); box.appendChild(p); box.appendChild(b);
    ebene.appendChild(hg); ebene.appendChild(box);
  }
  // echter Sprach-Syntaxfehler des Browsers (nicht JSON, nicht HTML-Antwort, keine DOMException)
  function syntaxfehler(fehler, meldung) {
    var text = String(meldung || (fehler && fehler.message) || '');
    var echt = fehler ? fehler instanceof SyntaxError : /SyntaxError/.test(text);
    return echt && !/JSON|</.test(text);
  }
  window.idlechurchAltgeraet = function (fehler) { if (syntaxfehler(fehler)) { zeigen(); return true; } return false; }; // für js/start.js
  var s = document.createElement('script');
  if (!('noModule' in s)) { zeigen(); return; }
  window.addEventListener('error', function (e) {
    // nur Syntaxfehler beim Laden des Spielcodes (eigene Seite), keine Fehler zur Laufzeit
    // ab Review 0.40.3: nur vor dem Spielstart (danach setzt main.js/event.js __idlechurchGestartet), nicht bei
    // DOMException „SyntaxError“ (querySelector), JSON-Fehlern oder HTML statt Skript (Funkloch-Portal, „<“)
    if (window.__idlechurchGestartet || !syntaxfehler(e.error, e.message)) return;
    var datei = String((e && e.filename) || '');
    if (!datei || datei.indexOf(location.origin) === 0) zeigen();
  });
})();
