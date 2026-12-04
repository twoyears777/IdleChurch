// ANSICHT: Meldung "Willkommen zurück" nach dem Weglegen der App.
import { TEXTE } from '../inhalte/texte.js';
import { SYMBOLE, ANIMATION } from '../../design/aussehen.js';
import { zahl, dauer, esc } from './format.js';

// beiZu: wird aufgerufen, wenn die Meldung geschlossen wird.
export function offlineMelden(ebene, verdient, sek, beiZu) {
  if (verdient <= 0) return;
  ebene.querySelectorAll('.offline').forEach((e) => e.remove());
  const T = TEXTE.offline;
  const hg = document.createElement('div');
  hg.className = 'hintergrund offline';
  const box = document.createElement('div');
  box.className = 'meldung offline';
  box.innerHTML = `
    <h2>${esc(T.titel)}</h2>
    <p>${esc(T.text(dauer(sek)))}</p>
    <div class="gross">${SYMBOLE.spenden} +${zahl(verdient)}</div>
    <button>${esc(T.knopf)}</button>`;
  const zu = () => { hg.remove(); box.remove(); if (beiZu) beiZu(); };
  box.querySelector('button').addEventListener('click', zu);
  hg.addEventListener('click', zu);
  ebene.append(hg, box);
}

// ab 0.26.0: Update-Meldung als Fenster; bleibt, bis man auf OK tippt. Titel, Version, Stichpunkte (falls vorhanden).
// beiOk (ab 0.38.0): wird beim Tippen auf OK gerufen (merkt die Version als gesehen)
export function updateMelden(ebene, version, beiOk = null) {
  ebene.querySelectorAll('.update-meldung').forEach((e) => e.remove());
  const T = TEXTE.update;
  const punkte = T.punkteFuer(version);
  const hg = document.createElement('div');
  hg.className = 'hintergrund update-meldung';
  const box = document.createElement('div');
  box.className = 'meldung update-meldung';
  box.innerHTML = `
    <h2>${esc(T.titel)}</h2>
    <p>${esc(T.text(version))}</p>
    ${punkte.length ? `<ul class="update-liste">${punkte.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
    <button>${esc(T.knopf)}</button>`;
  const zu = () => { hg.remove(); box.remove(); if (beiOk) beiOk(); };
  box.querySelector('button').addEventListener('click', zu);
  ebene.append(hg, box);
}

// Kurzer Hinweis oben (z. B. „Erfolg erreicht!“), verschwindet von selbst. Antippen öffnet beiTippen.
export function hinweisZeigen(ebene, symbolHtml, titel, text, beiTippen, klasse = '') {
  ebene.querySelectorAll('.toast').forEach((e) => e.remove());
  const t = document.createElement('button');
  t.className = 'toast' + (klasse ? ' ' + klasse : ''); // ab 0.16.0: 'toast-neu' für „Neue Karte!“
  t.innerHTML = `<span class="toast-symbol">${symbolHtml}</span><span class="toast-text"><b>${esc(titel)}</b><small>${esc(text)}</small></span>`;
  t.addEventListener('click', () => { t.remove(); if (beiTippen) beiTippen(); });
  ebene.append(t);
  setTimeout(() => t.classList.add('weg'), ANIMATION.hinweisAusblendenMs);
  setTimeout(() => t.remove(), ANIMATION.hinweisWegMs);
}

// ab 0.36.0 (Aufräum-Analyse B11): Hinweis bei einem Fehler, der das Spiel aufhält (Start oder Spielschleife).
// Ein Knopf „Neu laden“; erscheint nur einmal.
export function fehlerMelden(ebene, beiNeuLaden, T = TEXTE.fehler) {
  if (!ebene || ebene.querySelector('.fehler-meldung')) return;
  const hg = document.createElement('div');
  hg.className = 'hintergrund fehler-meldung';
  const box = document.createElement('div');
  box.className = 'meldung fehler-meldung';
  box.innerHTML = `
    <h2>${esc(T.titel)}</h2>
    <p>${esc(T.text)}</p>
    <button>${esc(T.knopf)}</button>`;
  box.querySelector('button').addEventListener('click', () => beiNeuLaden());
  ebene.append(hg, box);
}

// ab 0.36.0 (B12): Spiel in einem anderen Tab geöffnet → dieser Tab ist pausiert. Knopf lädt neu (dann gewinnt dieser Tab).
export function tabMelden(ebene, beiWeiter) {
  fehlerMelden(ebene, beiWeiter, TEXTE.tab);
}
