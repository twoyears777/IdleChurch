// ANSICHT: Ankündigung der Rainbow-Karte im Vollbild (ab 1.42.0, Wunsch Lukas 02.01.2027: „coole ankündigung, evt der ausschnitt mit dem
// aus drei wird eins vom trailer“). Ablauf: der Ausschnitt aus dem Trailer → alles weiß, dann schwarz → beim Schlag im Ton steht die
// verdeckte Karte da („???“, Name und Bild bleiben geheim) → ein Satz und der Knopf. Antippen springt zur Karte.
// Der Film läuft stumm los, der Knopf oben rechts macht den Ton an (das iPhone erlaubt Ton erst nach einer Berührung).
// Texte: TEXTE.ichbin.ankuendigung, Zeiten: ICHBIN_ANKUENDIGUNG (design/ichbin.js), Aussehen: design/elemente-17za-ichbin-ankuendigung.css.
import { TEXTE } from '../inhalte/texte.js';
import { ICHBIN_BILDER, ICHBIN_ANKUENDIGUNG as Z } from '../../design/ichbin.js';
import { klangEinstellungLesen, musikHalten, spielen } from '../system/klang.js';
import { tippSperre } from '../logik/tippsperre.js';
import { esc } from './format.js';

let offen = false;

// Film ganz laden und als Blob abspielen: Safari verlangt bei Videos sonst Teil-Antworten, die der Service Worker nicht gibt
async function filmLaden() {
  const abbruch = new AbortController(), uhr = setTimeout(() => abbruch.abort(), Z.ladenMs);
  try {
    const a = await fetch(ICHBIN_BILDER.film, { signal: abbruch.signal });
    return a.ok ? URL.createObjectURL(new Blob([await a.arrayBuffer()], { type: 'video/mp4' })) : null;
  } catch { return null; } finally { clearTimeout(uhr); }
}

// alleDrei = hat alle drei Legendären, los = Knopf, zu = „Später“. frei() = ist nach dem Laden noch immer nichts anderes offen?
// → true, wenn sie da ist; false = später noch einmal versuchen
export async function ichbinAnkuendigungZeigen(ebene, { alleDrei, los, zu, frei = () => true }) {
  if (offen) return true;
  offen = true;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const quelle = ruhig ? null : await filmLaden();
  if (!frei()) { offen = false; if (quelle) URL.revokeObjectURL(quelle); return false; }
  const T = TEXTE.ichbin.ankuendigung, e = document.createElement('div');
  e.className = 'ia'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', T.titel);
  e.innerHTML = `${quelle ? `<div class="ia-film"><video muted playsinline disablepictureinpicture></video></div><button class="ia-ton"></button><b class="ia-start" hidden>${esc(T.start)}</b>` : ''}
    <div class="ia-ende" hidden><div class="ia-buehne"><i class="ia-schein"></i><div class="ia-karte"><i class="ia-ring"></i><b>${esc(TEXTE.ichbin.geheim)}</b></div></div>
      <div class="ia-fuss"><em>${esc(T.neu)}</em><h2>${esc(T.titel)}</h2><p>${esc(alleDrei ? T.textAlle : T.text)}</p>
        <button class="ia-los">${esc(alleDrei ? T.knopfAlle : T.knopf)}</button><button class="ia-spaeter">${esc(T.spaeter)}</button></div></div>`;
  const film = e.querySelector('video'), tonKnopf = e.querySelector('.ia-ton'), sperre = tippSperre(Z.sperre);
  let fertig = false, uhr = 0, stand = 0, zuletzt = Date.now();
  const beginn = Date.now();

  const karteZeigen = () => {
    if (fertig) return;
    fertig = true; clearInterval(uhr); sperre.an(Date.now());
    e.classList.add('fertig'); tonKnopf?.remove(); e.querySelector('.ia-ende').hidden = false; e.querySelector('.ia-film')?.classList.add('weg'); // der Ton darf ausklingen
  };
  const weg = (dann) => {
    clearInterval(uhr); window.removeEventListener('keydown', taste, true); document.removeEventListener('visibilitychange', sicht);
    if (film) { film.pause(); film.removeAttribute('src'); film.load(); URL.revokeObjectURL(quelle); } // gibt den Speicher sofort frei
    e.remove(); offen = false; musikHalten(false); document.body.classList.remove('fenster-auf', 'welt-verdeckt'); dann?.();
  };
  const tonZeigen = () => { tonKnopf.textContent = film.muted ? T.tonAn : T.tonAus; tonKnopf.classList.toggle('an', !film.muted); };
  const abspielen = () => film.play().then(() => { e.querySelector('.ia-start').hidden = true; zuletzt = Date.now(); });
  // Stromsparmodus: Das iPhone startet Filme dann erst nach einer Berührung
  const wartet = () => { if (!fertig) e.querySelector('.ia-start').hidden = false; };
  const sicht = () => { if (!film || fertig) return; if (document.hidden) film.pause(); else abspielen().catch(wartet); };
  const taste = (k) => {
    if (k.key !== 'Escape') return;
    k.preventDefault(); k.stopPropagation();
    if (!fertig) { film?.pause(); karteZeigen(); } else if (!sperre.haelt(Date.now())) weg(zu);
  };
  e.addEventListener('click', (k) => {
    if (k.target.closest('.ia-ton')) { film.muted = !film.muted; tonZeigen(); if (film.paused && !fertig) abspielen().catch(wartet); return; }
    if (fertig) {
      const knopf = k.target.closest('.ia-los, .ia-spaeter');
      if (!knopf || sperre.haelt(Date.now())) return;
      spielen('tipp'); weg(knopf.matches('.ia-los') ? los : zu);
    } else if (film.paused) abspielen().catch(karteZeigen);
    else if (Date.now() - beginn > Z.ueberspringenAbMs) { film.pause(); karteZeigen(); }
  });
  window.addEventListener('keydown', taste, true);
  document.addEventListener('visibilitychange', sicht);
  musikHalten(true); ebene.append(e); document.body.classList.add('fenster-auf', 'welt-verdeckt'); // die Welt darunter ruht und wird nicht gezeichnet
  if (!film) { karteZeigen(); return true; }

  film.muted = true; film.src = quelle;
  film.addEventListener('error', karteZeigen); film.addEventListener('ended', karteZeigen);
  film.play().then(() => {
    // Wer Sounds anhat, bekommt gleich Ton, wenn das Handy es erlaubt. Sonst läuft der Film stumm weiter
    if (!klangEinstellungLesen().sounds || !navigator.userActivation?.isActive) return;
    film.muted = false; tonZeigen();
    if (film.paused) { film.muted = true; tonZeigen(); abspielen().catch(wartet); }
  }).catch(wartet);
  tonZeigen();
  uhr = setInterval(() => {
    if (film.currentTime >= Z.karteSek) { karteZeigen(); return; }
    if (film.currentTime !== stand || film.paused || document.hidden) { stand = film.currentTime; zuletzt = Date.now(); }
    else if (Date.now() - zuletzt > Z.haengtMs) karteZeigen(); // Film hängt: lieber gleich die Karte
  }, Z.pruefenMs);
  return true;
}
