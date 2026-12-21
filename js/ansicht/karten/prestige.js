// ANSICHT: Prestige-Fenster und Seite „Neuer Durchlauf“ (Prüfungen, Gaben, Ministry-Auswahl).
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../../inhalte/texte.js';
import { REGELN } from '../../inhalte/regeln.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { aussehenFuer, SYMBOLE, PRUEFUNG_SYMBOLE, kartenBildCharakter, mitarbeiterAussehen, truheBild } from '../../../design/aussehen.js';
import { gebaeudeSvg } from '../../../design/gebaeude.js';
import { ministryLookStufe, mitarbeiterBoni } from '../../logik/formeln.js';
import { kannPrestige, prestigeFortschritt, prestigeSegen, prestigeKartenAnzahl, prestigeBonus, auswahlEmpfehlung, auswahlOrdnen } from '../../logik/spiel.js';
import { anzahlPlaetze, verfuegbareMinistries } from '../../logik/plaetze.js';
import { josuaWerte, josuaLevel, josuaRest, JOSUA } from '../../logik/josua.js';
import { pruefungFuer, pruefungenPruefen, gabeFuer, gabeStaerke, gleichtAus, auswahlUmschalten, aktiveGaben, gabeAktiv } from '../../logik/pruefungen.js';
import { zahl, esc } from '../format.js';
import { charakterFuer } from '../../inhalte/mitarbeiter/index.js';
import { besitzCharaktere, charakterEmpfehlung, charakterUmschalten, charakterAuswahlPruefen, auswahlAnzahl, auswahlSortieren, sortierungLesen } from '../../logik/charakterauswahl.js'; // ab 0.38.0
import { bonusGesamt, malusGesamt } from '../../logik/bonusmalus.js'; // ab 0.40.1
import { charakterZeilen } from './kartendetail.js'; // ab 0.40.2
import { offeneMeilensteine, naechsterMeilenstein } from '../../logik/meilensteine.js'; // ab 0.67.0
import { vorlagenLesen, vorlageAnwenden, platzReihenfolge } from '../../logik/vorlagen.js'; // ab 1.4.0, platzReihenfolge ab 1.4.1
import { fenster, kartenAktualisieren } from './fenster.js';
import { Z } from './zustand.js';

// ab 0.40.1: „Aktueller Bonus“/„Aktueller Malus“ aufgeklappt? (beim Öffnen des Fensters zu)
const offen = { bonus: false, malus: false };

export function prestigeOeffnen(ebene, zustand, aktionen) {
  offen.bonus = false;
  offen.malus = false;
  fenster(ebene, 'prestige', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// ---------- Neuer Durchlauf (ab 0.35.0, Wunsch Lukas): Ministries nach dem Prestige selbst wählen ----------
// Öffnet main.js, solange lauf.auswahl.offen ist (nach der Prestige-Belohnung, auch nach dem Neuladen). Kein Schließen-Knopf:
// die Seite geht nur über „Los geht's!“ zu. Ab 0.48.0 (Wunsch Lukas) Ministries per Haken wie die Charaktere
// (js/logik/pruefungen.js → auswahlUmschalten); die Plätze verteilt auswahlOrdnen (spiel.js), Regel wie „Empfohlen“.
let auswahlPlan = null; // gewählte Ministry-ids (noch nicht übernommen, höchstens so viele wie Plätze)

// ab 0.48.0 (Wunsch Lukas): Sortierung der beiden Listen ('standard' | 'level' | 'seltenheit'); ab 0.49.0 dauerhaft im
// Spielstand (dauerhaft.auswahlSortierung, setzt main.js → aktionen.auswahlSortieren)
const sortierung = (zustand) => sortierungLesen(zustand.dauerhaft.auswahlSortierung);

let auswahlFuer = null; // Prestige-Nr., zu der der Plan gehört (öffnet ein anderes Fenster dazwischen, bleibt der Plan)

// ab 0.38.0 (Wunsch Lukas): gewählte Charaktere (noch nicht übernommen); Start = Vorschlag aus dem Spielstand
let auswahlChars = null;

// ab 1.4.0 (Wunsch Lukas): Vorlagen – bearbeiten = Knöpfe Umbenennen/Überschreiben/Löschen zeigen, form = 'neu' | Nr. der
// Vorlage, die umbenannt wird | null, loeschen = Nr. mit offener Rückfrage, hinweis = Meldung nach Laden/Speichern
const vz = { bearbeiten: false, form: null, loeschen: -1, hinweis: '' };
// ab 1.4.1 (Hotfix): Platz-Reihenfolge aus der geladenen Vorlage; gilt, solange genau diese Ministries gewählt sind
let auswahlFest = null;

// Plätze 1, 2, … der gewählten Ministries: wie in der geladenen Vorlage, sonst automatisch (auswahlOrdnen)
function geordnetFuer(zustand, plan) {
  return platzReihenfolge(auswahlFest, plan, () => auswahlOrdnen(zustand, MINISTRIES, plan));
}

export function auswahlOeffnen(ebene, zustand, aktionen) {
  if (auswahlFuer !== zustand.dauerhaft.prestige) {
    auswahlPlan = [...(zustand.lauf.plaetze || [])];
    auswahlChars = Array.isArray(zustand.lauf.charaktere) ? [...zustand.lauf.charaktere] : charakterEmpfehlung(zustand, auswahlPlan);
    Object.assign(vz, { bearbeiten: false, form: null, loeschen: -1, hinweis: '' });
    auswahlFest = null;
  }
  auswahlFuer = zustand.dauerhaft.prestige;
  fenster(ebene, 'auswahl', null, '', aktionen);
  kartenAktualisieren(zustand);
}

// Auswahl, die zum Spielstand passt (sonst die Plätze aus dem Spielstand). plan = gewählte ids, n = Anzahl Plätze
function auswahlPlanFuer(zustand) {
  const topf = verfuegbareMinistries(MINISTRIES, zustand.dauerhaft).map((m) => m.id);
  const n = anzahlPlaetze(verfuegbareMinistries(MINISTRIES, zustand.dauerhaft));
  const ok = Array.isArray(auswahlPlan) && auswahlPlan.length <= n && new Set(auswahlPlan).size === auswahlPlan.length
    && auswahlPlan.every((id) => topf.includes(id));
  if (!ok) auswahlPlan = [...(zustand.lauf.plaetze || [])];
  return { plan: auswahlPlan, topf, n };
}

export function auswahlKlick(e, aktionen) {
  const z = Z.letzterZustand;
  if (!z) return false;
  const { plan, topf, n } = auswahlPlanFuer(z);
  const zeile = e.target.closest('[data-auswahl-id]');
  if (zeile) { auswahlPlan = auswahlUmschalten(plan, topf, zeile.dataset.auswahlId, n); kartenAktualisieren(z); return true; }
  if (e.target.closest('[data-auswahl-empfohlen]')) { auswahlPlan = auswahlEmpfehlung(z, MINISTRIES); kartenAktualisieren(z); return true; }
  const so = e.target.closest('[data-sortieren]'); // ab 0.48.0: Liste sortieren
  if (so) { aktionen.auswahlSortieren(so.dataset.sortieren, so.dataset.art); return true; }
  const ch = e.target.closest('[data-auswahl-charakter]'); // ab 0.38.0: Charakter an/aus
  if (ch) { auswahlChars = charakterUmschalten(charsFuer(z), ch.dataset.auswahlCharakter, besitzCharaktere(z)); kartenAktualisieren(z); return true; }
  if (e.target.closest('[data-charaktere-empfohlen]')) { auswahlChars = charakterEmpfehlung(z, plan); kartenAktualisieren(z); return true; }
  const wu = e.target.closest('[data-pruefung-wuerfeln]');
  if (wu && !wu.disabled) { aktionen.pruefungWuerfeln(Number(wu.dataset.pruefungWuerfeln)); return true; }
  const st = e.target.closest('[data-pruefung-streichen]');
  if (st && !st.disabled) { aktionen.pruefungStreichen(Number(st.dataset.pruefungStreichen)); return true; }
  const ma = e.target.closest('[data-pruefung-mauern]'); // ab 0.88.1, Josua „Die Mauern fallen“
  if (ma && !ma.disabled) { aktionen.pruefungMauern(Number(ma.dataset.pruefungMauern)); return true; }
  if (vorlageKlick(e, z, aktionen)) return true; // ab 1.4.0
  const los = e.target.closest('[data-auswahl-los]');
  if (los && !los.disabled) { aktionen.auswahlBestaetigen(geordnetFuer(z, plan), [...charsFuer(z)]); return true; }
  return false;
}

// ---------- Vorlagen (ab 1.4.0, Wunsch Lukas: Ministry-Charakter-Kombis speichern, mehrere, mit Namen) ----------
function vorlageKlick(e, z, aktionen) {
  const T = TEXTE.pruefungen.vorlagen;
  const nr = (el, feld) => Number(el.dataset[feld]);
  const la = e.target.closest('[data-vorlage-laden]');
  if (la) {
    const v = vorlagenLesen(z.dauerhaft.vorlagen)[nr(la, 'vorlageLaden')];
    const { topf, n } = auswahlPlanFuer(z);
    const r = vorlageAnwenden(v, topf, n, besitzCharaktere(z));
    if (!r) return true;
    auswahlPlan = r.ministries;
    auswahlFest = v.reihenfolge ? [...r.ministries] : null; // ab 1.4.1: Plätze wie gespeichert
    auswahlChars = r.charaktere;
    vz.hinweis = r.fehlen ? T.fehlen(v.name, r.fehlen) : T.geladen(v.name);
    kartenAktualisieren(z);
    return true;
  }
  if (e.target.closest('[data-vorlage-neu]')) { Object.assign(vz, { form: 'neu', loeschen: -1, hinweis: '' }); kartenAktualisieren(z); return true; }
  if (e.target.closest('[data-vorlage-bearbeiten]')) { Object.assign(vz, { bearbeiten: !vz.bearbeiten, form: null, loeschen: -1, hinweis: '' }); kartenAktualisieren(z); return true; }
  if (e.target.closest('[data-vorlage-abbrechen]')) { vz.form = null; kartenAktualisieren(z); return true; }
  const um = e.target.closest('[data-vorlage-umbenennen]');
  if (um) { Object.assign(vz, { form: nr(um, 'vorlageUmbenennen'), loeschen: -1 }); kartenAktualisieren(z); return true; }
  const ue = e.target.closest('[data-vorlage-ueberschreiben]');
  if (ue) {
    const i = nr(ue, 'vorlageUeberschreiben');
    const name = vorlagenLesen(z.dauerhaft.vorlagen)[i]?.name;
    vz.loeschen = -1;
    vz.hinweis = aktionen.vorlageSpeichern(undefined, geordnetFuer(z, auswahlPlanFuer(z).plan), [...charsFuer(z)], i) ? T.gespeichert(name) : '';
    kartenAktualisieren(z);
    return true;
  }
  const lo = e.target.closest('[data-vorlage-loeschen]');
  if (lo) {
    const i = nr(lo, 'vorlageLoeschen');
    if (vz.loeschen !== i) { vz.loeschen = i; kartenAktualisieren(z); return true; } // erst nachfragen (Vorschlag Claude)
    vz.loeschen = -1;
    aktionen.vorlageLoeschen(i);
    if (!vorlagenLesen(z.dauerhaft.vorlagen).length) vz.bearbeiten = false;
    kartenAktualisieren(z);
    return true;
  }
  return false;
}

// Formular „Name der Vorlage“ abgeschickt (Eingabetaste oder „Speichern“); fenster.js ruft das beim submit. true = erledigt
export function vorlageAbschicken(e, aktionen) {
  const form = e.target.closest('[data-vorlage-form]');
  const z = Z.letzterZustand;
  if (!form || !z) return false;
  e.preventDefault();
  const name = form.elements['vorlage-name']?.value ?? '';
  const T = TEXTE.pruefungen.vorlagen;
  const ok = vz.form === 'neu' ? aktionen.vorlageSpeichern(name, geordnetFuer(z, auswahlPlanFuer(z).plan), [...charsFuer(z)])
    : aktionen.vorlageUmbenennen(vz.form, name);
  if (ok) {
    document.activeElement?.blur?.(); // Tastatur zu
    vz.hinweis = vz.form === 'neu' ? T.gespeichert(name.replace(/\s+/g, ' ').trim()) : '';
    vz.form = null;
  }
  kartenAktualisieren(z);
  return true;
}

function vorlagenHtml(zustand) {
  const T = TEXTE.pruefungen.vorlagen;
  const liste = vorlagenLesen(zustand.dauerhaft.vorlagen);
  const max = REGELN.vorlagenMax;
  if (!liste.length) vz.bearbeiten = false;
  const formHtml = (wert) => `<form class="vorlage-form" data-vorlage-form>
      <input class="spitzname-feld" name="vorlage-name" type="text" value="${esc(wert)}" maxlength="${REGELN.vorlageNameMax}"
        placeholder="${esc(T.platzhalter)}" aria-label="${esc(T.platzhalter)}" autocomplete="off" spellcheck="false" enterkeyhint="done">
      <span class="vorlage-form-knoepfe"><button type="submit" class="auswahl-empfohlen">${esc(T.ok)}</button>
      <button type="button" class="auswahl-sort" data-vorlage-abbrechen>${esc(T.abbrechen)}</button></span></form>`;
  const info = (v) => T.inhalt(v.ministries.length, v.charaktere.length);
  const eintrag = (v, i) => {
    if (vz.form === i) return `<div class="zeile vorlage-zeile">${formHtml(v.name)}</div>`;
    if (!vz.bearbeiten) {
      return `<button class="zeile vorlage-knopf" data-vorlage-laden="${i}"><b>${esc(v.name)}</b>
        <span>${esc(T.anzahlMinistries(v.ministries.length))}</span><span>${esc(T.anzahlCharaktere(v.charaktere.length))}</span></button>`;
    }
    const frage = vz.loeschen === i;
    return `<div class="zeile vorlage-zeile"><div class="z-text"><b>${esc(v.name)}</b><span>${esc(info(v))}</span></div>
      <span class="vorlage-aktionen"><button class="auswahl-sort" data-vorlage-umbenennen="${i}">${esc(T.umbenennen)}</button>
      <button class="auswahl-sort vorlage-loeschen${frage ? ' an' : ''}" data-vorlage-loeschen="${i}">${esc(frage ? T.loeschenFrage : T.loeschen)}</button>
      <button class="auswahl-sort" data-vorlage-ueberschreiben="${i}">${esc(T.ueberschreiben)}</button></span></div>`;
  };
  const knoepfe = `<span class="vorlage-kopf-knoepfe">
      ${liste.length < max && !vz.bearbeiten ? `<button class="auswahl-empfohlen" data-vorlage-neu>${esc(T.speichern)}</button>` : ''}
      ${liste.length ? `<button class="auswahl-empfohlen${vz.bearbeiten ? ' an' : ''}" data-vorlage-bearbeiten aria-pressed="${vz.bearbeiten}">${esc(vz.bearbeiten ? T.fertig : T.bearbeiten)}</button>` : ''}</span>`;
  const hinweis = vz.hinweis ? vz.hinweis : liste.length >= max && !vz.bearbeiten ? T.voll(max) : !liste.length && vz.form !== 'neu' ? T.leer : '';
  return `<div class="auswahl-kopf"><h3 class="abschnitt vorlagen-titel">${esc(T.titel(liste.length, max))}</h3>${knoepfe}</div>
    ${liste.length ? '' : `<p class="auswahl-hinweis">${esc(T.erklaerung)}</p>`}
    <div class="vorlagen-liste${vz.bearbeiten ? ' bearbeiten' : ''}">${liste.map(eintrag).join('')}</div>
    ${vz.form === 'neu' && liste.length < max ? `<div class="zeile vorlage-zeile">${formHtml('')}</div>` : ''}
    <p class="auswahl-hinweis vorlage-hinweis" aria-live="polite">${esc(hinweis)}</p>`;
}

// ab 0.38.0: Charakter-Auswahl, die zum Spielstand passt (nur Charaktere, die man hat, höchstens auswahlAnzahl)
function charsFuer(zustand) {
  const besitz = besitzCharaktere(zustand);
  if (!Array.isArray(auswahlChars)) auswahlChars = charakterEmpfehlung(zustand, auswahlPlan || zustand.lauf.plaetze || []);
  auswahlChars = auswahlChars.filter((id) => besitz.includes(id)).slice(0, auswahlAnzahl());
  return auswahlChars;
}

// ab 0.45.0 (Wunsch Lukas): Wirkung eines Charakters (Werte wie auf seiner Karte) – gleich im Prestige-Fenster und auf „Neuer Durchlauf“
function charakterWirkung(zustand, c) {
  if (c.ministry) {
    const j = mitarbeiterBoni(zustand.dauerhaft.mitarbeiter[c.id]?.level || REGELN.mitarbeiterStartLevel);
    const ministry = MINISTRIES.find((m) => m.id === c.ministry)?.name || c.ministry;
    return `<span class="bm-wert">${esc(TEXTE.prestige.charWirkung(ministry, j.ertrag, j.geschwindigkeit))}</span>`;
  }
  return charakterZeilen(c, zustand).map(([n, w]) => `<span class="bm-wert">${esc(n)}: <b>${w}</b></span>`).join('');
}

// ab 0.48.0 (Wunsch Lukas): Knöpfe „Sortieren: Standard · Level · Seltenheit“ über einer Liste
function sortierZeile(zustand, liste) {
  const T = TEXTE.pruefungen;
  const jetzt = sortierung(zustand)[liste];
  const knopf = (art) => `<button class="auswahl-sort${jetzt === art ? ' an' : ''}" data-sortieren="${liste}" data-art="${art}"
      aria-pressed="${jetzt === art}">${esc(T.sortierung[art])}</button>`;
  return `<div class="auswahl-sortieren"><span>${esc(T.sortieren)}</span>${['standard', 'level', 'seltenheit'].map(knopf).join('')}</div>`;
}

// ab 0.38.0: Abschnitt „Deine Charaktere“; ab 0.45.0 (Wunsch Lukas, Variante B) als Liste wie die Ministries:
// Bild links, rechts Name, Fähigkeit und Wirkung; gewählte mit Haken
function charaktereHtml(zustand) {
  const T = TEXTE.pruefungen;
  const besitz = besitzCharaktere(zustand);
  if (!besitz.length) return '';
  const chars = charsFuer(zustand);
  const plan = auswahlPlan || zustand.lauf.plaetze || [];
  const soll = Math.min(auswahlAnzahl(), besitz.length);
  const zeile = (id) => {
    const c = charakterFuer(id);
    const dabei = chars.includes(id);
    const voll = !dabei && chars.length >= soll;
    const stufe = c.seltenheit || 'gewoehnlich';
    const level = zustand.dauerhaft.mitarbeiter[id]?.level || 1;
    const fehlt = c.ministry && !plan.includes(c.ministry) ? MINISTRIES.find((m) => m.id === c.ministry)?.name : '';
    return `<button class="zeile auswahl-zeile auswahl-charakter${dabei ? ' gewaehlt' : ''}${voll ? ' voll' : ''}${fehlt ? ' ruht' : ''}"
        data-auswahl-charakter="${esc(id)}" role="checkbox" aria-checked="${dabei}">
      <span class="ac-bild pr-figur selten-${esc(stufe)}" style="--farbe:${mitarbeiterAussehen(id).farbe}">${kartenBildCharakter(id, c.ministry, stufe, true)}</span>
      <div class="z-text"><b>${esc(c.name)} <small>${esc(TEXTE.sammlung.level(level))}</small></b>
        ${TEXTE.faehigkeiten?.[id] ? `<span>${esc(TEXTE.faehigkeiten[id])}</span>` : ''}${charakterWirkung(zustand, c)}
        ${fehlt ? `<span class="ac-ruht">${esc(T.charakterRuht(fehlt))}</span>` : ''}</div>
      <span class="ac-haken${dabei ? '' : ' leer'}" aria-hidden="true">${dabei ? SYMBOLE.fertig : ''}</span></button>`;
  };
  return `<div class="auswahl-kopf"><h3 class="abschnitt">${esc(T.charaktereTitel(chars.length, soll))}</h3>
      <button class="auswahl-empfohlen" data-charaktere-empfohlen>${esc(T.empfohlen)}</button></div>
    <p class="auswahl-hinweis">${esc(T.charaktereErklaerung(soll))}</p>
    ${sortierZeile(zustand, 'charaktere')}
    <div class="auswahl-liste auswahl-charaktere">${auswahlSortieren(besitz, sortierung(zustand).charaktere,
    (id) => zustand.dauerhaft.mitarbeiter[id]?.level, (id) => charakterFuer(id)?.seltenheit).map(zeile).join('')}</div>`;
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
  const { plan, topf, n } = auswahlPlanFuer(zustand);
  const ids = pruefungenPruefen(zustand.lauf.pruefungen);
  const josua = JOSUA && josuaLevel(zustand) > 0;
  const rest = josua ? josuaRest(zustand) : { neuWuerfeln: 0, streichen: 0, mauern: 0 };
  const jw = josua ? josuaWerte(josuaLevel(zustand)) : { streichen: 0, mauern: 0 };
  const knoepfe = (i) => (josua ? `<span class="pruefung-knoepfe">
      <button class="pruefung-knopf" data-pruefung-wuerfeln="${i}" ${rest.neuWuerfeln > 0 ? '' : 'disabled'}>${SYMBOLE.reroll} ${esc(T.wuerfeln)}</button>
      ${josuaWerte(josuaLevel(zustand)).streichen ? `<button class="pruefung-knopf" data-pruefung-streichen="${i}" ${rest.streichen > 0 ? '' : 'disabled'}>${SYMBOLE.schliessen} ${esc(T.streichen)}</button>` : ''}
      ${jw.mauern ? `<button class="pruefung-knopf" data-pruefung-mauern="${i}" ${rest.mauern > 0 ? '' : 'disabled'}>${SYMBOLE.segen} ${esc(T.mauern(rest.mauernSegen))}</button>` : ''}</span>` : '');
  const pruefungen = ids.length ? ids.map((id, i) => pruefungZeile(id, plan, knoepfe(i))).join('')
    : `<p class="auswahl-hinweis">${esc(T.keine)}</p>`;
  const josuaZeile = josua && ids.length ? `<p class="auswahl-hinweis">${esc(T.josuaRest(JOSUA.name, rest.neuWuerfeln, jw.streichen ? rest.streichen : 0, jw.mauern ? rest.mauern : 0))}</p>` : '';
  // ab 0.48.0 (Wunsch Lukas): eine Liste mit Haken wie die Charaktere; Platz-Nummer = wohin das Ministry beim Start kommt
  const geordnet = geordnetFuer(zustand, plan); // ab 1.4.1: Plätze aus geladener Vorlage
  const level = (id) => zustand.dauerhaft.karten[id]?.level || 1;
  const zeile = (id) => {
    const m = MINISTRIES.find((x) => x.id === id);
    if (!m) return '';
    const a = aussehenFuer(id);
    const aus = gleichtAus(id, ids).map((pid) => T.namen[pid] || pid);
    const dabei = plan.includes(id);
    const voll = !dabei && plan.length >= n;
    const nr = geordnet.indexOf(id) + 1;
    return `<button class="zeile auswahl-zeile auswahl-ministry${dabei ? ' gewaehlt' : ''}${voll ? ' voll' : ''}${aus.length ? ' gleicht' : ''}" style="--farbe:${a.dach}"
        data-auswahl-id="${esc(id)}" role="checkbox" aria-checked="${dabei}">
      <span class="auswahl-platz${dabei ? '' : ' leer'}" ${dabei ? `aria-label="${esc(T.platz(nr))}"` : 'aria-hidden="true"'}>${dabei ? esc(String(nr)) : '–'}</span>
      <span class="auswahl-bild">${gebaeudeSvg(a, true, ministryLookStufe(level(id))?.datei ?? null)}</span>
      <div class="z-text"><b>${esc(m.name)} <small>${esc(TEXTE.sammlung.level(level(id)))}</small></b><span>${esc(gabeText(zustand, id))}</span>
        ${aus.length ? `<span class="auswahl-gleicht">${SYMBOLE.fertig} ${esc(T.gleichtAus(aus.join(', ')))}</span>` : ''}</div>
      <span class="ac-haken${dabei ? '' : ' leer'}" aria-hidden="true">${dabei ? SYMBOLE.fertig : ''}</span></button>`;
  };
  const liste = auswahlSortieren(topf, sortierung(zustand).ministries, level, (id) => MINISTRIES.find((m) => m.id === id)?.seltenheit);
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.prestige} ${esc(T.titel)}</h2></div>
    <div class="karte-unter">${esc(TEXTE.prestige.bisher(zustand.dauerhaft.prestige))}</div>
    <h3 class="abschnitt">${esc(T.pruefungenTitel)}</h3>
    ${pruefungen}${josuaZeile}
    ${vorlagenHtml(zustand)}
    <div class="auswahl-kopf"><h3 class="abschnitt">${esc(T.plaetzeTitel(plan.length, n))}</h3>
      <button class="auswahl-empfohlen" data-auswahl-empfohlen>${esc(T.empfohlen)}</button></div>
    <p class="auswahl-hinweis">${esc(T.erklaerung(n))}</p>
    ${sortierZeile(zustand, 'ministries')}
    <div class="auswahl-liste auswahl-ministries">${liste.map(zeile).join('')}</div>
    ${charaktereHtml(zustand)}
    ${losKnopf(zustand)}`;
}

// ab 0.38.0: „Los geht's!“ erst, wenn alle Charakter-Plätze belegt sind (sonst „Noch x Charaktere wählen“)
function losKnopf(zustand) {
  const T = TEXTE.pruefungen;
  const { plan, n } = auswahlPlanFuer(zustand);
  if (plan.length < n) return `<button class="segen-knopf prestige-knopf auswahl-los" data-auswahl-los disabled>${esc(T.nochMinistries(n - plan.length))}</button>`;
  const fehlt = charakterAuswahlPruefen(zustand, charsFuer(zustand)) ? 0
    : Math.max(0, Math.min(auswahlAnzahl(), besitzCharaktere(zustand).length) - charsFuer(zustand).length);
  return `<button class="segen-knopf prestige-knopf auswahl-los" data-auswahl-los ${fehlt ? 'disabled' : ''}>${esc(fehlt ? T.nochCharaktere(fehlt) : T.los)}</button>`;
}

// ---------- Prestige-Fenster (ab 0.39.0 neu geordnet, Wunsch Lukas: „übersichtlicher, Ebenen fürs Auge“) ----------
// Oben die Belohnung (groß) + Knopf, darunter klein „Weg/Bleibt“, unten ruhiger „Dein Durchlauf“
// (Ministries mit Gabe, gewählte Charaktere, Prüfungen).

// Belohnung: Segen und Karten als zwei große Kacheln, Bonus als Abzeichen, ohne Prestige-Stufe ein Fortschrittsbalken
function belohnungHtml(zustand, geht) {
  const T = TEXTE.prestige;
  const f = prestigeFortschritt(zustand);
  const kachel = (symbol, wert, name) => `<div class="pr-kachel"><span class="pr-symbol">${symbol}</span>
      <b class="pr-zahl">+${zahl(wert)}</b><span class="pr-name">${esc(name)}</span></div>`;
  // ab 0.38.0 (Feedback #2): Bonus fürs Weiterleveln des höchsten Platzes, sichtbar ab Erreichen der Prestige-Stufe
  const b = f.platz > 0 && f.stufe >= f.ziel ? prestigeBonus(zustand) : null;
  const bonus = b === null ? '' : `<div class="pr-bonus"><b>${SYMBOLE.prestige} ${esc(T.bonusWert(Math.round(b * 1000) / 10))}</b>
      <span>${esc(T.bonusText(f.ziel, REGELN.prestigeBonusProStufe * 100))}</span></div>`;
  const anteil = f.ziel > 0 ? Math.min(1, f.stufe / f.ziel) : 0;
  const fortschritt = geht ? '' : `<div class="pr-fortschritt"><div class="pr-fs-text"><b>${esc(T.bedingung(f.platz, f.ziel))}</b>
      <span>${zahl(Math.min(f.stufe, f.ziel))}/${zahl(f.ziel)}</span></div>
      <div class="balken"><div class="balken-fuellung" style="width:${Math.round(anteil * 100)}%"></div></div></div>`;
  return `<div class="pr-belohnung"><div class="pr-titel">${esc(T.belohnungTitel)}</div>
    <div class="pr-kacheln">${kachel(SYMBOLE.segen, prestigeSegen(zustand), T.segen)}${kachel(SYMBOLE.karten, prestigeKartenAnzahl(zustand), T.karten)}</div>
    ${bonus}${fortschritt}${meilensteinHtml(zustand)}</div>`;
}

// ab 0.67.0 (Wunsch Lukas): Meilenstein-Truhen – verpasste abholen (je ein Knopf), sonst Hinweis auf die nächste
function meilensteinHtml(zustand) {
  const T = TEXTE.prestige;
  const name = (id) => TEXTE.shop.truhen[id]?.name || id;
  const offen = offeneMeilensteine(zustand);
  if (offen.length) {
    return `<div class="pr-meilensteine">${offen.map((m) => `<button class="pr-meilenstein pr-abholen" data-meilenstein="${m.prestige}">
        <span class="pr-ms-bild">${truheBild(m.truhe)}</span><b>${esc(T.meilensteinAbholen(m.prestige, name(m.truhe)))}</b></button>`).join('')}</div>`;
  }
  const n = naechsterMeilenstein(zustand);
  return n ? `<div class="pr-meilensteine"><div class="pr-meilenstein"><span class="pr-ms-bild">${truheBild(n.truhe)}</span>
      <span>${esc(T.meilensteinNaechste(n.prestige, name(n.truhe)))}</span></div></div>` : '';
}

// Was passiert: zwei kleine Spalten „Weg“ / „Bleibt“ und ein Satz zur Auswahl danach
function wasPassiertHtml() {
  const T = TEXTE.prestige;
  return `<div class="pr-info">
    <div class="pr-spalte pr-weg"><b>${SYMBOLE.zuruecksetzen} ${esc(T.zurueckgesetzt)}</b><span>${esc(T.zurueckgesetztWas)}</span></div>
    <div class="pr-spalte pr-bleibt"><b>${SYMBOLE.fertig} ${esc(T.bleibt)}</b><span>${esc(T.bleibtWas)}</span></div>
    <p class="pr-hinweis">${esc(T.text(anzahlPlaetze()))}</p></div>`;
}

// ab 0.40.0 (Wunsch Lukas: direkter Vergleich), ab 0.40.1 neu: beide Felder gleich aufgebaut – oben nur die Gesamtwirkung
// (js/logik/bonusmalus.js), unten ein Knopf, der aufklappt, woher sie kommt (Bonus: Prestige, Gaben, Charaktere; Malus: Prüfungen).
export function prestigeKlick(e) {
  const k = e.target.closest('[data-bm-auf]');
  if (!k || !Z.letzterZustand) return false;
  offen[k.dataset.bmAuf] = !offen[k.dataset.bmAuf];
  kartenAktualisieren(Z.letzterZustand);
  return true;
}

function bonusMalusHtml(zustand) {
  const T = TEXTE.prestige;
  const name = (id) => MINISTRIES.find((m) => m.id === id)?.name || id;
  const eintrag = (symbol, titel, text, extra = '', klasse = '') => `<div class="bm-eintrag${klasse}"><span class="bm-symbol">${symbol}</span>
      <div class="bm-text"><b>${esc(titel)}</b><span>${esc(text)}</span>${extra}</div></div>`;
  const zeile = (symbol, text) => `<li><span class="bm-symbol">${symbol}</span><span>${esc(text)}</span></li>`;
  const teil = (titel, inhalt) => (inhalt ? `<div class="bm-unter">${esc(titel)}</div>${inhalt}` : '');
  const spalte = (art, bild, titel, gesamt, leer, woher, quellen) => `<div class="bm-spalte bm-${art}">
      <div class="bm-kopf"><span class="bm-kopf-bild">${bild}</span><b>${esc(titel)}</b></div>
      ${gesamt ? `<ul class="bm-gesamt">${gesamt}</ul>` : `<p class="bm-leer">${esc(leer)}</p>`}
      ${gesamt ? `<button class="bm-mehr" data-bm-auf="${art}" aria-expanded="${offen[art]}">${offen[art] ? SYMBOLE.aufgeklappt : SYMBOLE.zugeklappt} ${esc(offen[art] ? T.zuklappen : woher)}</button>` : ''}
      ${gesamt && offen[art] ? `<div class="bm-quellen">${quellen()}</div>` : ''}</div>`;
  // Bonus insgesamt
  const { liste, prestige } = bonusGesamt(zustand);
  const prozent = Math.round(prestige * 1000) / 10;
  const bonusZeilen = (prestige > 0 ? zeile(SYMBOLE.prestige, T.prestigeKurz(prozent)) : '')
    + liste.map((w) => zeile(PRUEFUNG_SYMBOLE[w.art] || '', TEXTE.pruefungen.gabeKurz(w, w.staerke))).join('');
  const bonusQuellen = () => {
    const plan = zustand.lauf.plaetze || [];
    const chars = (Array.isArray(zustand.lauf.charaktere) ? zustand.lauf.charaktere : besitzCharaktere(zustand)).filter((id) => charakterFuer(id));
    return teil(T.prestigeBonus, prestige > 0 ? eintrag(SYMBOLE.prestige, T.bonusWert(prozent), T.bonusText(prestigeFortschritt(zustand).ziel, REGELN.prestigeBonusProStufe * 100)) : '')
      + teil(T.gabenTitel, aktiveGaben(zustand).map((g) => eintrag(PRUEFUNG_SYMBOLE[g.gabe.art] || '', name(g.id), TEXTE.pruefungen.gabeKurz(g.gabe, g.staerke))).join(''))
      + teil(T.charaktereTitel, chars.map((id) => {
        const c = charakterFuer(id);
        const ruht = c.ministry && !plan.includes(c.ministry);
        const bild = `<span class="pr-figur bm-figur selten-${esc(c.seltenheit || 'gewoehnlich')}" style="--farbe:${mitarbeiterAussehen(id).farbe}">${kartenBildCharakter(id, c.ministry, c.seltenheit || 'gewoehnlich', true)}</span>`;
        // ab 0.40.2 (Wunsch Lukas): wie bei den Gaben steht da, was der Charakter bringt (Werte wie auf seiner Karte)
        return eintrag(bild, c.name, TEXTE.faehigkeiten?.[id] || '', charakterWirkung(zustand, c), ruht ? ' aus' : '');
      }).join(''));
  };
  // Malus insgesamt
  const mali = malusGesamt(zustand);
  const malusZeilen = mali.map((p) => zeile(PRUEFUNG_SYMBOLE[p.art] || '', TEXTE.pruefungen.wirkungKurz(p))).join('');
  const malusQuellen = () => teil(TEXTE.pruefungen.pruefungenTitel, mali.map((p) => {
    const aus = gabeAktiv(zustand, p.gegen);
    const hinweis = `<small class="bm-ausgleich${aus ? ' ja' : ''}">${aus ? SYMBOLE.fertig + ' ' : ''}${esc(aus ? T.ausgeglichen(name(p.gegen)) : T.ausgleich(name(p.gegen)))}</small>`;
    return eintrag(PRUEFUNG_SYMBOLE[p.art] || '', TEXTE.pruefungen.namen[p.id] || p.id, TEXTE.pruefungen.wirkung(p), hinweis, aus ? ' ausgeglichen' : '');
  }).join(''));
  return `<h3 class="abschnitt">${esc(T.vergleichTitel)}</h3><div class="bm-vergleich">
    ${spalte('bonus', SYMBOLE.bonus, T.bonusTitel, bonusZeilen, T.keinBonus, T.woherBonus, bonusQuellen)}
    ${spalte('malus', SYMBOLE.malus, T.malusTitel, malusZeilen, T.keinMalus, T.woherMalus, malusQuellen)}</div>`;
}

// Dein Durchlauf: Ministries (höchster Platz oben wie in der Spielwelt) mit Gabe, Charaktere mit Fähigkeit
function durchlaufHtml(zustand) {
  const T = TEXTE.prestige;
  const plan = zustand.lauf.plaetze || [];
  const ministries = [...plan].reverse().map((id) => {
    const m = MINISTRIES.find((x) => x.id === id);
    if (!m) return '';
    const a = aussehenFuer(id);
    const stufe = zustand.lauf.ministries?.[id]?.stufe || 0;
    const level = zustand.dauerhaft.karten[id]?.level || 1;
    return `<div class="pr-zeile${stufe > 0 ? '' : ' aus'}">
      <span class="pr-bild">${gebaeudeSvg(a, stufe > 0, ministryLookStufe(level)?.datei ?? null)}</span>
      <div class="pr-text"><b>${esc(m.name)} <small>${esc(stufe > 0 ? T.stufe(stufe) : T.nichtGebaut)}</small></b>
        <span>${esc(gabeText(zustand, id))}</span></div></div>`;
  }).join('');
  // Gewählte Charaktere (lauf.charaktere = null: alle spielen mit, z. B. im ersten Durchlauf)
  const ids = Array.isArray(zustand.lauf.charaktere) ? zustand.lauf.charaktere : besitzCharaktere(zustand);
  const charaktere = ids.map((id) => {
    const c = charakterFuer(id);
    if (!c) return '';
    const level = zustand.dauerhaft.mitarbeiter[id]?.level || 1;
    const fuer = c.ministry ? MINISTRIES.find((x) => x.id === c.ministry)?.name : '';
    const ruht = c.ministry && !plan.includes(c.ministry); // zuständiges Ministry ist nicht dabei
    const faehigkeit = [TEXTE.faehigkeiten?.[id], fuer].filter(Boolean).join(' · ');
    return `<div class="pr-zeile${ruht ? ' aus' : ''}">
      <span class="pr-bild pr-figur selten-${esc(c.seltenheit || 'gewoehnlich')}" style="--farbe:${mitarbeiterAussehen(id).farbe}">${kartenBildCharakter(id, c.ministry, c.seltenheit || 'gewoehnlich', true)}</span>
      <div class="pr-text"><b>${esc(c.name)} <small>${esc(TEXTE.sammlung.level(level))}</small></b><span>${esc(faehigkeit)}</span></div></div>`;
  }).join('');
  const teil = (titel, inhalt) => (inhalt ? `<div class="pr-unter">${esc(titel)}</div><div class="pr-liste">${inhalt}</div>` : '');
  const inhalt = teil(T.ministriesTitel, ministries) + teil(T.charaktereTitel, charaktere);
  return inhalt ? `<h3 class="abschnitt">${esc(T.durchlaufTitel)}</h3><div class="pr-durchlauf">${inhalt}</div>` : '';
}

export function prestigeHtml(zustand) {
  const T = TEXTE.prestige;
  const geht = kannPrestige(zustand);
  return `
    <div class="karte-kopf"><h2 class="karte-titel">${SYMBOLE.prestige} ${esc(T.titel)}</h2>
      <button class="schliessen" aria-label="${esc(T.schliessen)}">${SYMBOLE.schliessen}</button></div>
    <div class="karte-unter">${esc(T.bisher(zustand.dauerhaft.prestige))}</div>
    ${belohnungHtml(zustand, geht)}
    ${geht ? `<button class="segen-knopf prestige-knopf" data-prestige>${esc(T.knopf)}</button>` : ''}
    ${wasPassiertHtml()}
    ${bonusMalusHtml(zustand)}
    ${durchlaufHtml(zustand)}`;
}
