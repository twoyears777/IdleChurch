// SYSTEM: Bilder im Leerlauf vorladen (ab 0.20.0, Wunsch Lukas: beim Öffnen der Kartenübersicht sollen die
// Kartenbilder sofort da sein, nicht erst die Hintergründe). Die Bilder werden geladen und dekodiert und in
// BEHALTEN festgehalten, damit der Browser sie nicht wieder aus dem Speicher wirft.
// Dateien aus dem Service-Worker-Zwischenspeicher (sw.js) kommen ohne Netz. Fehlende Bilder werden still übergangen.
const BEHALTEN = [];
const PAKET = 4; // so viele Bilder pro Leerlauf-Runde, damit das Spiel nicht ruckelt

const leerlauf = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));

// ab 0.22.0 (Wunsch Lukas: Kartenübersicht war zu langsam): „vorrang“ (Bilder der Kartenübersicht) wird zuerst und
// parallel geladen: VORRANG_PARALLEL Bilder gleichzeitig, nach jedem fertigen Bild kurz Leerlauf abwarten (kein Ruckeln).
// Erst danach kommen die übrigen Bilder wie bisher in kleinen Paketen.
const VORRANG_PARALLEL = 6;

function einLaden(pfad) {
  return new Promise((fertig) => {
    const img = new Image();
    img.decoding = 'async';
    img.onerror = () => fertig();
    img.src = pfad;
    BEHALTEN.push(img);
    (img.decode ? img.decode() : Promise.resolve()).then(fertig, fertig);
  });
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

export function bilderVorladen(pfade, vorrang = []) {
  return bekannteDateien().then((bekannt) => starten(vorhandene(pfade, bekannt), vorhandene(vorrang, bekannt)));
}
function starten(pfade, vorrang) {
  const rest = [...pfade];
  function runde() {
    const paket = rest.splice(0, PAKET);
    if (!paket.length) return;
    Promise.all(paket.map(einLaden)).then(() => leerlauf(runde));
  }
  const warten = [...vorrang];
  let laufend = 0;
  function arbeiter() {
    const pfad = warten.shift();
    if (!pfad) { if (--laufend === 0) leerlauf(runde); return; }
    einLaden(pfad).then(() => leerlauf(arbeiter));
  }
  if (!warten.length) return leerlauf(runde);
  laufend = Math.min(VORRANG_PARALLEL, warten.length);
  for (let i = 0; i < laufend; i++) arbeiter();
}
