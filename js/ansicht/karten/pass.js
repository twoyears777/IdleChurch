// ANSICHT: Pass „Die gute Rase“ (ab 1.2.0 auch Pass 2 „Die Jagd nach der Dreieinigkeit“).
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { mitarbeiterAussehen, SYMBOLE, truheBild } from '../../../design/aussehen.js';
import { zahl, esc, prozent, restZeit } from '../format.js';
import { sichtbarerPass, passFortschritt, passRest, stufeStatus, passTempoFaktor, passTempoRest, passBonus } from '../../logik/pass.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

// ---------- Pass „Die gute Rase“ (ab 0.23.0, Wunsch Lukas) ----------
export function passOeffnen(ebene, zustand, aktionen) {
  Z.passBlaseOffen = false;
  fenster(ebene, 'pass', null, '', aktionen);
  // ab 1.2.0: eigenes Aussehen je Pass (design/elemente-17o-pass-dreieinigkeit.css für rase2)
  const blatt = Z.offen?.blatt;
  if (blatt) blatt.dataset.pass = sichtbarerPass(zustand, Date.now())?.pass.id || '';
  kartenAktualisieren(zustand);
  zumAktuellenStand();
}

// ab 0.48.0 (Wunsch Lukas): Pass öffnet beim aktuellen Stand – erste abholbare Stufe, sonst die nächste gesperrte
// (sind alle abgeholt: die letzte). Ohne Animation, damit man nicht durchscrollen muss.
function zumAktuellenStand() {
  const blatt = Z.offen?.blatt;
  if (!blatt) return;
  const ziel = blatt.querySelector('.pass-zeile[data-status="bereit"]')
    || blatt.querySelector('.pass-bonus') // ab 0.80.0: alle Stufen abgeholt → zu den Bonusstufen
    || blatt.querySelector('.pass-zeile[data-status="gesperrt"]')
    || [...blatt.querySelectorAll('.pass-zeile')].pop();
  if (!ziel) return;
  const b = blatt.getBoundingClientRect();
  const z = ziel.getBoundingClientRect();
  blatt.scrollTop = Math.max(0, Math.round(blatt.scrollTop + z.top - b.top - (b.height - z.height) / 2));
}

function passBelohnung(b) {
  const T = TEXTE.pass;
  if (b.art === 'segen') return { bild: SYMBOLE.segen, text: T.segen(b.menge) };
  if (b.art === 'spenden') return { bild: SYMBOLE.spenden, text: T.spenden(b.minuten) };
  if (b.art === 'tempo') return { bild: SYMBOLE.tempoKnopf, text: T.tempo(b.faktor, b.minuten) };
  if (b.art === 'truhe') return { bild: truheBild(b.truhe), text: T.truhe(TEXTE.shop.truhen[b.truhe]?.name || b.truhe) };
  const c = charakterFuer(b.charakter);
  const a = mitarbeiterAussehen(b.charakter);
  return { bild: a.portraet || `<span class="tcg-emoji">${a.bild}</span>`, text: T.karte(c?.name || b.charakter, b.anzahl), seltenheit: c?.seltenheit || 'gewoehnlich' };
}

export function passHtml(zustand) {
  const T = TEXTE.pass;
  const jetzt = Date.now();
  const a = sichtbarerPass(zustand, jetzt); // ab 0.56.0: auch in der Abholfrist (a.frist > 0)
  const kopf = `<div class="pass-kopf" data-pass="${esc(a?.pass.id || '')}"><span class="pass-banner">${SYMBOLE.passBanner}<h2 class="pass-titel">${esc(T.titelPass?.[a?.pass.id] || T.titel)}</h2></span>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>`;
  if (!a) return kopf;
  const f = passFortschritt(a.pass, a.stand);
  const { tage, stunden: std } = restZeit(passRest(zustand, jetzt) * 1000);
  const tempoRest = passTempoRest(zustand, jetzt);
  const blase = Z.passBlaseOffen
    ? `<span class="pass-blase"><b>${esc(T.quellenTitel)}</b>${T.quellen(a.pass.xp).map((z) => `<span>${esc(z)}</span>`).join('')}</span>` : '';
  const stufen = a.pass.stufen.map((b, i) => {
    const st = stufeStatus(a.pass, a.stand, i);
    const bel = passBelohnung(b);
    const knopf = st === 'bereit' ? esc(T.abholen) : st === 'abgeholt' ? esc(T.abgeholt) : '';
    // ab 0.26.0 (Wunsch Lukas): Belohnungsbahn – Felder im Zickzack links/rechts, Raute mit Nummer auf der Schiene in der Mitte
    const marke = st === 'gesperrt' ? `<span class="pass-marke">${SYMBOLE.passSchloss}</span>`
      : st === 'abgeholt' ? `<span class="pass-marke">${SYMBOLE.passHaken}</span>` : '';
    return `<div class="pass-zeile" data-seite="${i % 2 ? 'rechts' : 'links'}" data-status="${st}">
      <span class="pass-raute">${SYMBOLE.passRaute}<span class="pass-nr">${i + 1}</span></span>
      <button class="pass-stufe" data-status="${st}" data-belohnung="${esc(b.art)}" ${bel.seltenheit ? `data-seltenheit="${esc(bel.seltenheit)}"` : ''} data-pass-stufe="${i}" ${st === 'bereit' ? '' : 'disabled'}
        aria-label="${esc(`${T.stufe(i + 1)}: ${bel.text}`)}">
        ${SYMBOLE.passFeld}
        <span class="pass-belohnung-bild">${bel.bild}</span>
        <span class="pass-belohnung-text">${esc(bel.text)}</span>
        ${knopf && st === 'bereit' ? `<span class="pass-status">${knopf}</span>` : ''}${marke}</button></div>`;
  }).join('');
  return `${kopf}
    <div class="pass-endet">${SYMBOLE.uhr}<span>${esc(a.frist ? T.abholenNoch(tage, std) : T.endetIn(tage, std))}</span></div>
    <button class="pass-fortschritt" data-pass-balken aria-expanded="${Z.passBlaseOffen}">
      <span class="pass-stufe-jetzt">${esc(T.stufe(f.stufe))}</span>
      <span class="pass-balken"><i style="width:${prozent(f.anteil, 1)}%"></i>
        <span class="pass-balken-text">${esc(f.fertig ? T.alles : T.stand(zahl(Math.floor(f.xp)), zahl(f.noetig)))}</span></span>
      ${blase}
    </button>
    ${tempoRest > 0 ? `<div class="pass-tempo-zeile">${SYMBOLE.tempoKnopf}<span>${esc(T.tempoLaeuft(passTempoFaktor(zustand, jetzt), tempoRest))}</span></div>` : ''}
    <div class="pass-liste">${stufen}</div>
    ${bonusHtml(a.pass, a.stand)}`;
}

// ab 0.80.0 (Wunsch Lukas): Bonusstufen unter der letzten Stufe – Balken bis zur nächsten, alle offenen auf einmal abholen
function bonusHtml(pass, s) {
  const T = TEXTE.pass;
  const b = passBonus(pass, s);
  if (!b) return '';
  const bereit = b.offen > 0;
  return `<div class="pass-bonus" data-status="${bereit ? 'bereit' : 'gesperrt'}">
      <h3 class="pass-bonus-titel">${SYMBOLE.segen}<span>${esc(T.bonusTitel)}</span></h3>
      <p class="pass-bonus-info">${esc(T.bonusInfo(pass.bonus.segen))}</p>
      <span class="pass-balken"><i style="width:${prozent(b.anteil, 1)}%"></i>
        <span class="pass-balken-text">${esc(T.stand(zahl(Math.floor(b.xp)), zahl(b.noetig)))}</span></span>
      ${bereit
    ? `<button class="pass-bonus-knopf" data-pass-bonus>${esc(T.bonusAbholen(b.offen, b.segen))}</button>`
    : `<p class="pass-bonus-info">${esc(T.bonusNaechste(b.naechsterSegen))}</p>`}
    </div>`;
}
