// SYSTEM: gemeinsame Teile der Spielschleife für Spiel (js/main.js) und Event-Lauf (js/event.js)
// (ab 0.36.0, Aufräumen C2/L3 – vorher in beiden Dateien je eine Kopie)

// Die nächste Runde wird zuerst angemeldet: Geht in einem Bild etwas schief, läuft das Spiel trotzdem weiter.
// Der Fehler steht einmal in der Konsole; nach `hinweisAb` Fehlern in Folge kommt einmal `beiHaenger()` (B11).
// beiFehler(jetzt) räumt im Aufrufer auf (z. B. Zeitstempel nachziehen).
export function bildSchleife(schritt, { hinweisAb, beiHaenger, beiFehler = () => {} }) {
  let fehlerGemeldet = false;
  let fehlerInFolge = 0;
  function bild(jetzt) {
    requestAnimationFrame(bild);
    try {
      schritt(jetzt);
      fehlerInFolge = 0;
    } catch (fehler) {
      beiFehler(jetzt);
      if (!fehlerGemeldet) { fehlerGemeldet = true; console.error(fehler); }
      if (++fehlerInFolge === hinweisAb) beiHaenger();
    }
  }
  requestAnimationFrame(bild);
}

// L3: Anzeige höchstens alle `abstandMs` neu zeichnen (die Spiel-Rechnung läuft weiter jedes Bild).
// → faellig(jetzt) liefert true, wenn wieder gezeichnet werden soll.
export function drossel(abstandMs) {
  let zuletzt = -Infinity;
  return (jetzt) => {
    if (jetzt - zuletzt < abstandMs) return false;
    zuletzt = jetzt;
    return true;
  };
}

// Nur echte Breitenänderungen (Drehen) – iOS meldet beim Scrollen auch Höhenänderungen (Leiste)
export function breiteBeobachten(beiNeuerBreite) {
  let breiteVorher = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === breiteVorher) return;
    breiteVorher = window.innerWidth;
    beiNeuerBreite();
  });
}

// B14: Scroll-Stelle (als Anteil) beim Neubau der Welt behalten
export function scrollAnteilBehalten(welt, neuBauen) {
  const anteil = welt.scrollTop / Math.max(1, welt.scrollHeight - welt.clientHeight);
  neuBauen();
  welt.scrollTop = anteil * Math.max(0, welt.scrollHeight - welt.clientHeight);
}
