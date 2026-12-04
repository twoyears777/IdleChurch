// SYSTEM: Bilder im Leerlauf vorladen (ab 0.20.0, Wunsch Lukas: beim Öffnen der Kartenübersicht sollen die
// Kartenbilder sofort da sein, nicht erst die Hintergründe). Die Bilder werden geladen und dekodiert und in
// BEHALTEN festgehalten, damit der Browser sie nicht wieder aus dem Speicher wirft.
// Ab 0.40.3 (Stabilitäts-Check): festgehalten werden nur noch die ersten BEHALTEN_MAX Vorrang-Bilder (die Kartenrahmen).
// Vorher blieben alle ~150 MB dekodierter Bilder dauerhaft im Speicher – auf alten iPhones/Androids (2 GB) drohte der
// Neustart der App. Die übrigen Bilder werden weiter geladen und dekodiert (liegen danach im Zwischenspeicher).
// Dateien aus dem Service-Worker-Zwischenspeicher (sw.js) kommen ohne Netz. Fehlende Bilder werden still übergangen.
const BEHALTEN = [];
const BEHALTEN_MAX = 12; // ab 0.40.3
const PAKET = 4; // so viele Bilder pro Leerlauf-Runde, damit das Spiel nicht ruckelt

const leerlauf = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));

// ab 0.22.0 (Wunsch Lukas: Kartenübersicht war zu langsam): „vorrang“ (Bilder der Kartenübersicht) wird zuerst und
// parallel geladen: VORRANG_PARALLEL Bilder gleichzeitig, nach jedem fertigen Bild kurz Leerlauf abwarten (kein Ruckeln).
// Erst danach kommen die übrigen Bilder wie bisher in kleinen Paketen.
const VORRANG_PARALLEL = 6;

function einLaden(pfad, behalten = false) {
  return new Promise((fertig) => {
    const img = new Image();
    img.decoding = 'async';
    img.onerror = () => fertig();
    img.src = pfad;
    if (behalten && BEHALTEN.length < BEHALTEN_MAX) BEHALTEN.push(img);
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
    Promise.all(paket.map((p) => einLaden(p))).then(() => leerlauf(runde));
  }
  const warten = [...vorrang];
  let laufend = 0;
  function arbeiter() {
    const pfad = warten.shift();
    if (!pfad) { if (--laufend === 0) leerlauf(runde); return; }
    einLaden(pfad, true).then(() => leerlauf(arbeiter));
  }
  if (!warten.length) return leerlauf(runde);
  laufend = Math.min(VORRANG_PARALLEL, warten.length);
  for (let i = 0; i < laufend; i++) arbeiter();
}
