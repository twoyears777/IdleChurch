// ANSICHT: Prestige-Fenster und Seite „Neuer Durchlauf“ (Prüfungen, Gaben, Ministry-Auswahl).
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { REGELN } from '../../inhalte/regeln.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { aussehenFuer, SYMBOLE, PRUEFUNG_SYMBOLE } from '../../../design/aussehen.js';
import { gebaeudeSvg } from '../../../design/gebaeude.js';
import { ministryLookStufe } from '../../logik/formeln.js';
import { kannPrestige, prestigeFortschritt, prestigeSegen, auswahlEmpfehlung } from '../../logik/spiel.js';
import { anzahlPlaetze, verfuegbareMinistries } from '../../logik/plaetze.js';
import { josuaWerte, josuaLevel, josuaRest, JOSUA } from '../../logik/josua.js';
import { pruefungFuer, pruefungenPruefen, gabeFuer, gabeStaerke, aktiveGaben, gleichtAus, auswahlTauschen, prestigeKartenPlus } from '../../logik/pruefungen.js';
import { zahl, esc } from '../format.js';
import { fenster, kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

export function prestigeOeffnen(ebene, zustand, aktionen) {
  fenster(ebene, 'prestige', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// ---------- Neuer Durchlauf (ab 0.35.0, Wunsch Lukas): Ministries nach dem Prestige selbst wählen ----------
// Öffnet main.js, solange lauf.auswahl.offen ist (nach der Prestige-Belohnung, auch nach dem Neuladen). Kein Schließen-Knopf:
// die Seite geht nur über „Los geht's!“ zu. Zwei Ministries antippen = tauschen (js/logik/pruefungen.js → auswahlTauschen).
let auswahlPlan = null; // ids Platz 1, 2, … (noch nicht übernommen)

let auswahlMarkiert = null; // zuerst angetipptes Ministry

let auswahlFuer = null; // Prestige-Nr., zu der der Plan gehört (öffnet ein anderes Fenster dazwischen, bleibt der Plan)

export function auswahlOeffnen(ebene, zustand, aktionen) {
  if (auswahlFuer !== zustand.dauerhaft.prestige) auswahlPlan = [...(zustand.lauf.plaetze || [])];
  auswahlFuer = zustand.dauerhaft.prestige;
  auswahlMarkiert = null;
  fenster(ebene, 'auswahl', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// Plan, der zur aktuellen Auswahl passt (sonst die Plätze aus dem Spielstand)
function auswahlPlanFuer(zustand) {
  const topf = verfuegbareMinistries(MINISTRIES, zustand.dauerhaft).map((m) => m.id);
  const n = anzahlPlaetze(verfuegbareMinistries(MINISTRIES, zustand.dauerhaft));
  const ok = Array.isArray(auswahlPlan) && auswahlPlan.length === n && new Set(auswahlPlan).size === n && auswahlPlan.every((id) => topf.includes(id));
  if (!ok) auswahlPlan = [...(zustand.lauf.plaetze || [])];
  return { plan: auswahlPlan, topf };
}

export function auswahlKlick(e, aktionen) {
  const z = Z.letzterZustand;
  if (!z) return false;
  const { plan, topf } = auswahlPlanFuer(z);
  const zeile = e.target.closest('[data-auswahl-id]');
  if (zeile) {
    const id = zeile.dataset.auswahlId;
    if (!auswahlMarkiert) auswahlMarkiert = id;
    else if (auswahlMarkiert === id) auswahlMarkiert = null;
    else { auswahlPlan = auswahlTauschen(plan, topf, auswahlMarkiert, id); auswahlMarkiert = null; }
    kartenAktualisieren(z);
    return true;
  }
  if (e.target.closest('[data-auswahl-empfohlen]')) {
    auswahlPlan = auswahlEmpfehlung(z, MINISTRIES);
    auswahlMarkiert = null;
    kartenAktualisieren(z);
    return true;
  }
  const wu = e.target.closest('[data-pruefung-wuerfeln]');
  if (wu && !wu.disabled) { aktionen.pruefungWuerfeln(Number(wu.dataset.pruefungWuerfeln)); return true; }
  const st = e.target.closest('[data-pruefung-streichen]');
  if (st && !st.disabled) { aktionen.pruefungStreichen(Number(st.dataset.pruefungStreichen)); return true; }
  if (e.target.closest('[data-auswahl-los]')) { aktionen.auswahlBestaetigen([...plan]); return true; }
  return false;
}

// Eine Prüfung als Zeile; knoepfe = Josua-Knöpfe (neu würfeln/streichen) oder ''
function pruefungZeile(id, plan, knoepfe = '') {
  const T = TEXTE.pruefungen;
  const p = pruefungFuer(id);
  if (!p) return '';
  const gegen = MINISTRIES.find((m) => m.id === p.gegen);
  const dabei = plan ? plan.includes(p.gegen) : false;
  const gegenText = gegen ? `<span class="pruefung-gegen${dabei ? ' dabei' : ''}">${dabei ? SYMBOLE.fertig + ' ' : ''}${esc(T.gegen(gegen.name))}</span>` : '';
  return `<div class="zeile pruefung-zeile"><span class="z-symbol">${PRUEFUNG_SYMBOLE[p.art] || ''}</span>
    <div class="z-text"><b>${esc(T.namen[id] || id)}</b><span>${esc(T.wirkung(p))}</span>${plan ? gegenText : ''}</div>${knoepfe}</div>`;
}

// Gabe eines Ministrys als kurzer Text (Stärke auf dem aktuellen Karten-Level)
export function gabeText(zustand, id) {
  const g = gabeFuer(id);
  return g ? TEXTE.pruefungen.gabe(g, gabeStaerke(g, zustand.dauerhaft.karten[id]?.level)) : '';
}

export function auswahlHtml(zustand) {
  const T = TEXTE.pruefungen;
  const { plan, topf } = auswahlPlanFuer(zustand);
  const ids = pruefungenPruefen(zustand.lauf.pruefungen);
  const josua = JOSUA && josuaLevel(zustand) > 0;
  const rest = josua ? josuaRest(zustand) : { neuWuerfeln: 0, streichen: 0 };
  const knoepfe = (i) => (josua ? `<span class="pruefung-knoepfe">
      <button class="pruefung-knopf" data-pruefung-wuerfeln="${i}" ${rest.neuWuerfeln > 0 ? '' : 'disabled'}>${SYMBOLE.reroll} ${esc(T.wuerfeln)}</button>
      ${josuaWerte(josuaLevel(zustand)).streichen ? `<button class="pruefung-knopf" data-pruefung-streichen="${i}" ${rest.streichen > 0 ? '' : 'disabled'}>${SYMBOLE.schliessen} ${esc(T.streichen)}</button>` : ''}</span>` : '');
  const pruefungen = ids.length ? ids.map((id, i) => pruefungZeile(id, plan, knoepfe(i))).join('')
    : `<p class="auswahl-hinweis">${esc(T.keine)}</p>`;
  const josuaZeile = josua && ids.length ? `<p class="auswahl-hinweis">${esc(T.josuaRest(JOSUA.name, rest.neuWuerfeln, josuaWerte(josuaLevel(zustand)).streichen ? rest.streichen : 0))}</p>` : '';
  const zeile = (id, nr) => {
    const m = MINISTRIES.find((x) => x.id === id);
    if (!m) return '';
    const a = aussehenFuer(id);
    const level = zustand.dauerhaft.karten[id]?.level || 1;
    const aus = gleichtAus(id, ids).map((pid) => T.namen[pid] || pid);
    const markiert = auswahlMarkiert === id;
    return `<button class="zeile auswahl-zeile${markiert ? ' markiert' : ''}${aus.length ? ' gleicht' : ''}${nr ? '' : ' reserve'}" style="--farbe:${a.dach}"
        data-auswahl-id="${esc(id)}" aria-pressed="${markiert}">
      <span class="auswahl-platz">${nr ? esc(String(nr)) : '–'}</span>
      <span class="auswahl-bild">${gebaeudeSvg(a, true, ministryLookStufe(level)?.datei ?? null)}</span>
      <div class="z-text"><b>${esc(m.name)} <small>${esc(TEXTE.sammlung.level(level))}</small></b><span>${esc(gabeText(zustand, id))}</span>
        ${aus.length ? `<span class="auswahl-gleicht">${SYMBOLE.fertig} ${esc(T.gleichtAus(aus.join(', ')))}</span>` : ''}</div></button>`;
  };
  // Platz 1 steht in der Spielwelt unten – deshalb hier auch unten (höchster Platz oben)
  const plaetze = plan.map((id, i) => ({ id, nr: i + 1 })).reverse().map((e) => zeile(e.id, e.nr)).join('');
  const reserve = topf.filter((id) => !plan.includes(id));
  const markiertName = auswahlMarkiert ? MINISTRIES.find((m) => m.id === auswahlMarkiert)?.name : '';
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.prestige} ${esc(T.titel)}</h2></div>
    <div class="karte-unter">${esc(TEXTE.prestige.bisher(zustand.dauerhaft.prestige))}</div>
    <h3 class="abschnitt">${esc(T.pruefungenTitel)}</h3>
    ${pruefungen}${josuaZeile}
    <div class="auswahl-kopf"><h3 class="abschnitt">${esc(T.plaetzeTitel)}</h3>
      <button class="auswahl-empfohlen" data-auswahl-empfohlen>${esc(T.empfohlen)}</button></div>
    <p class="auswahl-hinweis" aria-live="polite">${esc(markiertName ? T.gewaehlt(markiertName) : T.erklaerung)}</p>
    <div class="auswahl-liste">${plaetze}</div>
    ${reserve.length ? `<h3 class="abschnitt">${esc(T.reserveTitel)}</h3><div class="auswahl-liste">${reserve.map((id) => zeile(id, 0)).join('')}</div>` : ''}
    <button class="segen-knopf prestige-knopf auswahl-los" data-auswahl-los>${esc(T.los)}</button>`;
}

// Im laufenden Durchlauf (Prestige-Fenster): Prüfungen und Gaben, die gerade wirken
function laufPruefungenHtml(zustand) {
  const T = TEXTE.pruefungen;
  const ids = pruefungenPruefen(zustand.lauf.pruefungen);
  const gaben = aktiveGaben(zustand);
  const gabenHtml = gaben.length ? gaben.map((g) => {
    const m = MINISTRIES.find((x) => x.id === g.id);
    return `<div class="zeile pruefung-zeile gabe-zeile"><span class="z-symbol">${PRUEFUNG_SYMBOLE[g.gabe.art] || ''}</span>
      <div class="z-text"><b>${esc(m?.name || g.id)}</b><span>${esc(T.gabe(g.gabe, g.staerke))}</span></div></div>`;
  }).join('') : `<p class="auswahl-hinweis">${esc(T.keineGaben)}</p>`;
  return `<h3 class="abschnitt">${esc(T.pruefungenTitel)}</h3>
    ${ids.length ? ids.map((id) => pruefungZeile(id, null)).join('') : `<p class="auswahl-hinweis">${esc(T.keine)}</p>`}
    <h3 class="abschnitt">${esc(T.gabenTitel)}</h3>${gabenHtml}`;
}

export function prestigeHtml(zustand) {
  const T = TEXTE.prestige;
  const geht = kannPrestige(zustand);
  const f = prestigeFortschritt(zustand);
  const knopf = geht
    ? `<button class="segen-knopf prestige-knopf" data-prestige>${esc(T.knopf)}</button>`
    : `<div class="zeile"><div class="z-text"><b>${esc(T.bedingung(f.platz, f.ziel))}</b></div>
        <span class="sz-wert">${zahl(Math.min(f.stufe, f.ziel))}/${zahl(f.ziel)}</span></div>`;
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.prestige} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="karte-unter">${esc(T.bisher(zustand.dauerhaft.prestige))}</div>
    <p class="prestige-text">${esc(T.text(anzahlPlaetze()))}</p>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.segen}</span>
      <div class="z-text"><b>${esc(T.bekommst)}</b></div>
      <span class="sz-wert">${SYMBOLE.segen} +${zahl(prestigeSegen(zustand))}</span></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.karten}</span>
      <div class="z-text"><b>${esc(T.bekommst)}</b></div>
      <span class="sz-wert">${esc(T.karten(REGELN.prestigeKarten + prestigeKartenPlus(zustand)))}</span></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.zuruecksetzen}</span>
      <div class="z-text"><b>${esc(T.zurueckgesetzt)}</b><span>${esc(T.zurueckgesetztWas)}</span></div></div>
    <div class="zeile"><span class="z-symbol">${SYMBOLE.karten}</span>
      <div class="z-text"><b>${esc(T.bleibt)}</b><span>${esc(T.bleibtWas)}</span></div></div>
    ${knopf}
    ${laufPruefungenHtml(zustand)}`;
}
