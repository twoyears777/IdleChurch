// ANSICHT: Meldung "Willkommen zurück" nach dem Weglegen der App.
import { TEXTE } from '../inhalte/texte.js';
import { SYMBOLE, ANIMATION, boosterBild } from '../../design/aussehen.js';
import { boosterFuer } from '../logik/booster.js'; // ab 0.75.0
import { zahl, dauer, esc } from './format.js';
import { updateTextTeilen } from '../logik/updatemeldung.js'; // ab 0.91.0: Update-Fenster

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

// ab 0.40.1 (Wunsch Lukas): nach einem Update nur ein kleiner Hinweis oben („Spiel aktualisiert“), verschwindet von selbst
export function updateMelden(ebene, version) {
  const T = TEXTE.update;
  hinweisZeigen(ebene, SYMBOLE.fertig, T.titel, T.text(version), null, 'toast-update');
}

// ab 0.40.1: Fenster „Neuigkeiten“ (nur nach Lukas' Freigabe, siehe TEXTE.neuigkeitenMeldung); bleibt bis OK
// ab 0.67.0 (Wunsch Lukas): top3Laden (optional) liefert ein Promise mit [{ name, anzahl }] – Liste erscheint erst, wenn sie da ist
export function neuigkeitenMelden(ebene, beiOk = null, top3Laden = null) {
  const T = TEXTE.neuigkeitenMeldung;
  ebene.querySelectorAll('.update-meldung').forEach((e) => e.remove());
  const hg = document.createElement('div');
  hg.className = 'hintergrund update-meldung';
  const box = document.createElement('div');
  box.className = 'meldung update-meldung';
  box.innerHTML = `
    <h2>${esc(T.titel)}</h2>
    ${T.einleitung ? `<p class="update-einleitung">${esc(T.einleitung)}</p>` : ''}
    ${T.punkte.length ? `<ul class="update-liste">${T.punkte.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
    <div class="update-top3" hidden></div>
    <button>${esc(T.knopf)}</button>`;
  const zu = () => { hg.remove(); box.remove(); if (beiOk) beiOk(); };
  box.querySelector('button').addEventListener('click', zu);
  ebene.append(hg, box);
  if (top3Laden && T.top3) {
    top3Laden().then((liste) => {
      const feld = box.querySelector('.update-top3');
      if (!feld || !liste.length) return;
      feld.innerHTML = `<b class="update-top3-titel">${esc(T.top3.titel)}</b>
        <ol class="update-top3-liste">${liste.slice(0, 3).map((e, i) => `<li><span class="update-top3-platz">${esc(T.top3.platz(i + 1))}</span>
          <span class="update-top3-name">${esc(e.name)}</span><span class="update-top3-zahl">${esc(T.top3.anzahl(e.anzahl))}</span></li>`).join('')}</ol>
        ${T.top3.hinweis ? `<p class="update-top3-hinweis">${esc(T.top3.hinweis)}</p>` : ''}`;
      feld.hidden = false;
    }).catch(() => {});
  }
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

// ab 0.40.3 (Stabilitäts-Check): Speichern scheitert dauerhaft – einmal Bescheid geben, „Verstanden“ schließt
export function speicherVollMelden(ebene) {
  fehlerMelden(ebene, () => { for (const e of ebene.querySelectorAll('.fehler-meldung')) e.remove(); }, TEXTE.speicherVoll);
}

// ab 0.40.4 (Wunsch Lukas): Meldung vom Server an genau diesen Spieler. Titel/Text/Knopf schreibt Lukas in die
// Tabelle idlechurch_meldungen (Server-Inhalt, kein Spieltext im Code); leerer Knopf → TEXTE.persoenlicheMeldung.knopf.
// ab 0.42.0 (Wunsch Lukas): Meldung mit Bild – nur Bilder aus dem eigenen Ordner assets/meldungen/ (wie die Prüfung auf dem Server)
// ab 0.76.0: Frage-Meldung (m.frage) zeigt „Ja“/„Nein“ statt eines Knopfs
// ab 0.75.0: Meldung mit Booster-Pack zeigt das Pack (schwebend); Aufreißen danach in der Booster-Show
const bildErlaubt = (b) => typeof b === 'string' && /^assets\/meldungen\/[a-z0-9-]+\.(webp|png|jpg)$/.test(b);

export function persoenlicheMeldungZeigen(ebene, m, beiOk) {
  if (m.art === 'update' && !m.frage) return updateMeldungZeigen(ebene, m, beiOk); // ab 0.91.0
  ebene.querySelectorAll('.persoenliche-meldung').forEach((e) => e.remove());
  const hg = document.createElement('div');
  hg.className = 'hintergrund persoenliche-meldung';
  const box = document.createElement('div');
  box.className = 'meldung persoenliche-meldung';
  box.innerHTML = `
    <h2>${esc(m.titel)}</h2>
    ${bildErlaubt(m.bild) ? `<img class="meldung-bild" src="${esc(m.bild)}" alt="">` : ''}
    ${boosterFuer(m.booster) ? `<div class="meldung-booster"><img src="${esc(boosterBild(m.booster))}" alt=""></div>` : ''}
    <p>${esc(m.text)}</p>
    ${m.frage === true
      ? `<div class="meldung-frage"><button data-antwort="ja">${esc(TEXTE.persoenlicheMeldung.ja)}</button><button data-antwort="nein">${esc(TEXTE.persoenlicheMeldung.nein)}</button></div>`
      : `<button>${esc(m.knopf || TEXTE.persoenlicheMeldung.knopf)}</button>`}`;
  // ab 0.76.0: Frage-Meldung – beiOk bekommt 'ja'/'nein'
  const zu = (antwort) => { hg.remove(); box.remove(); if (beiOk) beiOk(antwort); };
  for (const b of box.querySelectorAll('button')) b.addEventListener('click', () => zu(b.dataset.antwort));
  ebene.append(hg, box);
}

// ab 0.91.0 (Wunsch Lukas 10.12.2026: Release-Meldung „wie eine coole genretypische Update-Meldung“): großes Update-Fenster
// mit Band „Update!“, Versions-Plakette, Punkte-Liste (Zeilen mit „-“) und großem Knopf; Konfetti einmal beim Öffnen
// (Design-Leitlinien: Glanz nur als Belohnung, keine Lichtstrahlen). m.version setzt main.js (laufende Version).
function updateMeldungZeigen(ebene, m, beiOk) {
  const T = TEXTE.persoenlicheMeldung.update;
  ebene.querySelectorAll('.persoenliche-meldung').forEach((e) => e.remove());
  const hg = document.createElement('div');
  hg.className = 'hintergrund persoenliche-meldung update-hg';
  const box = document.createElement('div');
  box.className = 'meldung persoenliche-meldung update-fenster';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'update-titel');
  const inhalt = updateTextTeilen(m.text).map((t) => (t.art === 'liste'
    ? `<ul class="update-punkte">${t.punkte.map((p, i) => `<li style="--nr:${i}"><span class="update-stern" aria-hidden="true">${SYMBOLE.funkeln}</span><span>${esc(p)}</span></li>`).join('')}</ul>`
    : `<p>${esc(t.text)}</p>`)).join('');
  box.innerHTML = `
    <div class="update-konfetti" aria-hidden="true">${Array.from({ length: ANIMATION.updateKonfetti }, (_, i) => `<i style="--nr:${i}"></i>`).join('')}</div>
    <div class="update-band"><span>${esc(T.band)}</span></div>
    <span class="update-funkeln" aria-hidden="true">${`<i>${SYMBOLE.funkeln}</i>`.repeat(3)}</span>
    ${m.version ? `<div class="update-plakette">${esc(T.version(m.version))}</div>` : ''}
    <h2 id="update-titel">${esc(m.titel)}</h2>
    <div class="update-inhalt">${inhalt}</div>
    <button class="update-knopf">${esc(m.knopf || T.knopf)}</button>`;
  const zu = () => { hg.remove(); box.remove(); if (beiOk) beiOk(); };
  box.querySelector('button').addEventListener('click', zu);
  ebene.append(hg, box);
}

// ab 0.36.0 (B12): Spiel in einem anderen Tab geöffnet → dieser Tab ist pausiert. Knopf lädt neu (dann gewinnt dieser Tab).
export function tabMelden(ebene, beiWeiter) {
  // ab 0.54.0: ein schon offener Hinweis (Fehler, Speicher voll) darf diesen nicht verhindern – dieser Tab speichert ab jetzt nicht mehr
  if (ebene) for (const e of ebene.querySelectorAll('.fehler-meldung')) e.remove();
  fehlerMelden(ebene, beiWeiter, TEXTE.tab);
}
