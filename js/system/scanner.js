// SYSTEM: Kamera + QR-Erkennung (ab 0.93.0, Wunsch Lukas). jsQR (js/fremd/jsQR.js) wird erst beim ersten Scannen geladen.
// scannen(video, beiText, beiFehler) startet die Rückkamera und ruft beiText(text) beim ersten erkannten Code.
// Rückgabe: stopp() – Kamera aus. Nach beiText/beiFehler ist die Kamera schon aus.
let laden = null;
function jsqrLaden() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (!laden) laden = new Promise((ok, nein) => {
    const s = document.createElement('script');
    s.src = 'js/fremd/jsQR.js';
    s.onload = () => (window.jsQR ? ok(window.jsQR) : nein(new Error('jsQR')));
    s.onerror = () => { laden = null; nein(new Error('jsQR')); };
    document.head.append(s);
  });
  return laden;
}

const BREITE_MAX = 640; // Bild für die Erkennung verkleinern (schneller)
const SCAN_ABSTAND_MS = 120; // ab 1.18.0: ca. 8 Auswertungen je Sekunde reichen für einen QR-Code

export function scannen(video, beiText, beiFehler) {
  let aus = false, strom = null, bild = 0;
  const stopp = () => {
    aus = true;
    cancelAnimationFrame(bild);
    strom?.getTracks().forEach((t) => t.stop());
    try { video.srcObject = null; } catch { /* alte Browser: Kamera ist oben schon gestoppt */ }
  };
  const fehler = (f) => { if (aus) return; stopp(); beiFehler(f); };
  if (!navigator.mediaDevices?.getUserMedia) { setTimeout(() => fehler(new Error('keine Kamera')), 0); return stopp; }
  const leinwand = document.createElement('canvas');
  const ctx = leinwand.getContext('2d', { willReadFrequently: true });
  // ab 1.13.0 (Stabilitäts-Check): Kamera für sich merken – lädt jsQR nicht, lief die Kamera sonst weiter (niemand
  // kannte den Strom, grüner Punkt bis zum Neuladen)
  const kamera = navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
  kamera.then((s) => { strom = s; if (aus) s.getTracks().forEach((t) => t.stop()); }).catch(() => {});
  Promise.all([kamera, jsqrLaden()]).then(([s, jsQR]) => {
    strom = s;
    if (aus) { stopp(); return; }
    video.srcObject = s;
    video.play().catch(() => {});
    // ab 1.18.0 (Performance): nur alle SCAN_ABSTAND_MS ein Bild auswerten – vorher bei jedem Bild (60×/s), das Handy wurde warm
    let zuletzt = -Infinity;
    const schritt = () => {
      if (aus) return;
      const jetzt = performance.now();
      if (jetzt - zuletzt >= SCAN_ABSTAND_MS && video.readyState >= 2 && video.videoWidth) {
        zuletzt = jetzt;
        const f = Math.min(1, BREITE_MAX / video.videoWidth);
        const b = Math.round(video.videoWidth * f), h = Math.round(video.videoHeight * f);
        if (leinwand.width !== b) { leinwand.width = b; leinwand.height = h; }
        ctx.drawImage(video, 0, 0, b, h);
        const treffer = jsQR(ctx.getImageData(0, 0, b, h).data, b, h, { inversionAttempts: 'dontInvert' });
        if (treffer?.data) { stopp(); beiText(treffer.data); return; }
      }
      bild = requestAnimationFrame(schritt);
    };
    schritt();
  }, fehler);
  return stopp;
}
