// SYSTEM: Weihnachtsgruß (ab 1.24.0): malt die eigene Krippe als Bild (Canvas, nur auf dem Gerät) und öffnet das Teilen-Menü.
// Kein Server, keine Zählung. Texte kommen von außen, Lage der Ebenen aus design/heiligenacht.js.
import { ASSETS } from '../../design/assets.js';
import { HEILIGENACHT_SZENE as S } from '../../design/heiligenacht.js';

const laden = (pfad) => new Promise((ok, fehler) => {
  const b = new Image();
  b.onload = () => ok(b);
  b.onerror = () => fehler(new Error('Bild fehlt: ' + pfad));
  b.src = pfad;
});

// c = sichtbares Canvas im Fenster, figuren = Namen der Ebenen, die schon da sind → Bilddatei zum Verschicken
export async function karteMalen(c, figuren, { gross, klein }) {
  const A = ASSETS.heiligenacht;
  const ebenen = Object.entries(S.ebenen).filter(([n]) => figuren.includes(n));
  const [grund, stern, ...bilder] = await Promise.all([laden(A('hintergrund')), laden(A('stern')), ...ebenen.map(([n]) => laden(A('figur-' + n)))]);
  const schrift = '"Lilita One"';
  try { await document.fonts.load(`80px ${schrift}`, gross); } catch { /* dann Ersatzschrift */ }
  const x = c.getContext('2d');
  const setzen = (b, [l, o, w, h]) => x.drawImage(b, l / 100 * c.width, o / 100 * c.height, w / 100 * c.width, h / 100 * c.height);
  x.drawImage(grund, 0, 0, c.width, c.height);
  setzen(stern, S.stern);
  bilder.forEach((b, i) => setzen(b, ebenen[i][1]));
  const f = getComputedStyle(document.documentElement);
  const farbe = (n) => f.getPropertyValue(n).trim();
  x.textAlign = 'center'; x.lineJoin = 'round';
  const schreiben = (text, groesse, y, kontur, fuellung) => {
    x.font = `${groesse}px ${schrift}, sans-serif`;
    x.lineWidth = kontur; x.strokeStyle = farbe('--menue-kontur'); x.fillStyle = farbe(fuellung);
    x.strokeText(text, c.width / 2, y); x.fillText(text, c.width / 2, y);
  };
  schreiben(gross, 92, c.height * .925, 18, '--hn-gold');
  schreiben(klein, 32, c.height * .967, 9, '--menue-text');
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .9));
  if (!blob) throw new Error('Karte leer');
  return new File([blob], 'weihnachtsgruss.jpg', { type: 'image/jpeg' });
}

// Muss direkt im Tippen laufen (Safari). Ohne Teilen-Menü: Bild herunterladen → beiGespeichert()
export function karteTeilen(datei, text, beiGespeichert) {
  const daten = { files: [datei], text };
  if (navigator.canShare?.(daten)) { navigator.share(daten).catch(() => { /* abgebrochen */ }); return; }
  const a = document.createElement('a');
  const url = URL.createObjectURL(datei);
  a.href = url; a.download = datei.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  beiGespeichert();
}
