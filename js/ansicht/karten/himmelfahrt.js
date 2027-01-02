// ANSICHT: Minispiel „Himmelfahrt“ (ab 1.15.0, Wunsch Lukas 21.12.2026). Logik: js/logik/himmelfahrt.js.
// Öffnet über den Knopf auf der Startseite (ab 1.16.0, vorher Banner in der Sammlung), nur mit Schalter 'himmelfahrt'. Drei Seiten im selben Fenster:
// 'start' (Bestwert, Rangliste), 'lauf' (Spielfeld), 'ende' (Ergebnis, Rangliste).
// Während des Laufs bleibt das HTML gleich; Figur und Hindernisse bewegt die Schleife hier direkt.
// Keine eigenen Texte (TEXTE.himmelfahrt), Farben (design/elemente-17r-himmelfahrt.css) oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { HIMMELFAHRT } from '../../inhalte/himmelfahrt.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { HIMMELFAHRT_BILDER, HIMMELFAHRT_WOLKE, HIMMELFAHRT_LEITER, HIMMELFAHRT_ENGEL, HIMMELFAHRT_BEDIENUNG } from '../../../design/himmelfahrt.js';
import { esc } from '../format.js';
import { himmelfahrtStand, laufStarten, laufSchritt, spurWechseln, punkte, zoneFuer, belohnungStand } from '../../logik/himmelfahrt.js';
import { blattKopf } from './hilfen.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

// Höhe ausgeschrieben mit Tausenderpunkt (nicht gekürzt wie Spenden)
export const meter = (n) => String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// daten = { phase, ergebnis, rangliste: { status: 'laedt' | 'fehler' | 'fertig', liste }, angemeldet }
export function himmelfahrtOeffnen(ebene, zustand, aktionen, daten) {
  fenster(ebene, 'himmelfahrt', daten, '', aktionen);
  kartenAktualisieren(zustand);
}

// ab 1.16.0 (Wunsch Lukas 21.12.2026): Knopf auf der Startseite, dort wo der Koop-Knopf saß (links unter der Login-Serie).
// Ist Koop an und zu sehen, rutscht er einen Platz tiefer (tiefer = true).
export function himmelfahrtKnopfBauen(beiTippen) {
  const k = document.createElement('button');
  k.className = 'himmelfahrt-knopf';
  k.hidden = true;
  k.innerHTML = bild(ASSETS.himmelfahrtKnopf, HIMMELFAHRT_WOLKE);
  k.setAttribute('aria-label', TEXTE.himmelfahrt.titel);
  k.addEventListener('click', beiTippen);
  document.body.appendChild(k);
  return k;
}
export function himmelfahrtKnopfZeigen(k, sichtbar, tiefer) {
  if (k.hidden === sichtbar) k.hidden = !sichtbar;
  if (k.classList.contains('tiefer') !== !!tiefer) k.classList.toggle('tiefer', !!tiefer);
}

// ab 1.16.0 (Wunsch Lukas 21.12.2026): Hinweis auf die Segen-Preise der Rangliste, solange sie laufen
function belohnungHtml(T, b) {
  if (!b) return '';
  return `<div class="hf-preise"><b>${esc(T.preise)}</b>
    <p>${b.plaetze.map((s) => esc(T.preisZeile(s.von, s.bis, s.segen))).join(esc(T.preisTrenner))}</p></div>`;
}

// ab 1.44.0 auch für Salomos Tempel: T = Texte des Minispiels, preise = laufende Preise oder null, wertText(e) = Wert einer Zeile
export function minispielRanglisteHtml(daten, T, preise, spalte, wertText) {
  const r = daten.rangliste;
  let inhalt;
  if (r.status === 'laedt') inhalt = `<p class="rangliste-hinweis">${esc(T.laedt)}</p>`;
  else if (r.status === 'fehler') inhalt = `<p class="rangliste-hinweis">${esc(T.fehler)}</p>`;
  else if (!r.liste.length) inhalt = `<p class="rangliste-hinweis">${esc(T.leer)}</p>`;
  else {
    let vorher = 0;
    inhalt = `<div class="rangliste-kopf"><span>${esc(T.name)}</span><span>${esc(spalte)}</span></div>
      <ol class="rangliste-liste hf-rang">${r.liste.map((e, i) => {
        const luecke = i > 0 && e.ich && e.platz > vorher + 1 ? ' luecke' : '';
        vorher = e.platz;
        return `<li class="zeile rang-zeile${e.ich ? ' ich' : ''}${e.platz <= 3 ? ' oben' + e.platz : ''}${luecke}">
          <span class="rang-platz">${esc(T.platz(e.platz))}</span>
          <div class="z-text"><b>${esc(e.ich ? T.du(e.spitzname) : e.spitzname)}</b></div>
          <span class="sz-wert">${esc(wertText(e))}</span></li>`;
      }).join('')}</ol>`;
  }
  return `<h3 class="hf-rang-titel">${esc(T.rangliste)}</h3>
    ${belohnungHtml(T, preise)}${daten.angemeldet ? '' : `<p class="hf-bedienung">${esc(T.ohneKonto)}</p>`}${inhalt}`;
}

function ranglisteHtml(daten) {
  const T = TEXTE.himmelfahrt;
  return minispielRanglisteHtml(daten, T, belohnungStand(Date.now()), T.spalteHoehe, (e) => T.hoehe(meter(e.hoehe)));
}

function buehneHtml() {
  const T = TEXTE.himmelfahrt;
  const deko = [0, 1, 2].map((i) => `<span class="hf-deko d${i}">${HIMMELFAHRT_WOLKE}</span>`).join('');
  const leben = Array.from({ length: HIMMELFAHRT.leben }, () => '<i></i>').join('');
  return `<div class="hf-buehne" data-hf-buehne data-zone="himmel" role="application" aria-label="${esc(T.titel)}">
    ${deko}
    <div class="hf-anzeige"><span class="hf-hoehe" data-hf-hoehe>${esc(T.hoehe(0))}</span><span class="hf-leben" data-hf-leben>${leben}</span></div>
    <div class="hf-figur" data-hf-figur>${bild(ASSETS.mitarbeiter('jesus'), '')}<span class="hf-wolke">${HIMMELFAHRT_WOLKE}</span></div>
  </div>`;
}

export function himmelfahrtHtml(zustand, daten) {
  const T = TEXTE.himmelfahrt;
  const stand = himmelfahrtStand(zustand);
  const kopf = blattKopf(T.schliessen, `<h2 class="karte-titel">${esc(T.titel)}</h2>`);
  const best = `<p class="hf-best">${esc(stand.best > 0 ? T.best(meter(stand.best)) : T.keinBest)}</p>`;
  if (daten.phase === 'lauf') {
    return `${kopf}${buehneHtml()}<p class="hf-bedienung">${esc(T.bedienung)}</p>`;
  }
  if (daten.phase === 'ende') {
    const e = daten.ergebnis;
    return `${kopf}
      <div class="hf-ende"><b>${esc(T.ende)}</b><p>${esc(T.ergebnis(meter(e.hoehe)))}</p>
        ${e.neuerBest ? `<p class="hf-neu">${esc(T.neuerBest)}</p>` : ''}</div>
      ${best}
      <div class="hf-knoepfe"><button class="segen-knopf" data-hf-start>${esc(T.nochmal)}</button>
        <button class="hf-unterknopf" data-hf-uebersicht>${esc(T.zurueck)}</button></div>
      ${ranglisteHtml(daten)}`;
  }
  return `${kopf}
    <p class="hf-regel">${esc(T.regel)}</p>
    ${best}
    <div class="hf-knoepfe"><button class="segen-knopf" data-hf-start>${esc(T.start)}</button></div>
    <p class="hf-bedienung">${esc(T.bedienung)}</p>
    ${ranglisteHtml(daten)}`;
}

// ---------- Lauf: Schleife, Eingaben, Zeichnen ----------
const prozent = (anteil) => `${(anteil * 100).toFixed(2)}%`;
const spurMitte = (spur) => (spur + 0.5) / HIMMELFAHRT.spuren;

// Startet den Lauf im offenen Fenster. fertig(lauf) wird einmal gerufen, wenn die Leben aufgebraucht sind.
// beiEreignis({ treffer, gesammelt }) meldet Treffer und Eingesammeltes (für Töne).
// Wird das Fenster geschlossen, hört die Schleife von selbst auf (der Lauf verfällt).
export function himmelfahrtLaufen(zustand, daten, saat, fertig, beiEreignis) {
  daten.phase = 'lauf';
  kartenAktualisieren(zustand);
  const buehne = Z.offen?.blatt.querySelector('[data-hf-buehne]');
  if (!buehne) { daten.phase = 'start'; return; } // ab 1.17.0: sonst ließe sich kein neuer Lauf mehr starten
  const T = TEXTE.himmelfahrt;
  const lauf = laufStarten(saat);
  const figur = buehne.querySelector('[data-hf-figur]');
  const hoeheFeld = buehne.querySelector('[data-hf-hoehe]');
  const lebenFelder = [...buehne.querySelectorAll('[data-hf-leben] i')];
  const dinge = new Map(); // nr → Element
  let gezeigt = -1;
  let vorher = null;

  figur.style.top = prozent(HIMMELFAHRT.figurY);
  let lebenGezeigt = null;
  const zeichnen = () => {
    figur.style.left = prozent(spurMitte(lauf.spur));
    figur.classList.toggle('schon', lauf.schon > 0);
    buehne.classList.toggle('treffer', lauf.schon > 0);
    const lebend = new Set();
    for (const h of lauf.hindernisse) {
      lebend.add(h.nr);
      let el = dinge.get(h.nr);
      if (!el) {
        el = document.createElement('div');
        el.className = `hf-ding${h.gut ? ' gut' : ''}${h.halb ? ' leiter' : ''}`;
        if (h.halb) {
          el.innerHTML = `${HIMMELFAHRT_LEITER}<span class="hf-engel auf">${HIMMELFAHRT_ENGEL}</span><span class="hf-engel ab">${HIMMELFAHRT_ENGEL}</span>`;
          el.style.height = prozent(2 * h.halb);
        } else el.innerHTML = HIMMELFAHRT_BILDER[h.art] || '';
        el.style.left = prozent(spurMitte(h.spur));
        buehne.append(el);
        dinge.set(h.nr, el);
      }
      el.style.top = prozent(h.y);
    }
    for (const [nr, el] of dinge) if (!lebend.has(nr)) { el.remove(); dinge.delete(nr); }
    const p = punkte(lauf);
    if (p !== gezeigt) {
      gezeigt = p;
      hoeheFeld.textContent = T.hoehe(meter(p));
      buehne.dataset.zone = zoneFuer(lauf.hoehe);
    }
    if (lauf.leben !== lebenGezeigt) { // ab 1.21.0: nur bei Änderung schreiben (vorher jedes Bild)
      lebenGezeigt = lauf.leben;
      lebenFelder.forEach((f, i) => f.classList.toggle('leer', i >= lauf.leben));
      buehne.setAttribute('aria-description', T.lebenLabel(lauf.leben));
    }
  };

  const wechseln = (richtung) => { if (spurWechseln(lauf, richtung)) zeichnen(); };
  // Bedienung auf dem ganzen Bildschirm (Wunsch Lukas 21.12.2026, 1.15.1): wischen nach links/rechts wechselt die Spur
  // (auch mehrmals in einem Zug), tippen ohne Wischen wechselt zur getippten Seite. Nur Schließen/Zurück bleiben Knöpfe.
  // Die Hörer hängen am Dokument (Einfang-Phase), damit das Fenster beim Spielen weder scrollt noch sich wegziehen
  // oder durch einen Tipper daneben schließen lässt.
  const knopf = (ziel) => !!ziel.closest?.('.schliessen, [data-zurueck]');
  const seite = (x) => (x < document.documentElement.clientWidth / 2 ? -1 : 1);
  let finger = null; // { x, gewischt }
  const fingerAuf = (e) => {
    if (knopf(e.target) || e.touches.length !== 1) { finger = null; return; }
    finger = { x: e.touches[0].clientX, gewischt: false };
    e.stopPropagation();
  };
  const fingerZieht = (e) => {
    if (!finger) return;
    e.preventDefault(); e.stopPropagation();
    const dx = e.touches[0].clientX - finger.x;
    if (Math.abs(dx) >= (finger.gewischt ? HIMMELFAHRT_BEDIENUNG.weiterPixel : HIMMELFAHRT_BEDIENUNG.wischPixel)) { wechseln(Math.sign(dx)); finger = { x: e.touches[0].clientX, gewischt: true }; }
  };
  const fingerWeg = (e) => {
    if (!finger) return;
    const f = finger; finger = null;
    e.preventDefault(); e.stopPropagation(); // kein nachträglicher Klick (der würde neben dem Fenster schließen)
    if (!f.gewischt) wechseln(seite(f.x));
  };
  // Maus (Computer): Klick links/rechts
  const klick = (e) => {
    if (knopf(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    wechseln(seite(e.clientX));
  };
  const taste = (e) => {
    if (e.key === 'ArrowLeft') wechseln(-1);
    else if (e.key === 'ArrowRight') wechseln(1);
  };
  const hoerer = [['touchstart', fingerAuf, { capture: true, passive: true }], ['touchmove', fingerZieht, { capture: true, passive: false }],
    ['touchend', fingerWeg, { capture: true, passive: false }], ['touchcancel', () => { finger = null; }, { capture: true }],
    ['click', klick, { capture: true }], ['keydown', taste, undefined]];
  // ab 1.17.0 (Stabilitäts-Update C10): im Hintergrund kein Finger mehr „unterwegs“, und die Zeit läuft danach ohne Sprung weiter
  const weg = () => { if (document.hidden) { finger = null; vorher = null; } };
  hoerer.push(['visibilitychange', weg, undefined]);
  for (const [art, f, o] of hoerer) document.addEventListener(art, f, o);
  const aufraeumen = () => { for (const [art, f, o] of hoerer) document.removeEventListener(art, f, o); };

  const naechstesBild = (jetzt) => {
    if (!buehne.isConnected) { aufraeumen(); return; }
    const dt = vorher === null ? 0 : Math.min((jetzt - vorher) / 1000, 0.1); // ab 1.17.0: höchstens 0,1 s pro Bild (nach Hängern/Hintergrund kein Sprung)
    vorher = jetzt;
    let r;
    // ab 1.21.0 (Stabilitäts-Check): Fehler in einem Bild → Hörer abhängen. Sonst blieben sie am Dokument und schluckten
    // jedes Tippen im ganzen Spiel, bis die App neu startet. Der Fehler geht weiter an den Absturz-Melder.
    try {
      r = laufSchritt(lauf, dt);
      if (r.treffer || r.gesammelt.length) beiEreignis?.(r);
      zeichnen();
    } catch (fehler) { aufraeumen(); throw fehler; }
    if (r.vorbei) { aufraeumen(); fertig(lauf); return; }
    requestAnimationFrame(naechstesBild);
  };
  zeichnen();
  requestAnimationFrame(naechstesBild);
}
