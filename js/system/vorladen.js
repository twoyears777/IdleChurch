// SYSTEM: Bilder im Leerlauf vorladen (ab 0.20.0, Wunsch Lukas: beim Öffnen der Kartenübersicht sollen die
// Kartenbilder sofort da sein, nicht erst die Hintergründe). Die Bilder werden geladen und dekodiert und in
// BEHALTEN festgehalten, damit der Browser sie nicht wieder aus dem Speicher wirft.
// Ab 0.40.3 (Stabilitäts-Check): festgehalten werden nur noch die ersten BEHALTEN_MAX Vorrang-Bilder (die Kartenrahmen).
// Vorher blieben alle ~150 MB dekodierter Bilder dauerhaft im Speicher – auf alten iPhones/Androids (2 GB) drohte der
// Neustart der App. Die übrigen Bilder werden weiter geladen und dekodiert (liegen danach im Zwischenspeicher).
// Dateien aus dem Service-Worker-Zwischenspeicher (sw.js) kommen ohne Netz. Fehlende Bilder werden still übergangen.
// Ab 1.16.1 (Hotfix iPhone-Abstürze, Go Lukas; iPhone-Abstürze, nachgestellt von Lukas: „neu geöffnet und schnell Karten angeschaut“):
// Entpackt (dekodiert) werden nur noch die Kartenrahmen (BEHALTEN_MAX, die ersten Vorrang-Bilder, ≈ 50 MB). Vorher wurden beim
// Start alle Bilder der Liste entpackt (≈ 200 MB in den ersten Sekunden, Messung Claude) – zusammen mit Welt und Kartenfenstern
// zu viel für Safari. Alles andere wird nur noch heruntergeladen (wärmt den Zwischenspeicher) und erst beim Anzeigen entpackt;
// läuft die Seite unter dem Service Worker, liegt es dort ohnehin schon (sw.js lädt alle Dateien) → dann gar nichts mehr.
// Solange ein Fenster offen ist (body.fenster-auf) oder die App im Hintergrund liegt, macht das Vorladen Pause.
const BEHALTEN = [];
const BEHALTEN_MAX = 12; // ab 0.40.3; ab 1.16.1 werden auch nur diese entpackt (die Kartenrahmen)
const PAKET = 4; // so viele Dateien pro Leerlauf-Runde, damit das Spiel nicht ruckelt
const PAUSE_MS = 1500; // ab 1.16.1: so lange warten, solange ein Fenster offen ist oder die App im Hintergrund liegt

const leerlauf = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));
// ab 1.16.1: nicht weitermachen, solange ein Fenster offen ist oder die Seite versteckt
const ruhe = () => typeof document !== 'undefined' && (document.hidden || document.body?.classList.contains('fenster-auf'));
const spaeter = (f) => (ruhe() ? setTimeout(() => spaeter(f), PAUSE_MS) : leerlauf(f));

// ab 0.22.0 (Wunsch Lukas: Kartenübersicht war zu langsam): „vorrang“ wird zuerst geladen (die Kartenrahmen).
const VORRANG_PARALLEL = 2; // ab 1.16.1: 2 statt 6 gleichzeitig (kleinere Speicherspitze beim Start)

// Bild laden und entpacken, im Speicher halten (nur die Kartenrahmen)
function entpacken(pfad) {
  return new Promise((fertig) => {
    const img = new Image();
    img.decoding = 'async';
    img.onerror = () => fertig();
    img.src = pfad;
    if (BEHALTEN.length < BEHALTEN_MAX) BEHALTEN.push(img);
    (img.decode ? img.decode() : Promise.resolve()).then(fertig, fertig);
  });
}
// ab 1.16.1: nur herunterladen (landet im Zwischenspeicher), nicht entpacken
function herunterladen(pfad) {
  if (typeof fetch !== 'function') return Promise.resolve();
  return fetch(pfad).then((a) => a.arrayBuffer()).then(() => {}, () => {});
}
// ab 1.16.1: Unter dem Service Worker liegen alle Dateien schon im App-Speicher – nur Herunterladen bringt dann nichts
export function nurRahmenNoetig() {
  return typeof navigator !== 'undefined' && !!navigator.serviceWorker?.controller;
}

// ab 0.36.0 (Aufräum-Analyse B14): nur Bilder vorladen, die es laut dateien.json gibt. Vorher gaben Platzhalter-Pfade
// (Bilder, die noch fehlen und im Spiel durch Ersatz dargestellt werden) bei jedem Start 404. Ohne Netz: alle wie bisher.
async function bekannteDateien() {
  try {
    const antwort = await fetch('dateien.json', { cache: 'no-store' });
    if (!antwort.ok) return null;
    const daten = await antwort.json();
    return Array.isArray(daten?.dateien) ? new Set(daten.dateien) : null;
  } catch {
    return null;
  }
}
export function vorhandene(pfade, bekannt) {
  return bekannt ? pfade.filter((p) => bekannt.has(String(p).replace(/^\.\//, ''))) : [...pfade];
}

// ab 1.16.1: Aufteilung – die ersten BEHALTEN_MAX Vorrang-Bilder werden entpackt, der Rest nur heruntergeladen
// (oder gar nicht, wenn der Service Worker die Dateien schon hat)
export function vorladePlan(pfade, vorrang, mitServiceWorker) {
  const entpackt = vorrang.slice(0, BEHALTEN_MAX);
  const laden = mitServiceWorker ? [] : [...vorrang.slice(BEHALTEN_MAX), ...pfade];
  return { entpackt, laden };
}

export function bilderVorladen(pfade, vorrang = []) {
  return bekannteDateien().then((bekannt) => {
    const plan = vorladePlan(vorhandene(pfade, bekannt), vorhandene(vorrang, bekannt), nurRahmenNoetig());
    starten(plan.entpackt, plan.laden);
  });
}
function starten(entpackt, laden) {
  const rest = [...laden];
  function runde() {
    const paket = rest.splice(0, PAKET);
    if (!paket.length) return;
    Promise.all(paket.map(herunterladen)).then(() => spaeter(runde));
  }
  const warten = [...entpackt];
  let laufend = 0;
  function arbeiter() {
    const pfad = warten.shift();
    if (!pfad) { if (--laufend === 0) spaeter(runde); return; }
    entpacken(pfad).then(() => spaeter(arbeiter));
  }
  if (!warten.length) return spaeter(runde);
  laufend = Math.min(VORRANG_PARALLEL, warten.length);
  for (let i = 0; i < laufend; i++) arbeiter();
}
