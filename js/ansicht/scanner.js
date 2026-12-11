// ANSICHT: QR-Code scannen (ab 0.93.0, Wunsch Lukas). Vollbild mit Kamerabild, Sucher-Rahmen und „Abbrechen“.
// Kamera und Erkennung: js/system/scanner.js. Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { esc } from './format.js';

// Zeigt den Scanner. Rückgabe { video, weg() }. beiAbbrechen = Knopf „Abbrechen“.
export function scannerZeigen(ebene, beiAbbrechen) {
  const T = TEXTE.codes;
  ebene.querySelectorAll('.scanner').forEach((e) => e.remove());
  const box = document.createElement('div');
  box.className = 'scanner';
  box.innerHTML = `<video class="scanner-video" playsinline muted autoplay></video>
    <div class="scanner-sucher" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="scanner-kopf"><b>${esc(T.scanTitel)}</b><span>${esc(T.scanHinweis)}</span></div>
    <button type="button" class="segen-knopf scanner-abbrechen">${esc(T.abbrechen)}</button>`;
  const weg = () => box.remove();
  box.querySelector('.scanner-abbrechen').addEventListener('click', () => { weg(); beiAbbrechen(); });
  ebene.append(box);
  return { video: box.querySelector('video'), weg };
}

// Knopf in den Einstellungen
export function scannenKnopfHtml() {
  return `<button type="button" class="segen-knopf breit-knopf scannen-knopf" data-qr-scannen>${esc(TEXTE.codes.knopf)}</button>`;
}
