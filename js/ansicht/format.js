// ANSICHT: Zahlen und Zeiten fürs Anzeigen formatieren (1,50K, 2,56M, 1,67aa …).
import { SYMBOLE } from '../../design/aussehen.js';
const KURZ = ['', 'K', 'M', 'B', 'T'];
const ABC = 'abcdefghijklmnopqrstuvwxyz';

function kuerzel(stufe) {
  if (stufe < KURZ.length) return KURZ[stufe];
  const i = stufe - KURZ.length;
  return ABC[Math.floor(i / 26) % 26] + ABC[i % 26];
}

export function zahl(wert) {
  if (!Number.isFinite(wert)) return SYMBOLE.unendlich;
  if (wert < 0) return '-' + zahl(-wert);
  if (wert < 1000) {
    if (wert < 10 && wert % 1 !== 0) return wert.toFixed(2).replace('.', ',');
    return String(Math.floor(wert));
  }
  let stufe = Math.floor(Math.log10(wert) / 3);
  let basis = wert / Math.pow(1000, stufe);
  if (basis >= 999.995) { stufe += 1; basis = wert / Math.pow(1000, stufe); }
  return basis.toFixed(basis >= 100 ? 1 : 2).replace('.', ',') + kuerzel(stufe);
}

export function faktor(wert) {
  return (Math.round(wert * 100) / 100).toString().replace('.', ',');
}

// Großer Faktor (ab 0.8.0-5): ab 1000 kurz wie Zahlen (×1,05M), sonst wie faktor()
export function faktorKurz(wert) {
  return wert >= 1000 ? zahl(wert) : faktor(wert);
}

export function dauer(sek) {
  sek = Math.max(0, Math.round(sek));
  const h = Math.floor(sek / 3600);
  const m = Math.floor((sek % 3600) / 60);
  const s = sek % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

// Stoppuhr (ab 0.96.0, Koop-Laufzeit): ms → "1:05:09" bzw. "5:09" unter 1 Stunde
export function stoppuhr(ms) {
  const sek = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(sek / 3600), m = Math.floor((sek % 3600) / 60), s = sek % 60;
  const zwei = (x) => String(x).padStart(2, '0');
  return h > 0 ? `${h}:${zwei(m)}:${zwei(s)}` : `${m}:${zwei(s)}`;
}

// Anteil als Prozent-Text ohne Zeichen (0.25 → "25"); stellen = Nachkommastellen mit Punkt (für CSS-Breiten, z. B. "33.3")
export function prozent(anteil, stellen = 0) {
  return stellen > 0 ? (anteil * 100).toFixed(stellen) : String(Math.round(anteil * 100));
}

// Restzeit in Millisekunden → ganze Tage und Stunden (für „endet in …“); nie negativ
export function restZeit(ms) {
  const sek = Math.max(0, ms) / 1000;
  return { tage: Math.floor(sek / 86400), stunden: Math.floor((sek % 86400) / 3600) };
}

// Kleiner Helfer: Text nur setzen, wenn er sich geändert hat
export function setzen(element, text) {
  if (element._text !== text) { element._text = text; element.textContent = text; }
}

// Betrag mit Symbol (ab 0.11.0-2): Symbole können Bilder sein, deshalb kommt das Symbol einmal als HTML
// hinein und danach wird nur noch die Zahl als Text gesetzt (das Bild lädt nicht neu).
export function betragSetzen(element, symbolHtml, text) {
  if (element._betragSymbol !== symbolHtml) {
    element._betragSymbol = symbolHtml;
    element.innerHTML = `<span class="betrag-symbol">${symbolHtml}</span> <span class="betrag-zahl"></span>`;
    element._betragZahl = element.querySelector('.betrag-zahl');
  }
  setzen(element._betragZahl, text);
}

// Sicheres Einfügen von Text in HTML-Vorlagen
// ab 0.56.0: Zeitpunkt (ms) als „07.12., 14:05“ (Ortszeit des Geräts; Sicherungen in den Einstellungen)
export function datumZeit(ms) {
  const d = new Date(Number(ms) || 0);
  const z = (n) => String(n).padStart(2, '0');
  return `${z(d.getDate())}.${z(d.getMonth() + 1)}., ${z(d.getHours())}:${z(d.getMinutes())}`;
}

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));
}
