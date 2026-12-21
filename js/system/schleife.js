// SYSTEM: gemeinsame Teile der Spielschleife für Spiel (js/main.js) und Event-Lauf (js/event.js)
// (ab 0.36.0, Aufräumen C2/L3 – vorher in beiden Dateien je eine Kopie)

// Die nächste Runde wird zuerst angemeldet: Geht in einem Bild etwas schief, läuft das Spiel trotzdem weiter.
// Der Fehler steht einmal in der Konsole; nach `hinweisAb` Fehlern in Folge kommt einmal `beiHaenger()` (B11).
// beiFehler(jetzt) räumt im Aufrufer auf (z. B. Zeitstempel nachziehen).
// ab 1.13.0 (Stabilitäts-Check): zusätzlich zählen Fehler in einem Zeitfenster. Ein Schritt, der nur alle 0,25 s läuft
// und jedes Mal scheitert, setzte „in Folge“ mit jedem guten Bild dazwischen zurück – der Hinweis kam dann nie.
const FEHLER_FENSTER_MS = 20000;
// ab 1.17.0: melden(fehler) geht an den Absturz-Melder (js/system/absturz.js, zählt gleiche Fehler nur einmal)
export function bildSchleife(schritt, { hinweisAb, beiHaenger, beiFehler = () => {}, melden = () => {} }) {
  let fehlerGemeldet = false;
  let fehlerInFolge = 0;
  let hinweisDa = false;
  let zeiten = [];
  function bild(jetzt) {
    requestAnimationFrame(bild);
    try {
      schritt(jetzt);
      fehlerInFolge = 0;
    } catch (fehler) {
      beiFehler(jetzt);
      if (!fehlerGemeldet) { fehlerGemeldet = true; console.error(fehler); }
      try { melden(fehler); } catch { /* nie stören */ }
      zeiten.push(jetzt);
      if (zeiten.length > hinweisAb) zeiten = zeiten.slice(-hinweisAb);
      const imFenster = zeiten.length >= hinweisAb && jetzt - zeiten[0] <= FEHLER_FENSTER_MS;
      if ((++fehlerInFolge === hinweisAb || imFenster) && !hinweisDa) { hinweisDa = true; beiHaenger(); }
    }
  }
  requestAnimationFrame(bild);
}

// ab 1.13.0 (Stabilitäts-Check): mehrere unabhängige Schritte nacheinander – scheitert einer, laufen die übrigen trotzdem.
// Der erste Fehler wird danach weitergereicht (bildSchleife zählt ihn und meldet einen Dauerfehler).
export function nacheinander(schritte) {
  let erster = null;
  for (const s of schritte) {
    try { s(); } catch (fehler) { if (!erster) erster = fehler; }
  }
  if (erster) throw erster;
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
// ab 1.11.1 (Bug-Feedback #24 + Video Lukas): iOS meldet window.innerWidth beim Drehen teils noch mit der alten Breite –
// die Welt blieb dann fürs Querformat gebaut, die rechte Gebäude-Spalte lag im Hochformat außerhalb des Bildes.
// Jetzt zählt die echte Seitenbreite (Layout), beobachtet per ResizeObserver, resize und orientationchange,
// und kurz nach jeder Meldung wird noch zweimal nachgemessen. Ab 1.11.1-3 zusätzlich jede Sekunde:
// Breite der Welt (#welt-inhalt) gegen die Breite beim Bauen (data-breite aus js/ansicht/welt/aufbau.js).
export function breiteBeobachten(beiNeuerBreite) {
  const breite = () => document.documentElement.clientWidth || window.innerWidth;
  let breiteVorher = breite();
  const pruefen = () => {
    // ab 1.11.1-3 (Lukas: Bug noch da): auch ohne Meldung von iOS – ist die Welt anders breit als beim Bauen, neu bauen
    const c = document.getElementById('welt-inhalt');
    const ist = c ? c.clientWidth : 0;
    if (ist && c.dataset.breite && Math.abs(Number(c.dataset.breite) - ist) > 24) { // Toleranz: Scrollleiste am PC (≤ 17 px) baut nicht dauernd neu
      breiteVorher = breite();
      beiNeuerBreite();
      return;
    }
    const jetzt = breite();
    if (jetzt === breiteVorher) return;
    breiteVorher = jetzt;
    beiNeuerBreite();
  };
  const bald = () => { pruefen(); setTimeout(pruefen, 150); setTimeout(pruefen, 600); };
  window.addEventListener('resize', bald);
  window.addEventListener('orientationchange', bald);
  if (globalThis.ResizeObserver) new ResizeObserver(pruefen).observe(document.documentElement);
  setInterval(() => { if (!document.hidden) pruefen(); }, 1000); // Sicherheitsnetz, kostet nur ein Messen pro Sekunde (ab 1.17.0 nicht im Hintergrund)
}

// B14: Scroll-Stelle (als Anteil) beim Neubau der Welt behalten
export function scrollAnteilBehalten(welt, neuBauen) {
  const anteil = welt.scrollTop / Math.max(1, welt.scrollHeight - welt.clientHeight);
  neuBauen();
  welt.scrollTop = anteil * Math.max(0, welt.scrollHeight - welt.clientHeight);
}
