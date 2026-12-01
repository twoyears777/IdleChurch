// SYSTEM: Bilder im Leerlauf vorladen (ab 0.20.0, Wunsch Lukas: beim Öffnen der Kartenübersicht sollen die
// Kartenbilder sofort da sein, nicht erst die Hintergründe). Die Bilder werden geladen und dekodiert und in
// BEHALTEN festgehalten, damit der Browser sie nicht wieder aus dem Speicher wirft.
// Dateien aus dem Service-Worker-Zwischenspeicher (sw.js) kommen ohne Netz. Fehlende Bilder werden still übergangen.
const BEHALTEN = [];
const PAKET = 4; // so viele Bilder pro Leerlauf-Runde, damit das Spiel nicht ruckelt

const leerlauf = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 2000 }) : setTimeout(f, 200));

export function bilderVorladen(pfade) {
  const rest = [...pfade];
  function runde() {
    const paket = rest.splice(0, PAKET);
    if (!paket.length) return;
    Promise.all(paket.map((pfad) => new Promise((fertig) => {
      const img = new Image();
      img.decoding = 'async';
      img.onerror = () => fertig();
      img.src = pfad;
      BEHALTEN.push(img);
      (img.decode ? img.decode() : Promise.resolve()).then(fertig, fertig);
    }))).then(() => leerlauf(runde));
  }
  leerlauf(runde);
}
