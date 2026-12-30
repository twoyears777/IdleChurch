// ANSICHT: Große Karten-Fenster: Ministry-Karte und Charakter-Karte mit Level-Zeile.
// Keine eigenen Texte, Farben oder Spielwerte.
import { charakterImLauf } from '../../logik/charakterauswahl.js'; // ab 0.38.0
import { ministryAn } from '../../logik/schalter.js';
import { TEXTE } from '../../inhalte/texte.js';
import { REGELN } from '../../inhalte/regeln.js';
import { MINISTRIES } from '../../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, kartenRahmen, kartenBildMinistry, kartenBildCharakter, kartenFullart, SYMBOLE, PRUEFUNG_SYMBOLE } from '../../../design/aussehen.js';
import { imTopf } from '../../logik/events.js';
import { kartenStand, ministryFortschritt, charakterMaxLevel } from '../../logik/karten.js';
import { gebaeudeSvg } from '../../../design/gebaeude.js';
import { bild, ASSETS } from '../../../design/assets.js';
import { mariaBonusPlus, mitarbeiterBoni, mitarbeiterNaechstesBringt, ministryLookStufe, alleMinistriesFaktor } from '../../logik/formeln.js';
import { alleOhneAktiv, alleWirkung, offlineAnteil, offlineMaxStunden, offlineStundenPlus, verschiedeneKarten, sammlungProzent, sammlungFaktorFuer } from '../../logik/spiel.js';
import { zeitSegenRest } from '../../logik/zeitsegen.js';
import { gabeGesperrt } from '../../logik/kain.js'; // ab 0.57.0
import { familieKomplett, familieVon, familienFaktor } from '../../logik/familie.js'; // ab 0.57.0, familieVon ab 0.62.0
import { brunnenWert, brunnenAnzahl, brunnenProzent, brunnenFaktor, brunnenVoll } from '../../logik/isaak.js'; // ab 0.57.0
import { jakobBelohnung } from '../../logik/jakob.js'; // ab 0.57.0
import { evaWerte, evaStatus } from '../../logik/eva.js';
import { jesusWerte, jesusStatus } from '../../logik/jesus.js'; // ab 0.53.0
import { schoepfungFaktor, schoepfungAktiv } from '../../logik/jahwe.js'; // ab 1.0.0
import { geistWerte, geistStatus } from '../../logik/geist.js'; // ab 1.0.0
import { mannaWerte, mannaStatus } from '../../logik/mose.js';
import { paulusWerte, paulusStatus } from '../../logik/paulus.js';
import { ruthWerte, ruthStatus } from '../../logik/ruth.js';
import { josuaWerte, josuaNaechsteStufe, josuaStufeAuf } from '../../logik/josua.js';
import { gabeFuer, gabeStaerke, gabeAktiv, offlineStundenGabe } from '../../logik/pruefungen.js';
import { zahl, faktor, esc, prozent } from '../format.js';
import { blattKopf, eventAbzeichen, tabelle } from './hilfen.js';
import { raetselFortschrittHtml } from './raetsel.js'; // ab 1.12.0
import { fenster, kartenAktualisieren } from './fenster.js';
import { gabeText } from './prestige.js';
import { tcgKarte } from './minikarten.js';
// ab 1.12.0: Ministries hinter einem ausgeschalteten Schalter zählen nicht mit (sonst verrät „Nr. X / 14“ die Jüngerschaftsschule)
const sichtbareMinistries = () => MINISTRIES.filter(ministryAn);

export function ministryKarteOeffnen(ebene, ministry, zustand, aktionen) {
  fenster(ebene, 'ministry', ministry, aussehenFuer(ministry.id).dach, aktionen);
  kartenAktualisieren(zustand);
}

export function charakterKarteOeffnen(ebene, mitarbeiter, zustand, aktionen) {
  fenster(ebene, 'charakter', mitarbeiter, mitarbeiterAussehen(mitarbeiter.id).farbe, aktionen);
  kartenAktualisieren(zustand);
}

// Kartenbalken direkt unter der großen Karte (ab 0.8.0): „x/x Karten für das nächste Level“.
// Voll: der Balken leuchtet, man kann aufsteigen und trotzdem weiter sammeln.
function kartenLeiste(stand) {
  if (!stand || stand.hoechstes) return '';
  return `<div class="karten-leiste ${stand.voll ? 'voll' : ''}"><span class="kl-symbol">${SYMBOLE.karten}</span>
    <div class="kl-balken"><i style="width:${prozent(stand.anteil)}%"></i>
      <b>${esc(TEXTE.level.kartenFortschritt(stand.anzahl, stand.noetig))}</b></div></div>`;
}

// Fortschrittsbalken unten in der Ministry-Karte (ab 0.22.0, Wunsch Lukas): „Neuer Look und Rahmen“ bis Lv. 10,
// danach bis zum nächsten Rahmen; ganz am Ende voll. Rahmenbild assets/ui/fortschritt-balken.webp optional (sonst CSS).
function fortschrittBalken(f) {
  if (!f) return '';
  const T = TEXTE.karte;
  const text = f.art === 'look' ? T.fortschrittLook : f.art === 'rahmen' ? T.fortschrittRahmen : T.fortschrittFertig;
  return `<div class="tcg-fortschritt ${f.art === 'fertig' ? 'fertig' : ''}"><div class="tf-balken">${bild(ASSETS.fortschrittBalken, '', 'tf-rahmen')}`
    + `<span class="tf-innen"><i style="width:${prozent(f.anteil)}%"></i><b>${esc(text)}</b>`
    + `${f.ziel ? `<em>${esc(T.fortschrittZiel(f.ziel))}</em>` : ''}</span></div></div>`;
}

// Eine Zeile "Nächstes Level": was es bringt, Knopf aktiv, sobald genug Karten da sind
function levelZeile(naechstesLevel, bringt, stand) {
  const L = TEXTE.level;
  if (!stand || stand.hoechstes || !bringt) {
    return `<div class="zeile"><span class="z-symbol">${SYMBOLE.level}</span>
      <div class="z-text"><b>${esc(L.hoechstes)}</b>${stand ? `<span>${esc(L.kartenGesammelt(stand.anzahl))}</span>` : ''}</div></div>`;
  }
  const teile = [];
  if (bringt.ertrag && bringt.ertrag !== 1) teile.push(L.ertrag(faktor(bringt.ertrag)));
  if (bringt.geschwindigkeit && bringt.geschwindigkeit !== 1) teile.push(L.geschwindigkeit(faktor(bringt.geschwindigkeit)));
  if (bringt.alle) teile.push(L.alle(faktor(bringt.alle)));
  if (bringt.ein) teile.push(L.einMinistry(bringt.ein.name, faktor(bringt.ein.faktor))); // ab 0.15.0, Lazarus
  if (bringt.einTempo) teile.push(L.einTempo(bringt.einTempo.name, faktor(bringt.einTempo.faktor))); // ab 0.20.0, Adam/Jona/Gideon/Elia
  if (bringt.alleTempo) teile.push(L.alleTempo(faktor(bringt.alleTempo))); // ab 0.20.0, Ester
  if (bringt.manna) teile.push(L.manna(bringt.manna.segen, bringt.manna.spendenMinuten, bringt.manna.karten)); // ab 0.32.0, Mose
  if (bringt.jesus) teile.push(L.jesus(bringt.jesus.wunderSek / 60, bringt.jesus.abklingSek / 60)); // ab 0.53.0, Jesus
  if (bringt.jahwe) teile.push(L.jahwe(faktor(bringt.jahwe))); // ab 1.0.0, Jahwe
  if (bringt.geist) teile.push(L.geist(bringt.geist.ertragSek, bringt.geist.treffer, bringt.geist.abklingSek / 60)); // ab 1.0.0, Heiliger Geist
  if (bringt.eva) teile.push(L.eva(bringt.eva.dauerSek / 60, faktor(bringt.eva.faktor))); // ab 0.21.0, Eva
  if (bringt.paulus) teile.push(L.paulus(prozent(bringt.paulus.rabatt), bringt.paulus.reiseSek / 60, bringt.paulus.segen)); // ab 0.32.0, Paulus
  if (bringt.ohne) teile.push(L.ohne(bringt.ohne.name, faktor(bringt.ohne.faktor))); // ab 0.21.0, Stephanus
  if (bringt.salomo) teile.push(L.salomo(faktor(bringt.salomo))); // ab 0.32.0, Salomo
  if (bringt.ruth) teile.push(L.ruth(faktor(bringt.ruth.faktor), bringt.ruth.abklingSek / 60)); // ab 0.32.0, Ruth
  if (bringt.text) teile.push(bringt.text); // ab 0.32.0, Josua (fertiger Text)
  if (bringt.verstaerkt) teile.push(L.verstaerkt(bringt.verstaerkt.name, faktor(bringt.verstaerkt.plus))); // ab 0.24.0, Josef
  if (bringt.offline) teile.push(L.offline(faktor(bringt.offline), bringt.offlineStunden ? bringt.offlineStunden * 60 : null)); // ab 0.24.0, Hirte; Zeit ab 0.88.1
  if (bringt.zeitSegen) teile.push(L.zeitSegen(bringt.zeitSegen.segen, bringt.zeitSegen.minuten)); // ab 0.9.0-6
  if (bringt.zeitKarten) teile.push(L.zeitKarten(bringt.zeitKarten.karten, bringt.zeitKarten.minuten)); // ab 0.10.0-4
  if (bringt.zeitSpenden) teile.push(L.zeitSpenden(bringt.zeitSpenden.hochrechnung, bringt.zeitSpenden.minuten)); // ab 0.18.0
  if (bringt.brunnen) teile.push(L.brunnen(bringt.brunnen.prozent, bringt.brunnen.max, bringt.brunnen.minuten)); // ab 0.57.0, Isaak
  if (bringt.dienst) teile.push(L.dienst(bringt.dienst.minuten, bringt.dienst.lea, bringt.dienst.rahel)); // ab 0.57.0, Jakob
  const symbol = bringt.symbol || (bringt.zeitSpenden ? SYMBOLE.spenden : bringt.zeitSegen || bringt.manna || bringt.dienst ? SYMBOLE.segen : bringt.zeitKarten ? SYMBOLE.karte : (bringt.ertrag && bringt.ertrag !== 1) || bringt.alle || bringt.ein || bringt.ohne || bringt.verstaerkt || bringt.offline || bringt.paulus || bringt.salomo || bringt.ruth || bringt.brunnen ? SYMBOLE.ertrag : SYMBOLE.tempo); // ab 0.32.0: bringt.symbol (Josua)
  return `<div class="zeile ${stand.bereit ? 'level-bereit' : ''}">${symbol ? `<span class="z-symbol">${symbol}</span>` : ''}
    <div class="z-text"><b>${esc(L.bringt(naechstesLevel))}</b><span>${esc(teile.join(' · '))}</span></div>
    <button class="segen-knopf aufsteigen-knopf" data-aufsteigen ${stand.bereit ? '' : 'disabled'}>${esc(L.aufsteigen)}${stand.segen ? `<span class="ak-preis">${esc(zahl(stand.segen))}${SYMBOLE.segen}</span>` : ''}</button></div>
    <p class="karten-woher">${esc(stand.voll && !stand.bezahlbar ? L.segenFehlt(stand.segen) : bringt.woher || L.kartenWoher)}</p>`;
}

// ab 1.12.0: Zeile „Nächstes Level“ der Jüngerschaftsschule – was das Level bringt + Knopf zu den Rätseln
function raetselZeile(bringt, stand) {
  const R = TEXTE.raetsel;
  return `<div class="zeile">${bringt?.symbol ? `<span class="z-symbol">${bringt.symbol}</span>` : ''}
    <div class="z-text"><b>${esc(stand?.hoechstes ? R.hoechstes : bringt?.text || '')}</b></div>
    <button class="segen-knopf aufsteigen-knopf" data-raetsel-oeffnen>${esc(R.loesen)}</button></div>
    <p class="karten-woher">${esc(R.kartenWoher)}</p>`;
}

export function ministryHtml(m, zustand) {
  const T = TEXTE.karte;
  const imLauf = !!zustand.lauf.ministries[m.id] && m.nr;
  const l = zustand.lauf.ministries[m.id] || { stufe: 0, automatisch: false };
  const k = zustand.dauerhaft.karten[m.id];

  const kLevel = k.level || 1;
  // ab 0.35.1 (Wunsch Lukas): ein Karten-Level verbessert nur noch die Gabe
  const gabe = gabeFuer(m.id);
  const P = TEXTE.pruefungen;
  const naechstesKL = gabe ? { text: P.gabeNaechstes(P.gabeKurz(gabe, gabeStaerke(gabe, kLevel)), P.gabeKurz(gabe, gabeStaerke(gabe, kLevel + 1))),
    symbol: PRUEFUNG_SYMBOLE[gabe.art] || SYMBOLE.level } : null;
  const stand = kartenStand(zustand, 'ministry', m.id);
  // ab 1.12.0: Jüngerschaftsschule levelt über Rätsel – statt Aufsteigen-Knopf der Weg zu den Rätseln
  const levelHtml = m.nurRaetsel ? raetselZeile(naechstesKL, stand) : levelZeile(kLevel + 1, naechstesKL, stand);

  const a = aussehenFuer(m.id);
  // ab 0.43.0 (Wunsch Lukas): mitten auf der Karte nur noch die Gabe – Name und was sie bringt, dazu ob sie gerade wirkt.
  // Den Ertrag im Durchlauf sieht man mit einem Tipp auf die Spenden (Spenden-Übersicht).
  const effekte = (gabe ? `<div class="gabe-mitte">
      <span class="gabe-symbol">${PRUEFUNG_SYMBOLE[gabe.art] || ''}</span>
      <b class="gabe-name">${esc(P.gabeNamen[m.id] || P.gabeTitel)}</b>
      <span class="gabe-wirkung">${esc(gabeText(zustand, m.id))}</span>
      <small class="gabe-status${gabeAktiv(zustand, m.id) ? ' dabei' : ''}">${esc(gabeAktiv(zustand, m.id) ? P.gabeAktiv : imLauf ? P.gabeWartet : P.gabeHinweis)}</small>
    </div>` : '') + fortschrittBalken(ministryFortschritt(zustand, m.id));
  const lookDatei = ministryLookStufe(kLevel)?.datei ?? null; // ab 0.22.0
  const mitRahmen = !!kartenRahmen('ministry', m.seltenheit || 'gewoehnlich');
  // Mit Bild-Rahmen ist das Banner schmal: dort ohne „Ministry ·“
  // Ab 0.9.0-5 ohne Platz auf der Karte (Wunsch Lukas): der Platz-Bonus steht in der Spenden-Übersicht.
  const typTeile = mitRahmen ? [] : [esc(TEXTE.tcg.ministry)];
  // ab 0.38.0: der (längere) Hinweis „nicht ausgewählt“ steht unter der Karte, nicht mehr im schmalen Band
  if (imLauf && !(l.stufe > 0)) typTeile.push(esc(TEXTE.welt.nochNichtGebaut));
  // Das Band im Kartenrahmen soll nicht leer bleiben: dann steht dort „Ministry“
  if (!typTeile.length) typTeile.push(esc(TEXTE.tcg.ministry));
  const typ = typTeile.join(' · ');
  const karte = tcgKarte({
    art: TEXTE.tcg.ministry, klasse: 'tcg-ministry', name: m.name, level: kLevel,
    // 1.15.2 (Hotfix Feedback #25, Vorschlag Claude): epische Karte zeigt das Full-Art – das versteckte Gebäude-/Hintergrundbild nicht mehr einbauen (Speicher)
    bildHtml: m.seltenheit === 'episch' ? '' : mitRahmen ? kartenBildMinistry(m.id, gebaeudeSvg(a, true, lookDatei)) : gebaeudeSvg(a, true, lookDatei), typ, effekte,
    nr: sichtbareMinistries().findIndex((x) => x.id === m.id) + 1, gesamt: sichtbareMinistries().length, seltenheit: m.seltenheit,
    rahmenArt: 'ministry',
    fullart: m.seltenheit === 'episch' ? kartenFullart(m.id, 'episch', 'ministry') : '', // ab 1.12.0 (Jüngerschaftsschule)
  });
  const bildHinweis = karte.includes('mit-fullart') ? `<p class="fullart-hinweis">${esc(TEXTE.tcg.fullartHinweis)}</p>` : '';

  return `${blattKopf(T.schliessen)}
    ${karte}${bildHinweis}
    ${imLauf ? '' : `<p class="zeit-segen-stand nicht-gewaehlt">${esc(T.nichtImLauf)}</p>`}
    ${m.nurRaetsel ? raetselFortschrittHtml(zustand) : kartenLeiste(stand)}
    <h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>${levelHtml}`;
}

// Schildchen auf der Charakter-Karte: zu welchem Ministry der Mitarbeiter gehört (antippbar)
function ministrySchild(ministry) {
  const a = aussehenFuer(ministry.id);
  return `<button class="ministry-schild" style="--farbe:${a.dach}" data-karte-ministry="${esc(ministry.id)}"
      aria-label="${esc(TEXTE.charakter.zumMinistry(ministry.name))}">
      ${a.symbol ? `<span class="ms-symbol">${a.symbol}</span>` : ''}<span class="ms-name">${esc(ministry.name)}</span><span class="pfeil">${SYMBOLE.weiter}</span></button>`;
}

// Besonderer Charakter ohne Ministry (ab 0.8.0-3, z. B. Maria): wirkt auf alle Ministries
// ab 0.40.2: nurZeilen = nur die Wirkungs-Zeilen [[Name, Wert-HTML]] (für das Prestige-Fenster)
function besondersHtml(ma, zustand, nurZeilen = false) {
  const T = TEXTE.charakter;
  const stufe = ma.seltenheit || 'gewoehnlich';
  const level = zustand.dauerhaft.mitarbeiter[ma.id]?.level || REGELN.mitarbeiterStartLevel;
  const woher = ma.event ? TEXTE.level.kartenWoherEvent(ma.name, imTopf(ma)) // ab 0.24.0, Event-Charaktere
    : stufe === 'legendaer' ? TEXTE.level.kartenWoherLegendaer(ma.name) // ab 0.53.0
    : stufe === 'episch' ? TEXTE.level.kartenWoherEpisch(ma.name) // ab 0.32.0
    : stufe === 'ultraSelten' ? TEXTE.level.kartenWoherUltraSelten(ma.name) // ab 0.20.0
    : stufe === 'sehrSelten' ? TEXTE.level.kartenWoherSehrSelten(ma.name)
    : stufe === 'gewoehnlich' ? TEXTE.level.kartenWoherGewoehnlich : TEXTE.level.kartenWoherSelten(ma.name);
  let zeilen = [], effekte, typ, bringt, extra = '';
  if (ma.zeitBrunnen) {
    // Brunnen (ab 0.57.0, Isaak): Werte des Levels, gegrabene Brunnen, Bonus jetzt; darunter Erklärung und Stand
    const w = brunnenWert(level, ma);
    const n = brunnenAnzahl(zustand);
    zeilen = ([
      [T.brunnenAlle, esc(T.brunnenAlleWert(w.minuten))],
      [T.brunnenMax, esc(T.brunnenMaxWert(w.max))],
      [T.brunnenJe, esc(T.brunnenJeWert(faktor(brunnenProzent(zustand, level, ma))))],
      [T.brunnenGegraben, esc(T.brunnenGegrabenWert(Math.min(n, w.max), w.max))],
      [T.brunnenWirkung, esc(T.faktor(faktor(brunnenFaktor(zustand))))],
    ]);
    typ = `<b class="alle-schild">${esc(T.brunnenBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { brunnen: brunnenWert(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.brunnenErklaerung(ma.name, ma.rehobot))}</p>`;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    if (brunnenVoll(zustand, ma)) extra += `<p class="zeit-segen-stand bereit">${esc(T.brunnenAlleFertig)}</p>`;
    else if (rest !== null) extra += `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${esc(rest === 0 ? T.brunnenIstBereit : T.brunnenNaechster(rest))}</p>`;
  } else if (ma.zeitDienst) {
    // Sieben Jahre für Rahel (ab 0.57.0, Jakob): Dauer, Belohnung Lea und Rahel; darunter Erklärung und Stand
    const dauer = (lv) => ma.zeitDienst[Math.min(lv, ma.zeitDienst.length) - 1].minuten;
    // Belohnung mit Familien-Bonus (jakobBelohnung prüft ihn über den echten Zustand), Lea bzw. Rahel
    const echt = (rahelJa, lv) => jakobBelohnung({ ...zustand, dauerhaft: { ...zustand.dauerhaft, jakobRahel: rahelJa } }, lv, ma);
    const lea = echt(false, level), rahel = echt(true, level);
    const text = (b) => T.dienstBelohnung(b.segen, b.karten, b.selteneKarten, 0); // epische Chance steht darunter (Zeile zu lang)
    zeilen = ([
      [T.dienstDauer, esc(T.dienstDauerWert(dauer(level)))],
      [T.dienstLea, esc(text(lea))],
      [T.dienstRahel, esc(text(rahel))],
    ]);
    typ = `<b class="alle-schild">${esc(T.dienstBringer)}</b>`;
    bringt = level < charakterMaxLevel()
      ? { dienst: { minuten: dauer(level + 1), lea: echt(false, level + 1).segen, rahel: echt(true, level + 1).segen }, woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.dienstErklaerung(ma.name))}${rahel.epischChance ? ` ${esc(T.dienstEpischHinweis(Math.round(rahel.epischChance * 100)))}` : ''}</p>`;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    if (rest !== null) {
      extra += `<p class="zeit-segen-stand">${esc(T.dienstAlsNaechstes(zustand.dauerhaft.jakobRahel ? T.dienstRahelName : T.dienstLeaName))}</p>`;
      extra += `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${SYMBOLE.segen} ${esc(rest === 0 ? T.dienstIstBereit : T.dienstNaechster(rest))}</p>`;
    }
  } else if (ma.zeitSpenden) {
    // Spenden nach Zeit (ab 0.18.0, Timotheus)
    const w = (lv) => ma.zeitSpenden[Math.min(lv, ma.zeitSpenden.length) - 1];
    const jetzt = w(level);
    zeilen = ([[T.zeitSpendenWirkung, esc(T.zeitSpendenWert(jetzt.hochrechnung, jetzt.minuten))]]);
    typ = `<b class="alle-schild">${esc(T.spendenBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { zeitSpenden: w(level + 1), woher } : null;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    extra = `<p class="zeit-segen-stand">${esc(T.zeitSpendenErklaerung)}</p>`;
    if (rest !== null) {
      extra += `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${SYMBOLE.spenden} ${esc(rest === 0 ? T.zeitSpendenIstBereit : T.zeitSpendenNaechster(rest))}</p>`;
    }
  } else if (ma.zeitSegen) {
    // Segen nach Zeit (ab 0.9.0-6, König David)
    const w = (lv) => ma.zeitSegen[Math.min(lv, ma.zeitSegen.length) - 1];
    const jetzt = w(level);
    zeilen = ([[T.zeitSegenWirkung, esc(T.zeitSegenWert(jetzt.segen, jetzt.minuten))]]);
    typ = `<b class="alle-schild">${esc(T.segenBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { zeitSegen: w(level + 1), woher } : null;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    if (rest !== null) {
      extra = `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${SYMBOLE.segen} ${esc(rest === 0 ? T.zeitSegenIstBereit : T.zeitSegenNaechster(rest))}</p>`;
    }
    // ab 0.57.0: Kain braucht Abel, Abel ruht neben Kain
    const partner = (id) => ALLE_CHARAKTERE.find((c) => c.id === id)?.name || '';
    const nimmt = ALLE_CHARAKTERE.find((c) => c.nimmtGabe === ma.id);
    const gesperrt = charakterImLauf(zustand, ma.id) && zustand.dauerhaft.mitarbeiter[ma.id]?.level > 0 && gabeGesperrt(zustand, ma);
    if (ma.braucht) {
      extra += `<p class="zeit-segen-stand">${esc(T.kainBedingung(ma.name, partner(ma.braucht)))}</p>`;
      if (gesperrt) extra += `<p class="zeit-segen-stand">${esc(T.kainOhnePartner(ma.name, partner(ma.braucht)))}</p>`;
    } else if (nimmt) {
      extra += `<p class="zeit-segen-stand">${esc(T.abelBedingung(ma.name, nimmt.name))}</p>`;
      if (gesperrt) extra += `<p class="zeit-segen-stand">${esc(T.abelRuht(ma.name, nimmt.name))}</p>`;
    }
  } else if (ma.zeitKarten) {
    // Karten nach Zeit (ab 0.10.0-4, Daniel)
    const w = (lv) => ma.zeitKarten[Math.min(lv, ma.zeitKarten.length) - 1];
    const jetzt = w(level);
    const selten = !!ma.kartenSeltenheit; // ab 0.15.0: Abraham bringt seltene Karten
    zeilen = ([[selten ? T.zeitKartenWirkungSelten : T.zeitKartenWirkung, esc(T.zeitKartenWert(jetzt.karten, jetzt.minuten))]]);
    typ = `<b class="alle-schild">${esc(T.kartenBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { zeitKarten: w(level + 1), woher } : null;
    const rest = zeitSegenRest(zustand, ma, Date.now());
    extra = `<p class="zeit-segen-stand">${esc(selten ? T.zeitKartenAusAllenSelten : T.zeitKartenAusAllen)}</p>`;
    if (rest !== null) {
      extra += `<p class="zeit-segen-stand ${rest === 0 ? 'bereit' : ''}">${SYMBOLE.karte} ${esc(rest === 0 ? T.zeitKartenIstBereit : T.zeitKartenNaechster(rest))}</p>`;
    }
  } else if (ma.ministryBonus) {
    // Bonus auf ein Ministry (ab 0.15.0, Lazarus → Lobpreisgottesdienst)
    const ministry = MINISTRIES.find((m) => m.id === ma.ministryBonus.ministry);
    const jetzt = alleMinistriesFaktor(ma.ministryBonus, level);
    zeilen = ([[ministry ? T.einWirkungFuer(ministry.name) : T.einWirkung, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} ${ministry ? ministrySchild(ministry) : ''}`;
    bringt = level < charakterMaxLevel() ? { ein: { name: ministry?.name || '', faktor: alleMinistriesFaktor(ma.ministryBonus, level + 1) }, woher } : null;
    if (ministry) extra = `<p class="zeit-segen-stand">${esc(T.nurInRotation(ministry.name))}</p>`;
  } else if (ma.geschwindigkeitBonus) {
    // Geschwindigkeit eines Ministrys (ab 0.20.0, Adam, Jona, Gideon, Elia) – wie Lazarus, nur Tempo statt Spenden
    const ministry = MINISTRIES.find((m) => m.id === ma.geschwindigkeitBonus.ministry);
    const jetzt = alleMinistriesFaktor(ma.geschwindigkeitBonus, level);
    zeilen = ([[ministry ? T.tempoWirkungFuer(ministry.name) : T.tabelleGeschwindigkeit, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} ${ministry ? ministrySchild(ministry) : ''}`;
    bringt = level < charakterMaxLevel() ? { einTempo: { name: ministry?.name || '', faktor: alleMinistriesFaktor(ma.geschwindigkeitBonus, level + 1) }, woher } : null;
    if (ministry) extra = `<p class="zeit-segen-stand">${esc(T.nurInRotation(ministry.name))}</p>`;
  } else if (ma.alleGeschwindigkeit) {
    // Geschwindigkeit aller Ministries (ab 0.20.0, Ester) – wie Maria, nur Tempo statt Spenden
    const jetzt = alleMinistriesFaktor(ma.alleGeschwindigkeit, level);
    zeilen = ([[T.alleTempoWirkung, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} <b class="alle-schild">${esc(T.alleMinistries)}</b>`;
    bringt = level < charakterMaxLevel() ? { alleTempo: alleMinistriesFaktor(ma.alleGeschwindigkeit, level + 1), woher } : null;
  } else if (ma.mariaBonus) {
    // Verstärkt einen anderen Charakter (ab 0.24.0, Josef → Maria)
    const ziel = ALLE_CHARAKTERE.find((c) => c.id === ma.mariaBonus.charakter);
    const plus = (lv) => mariaBonusPlus(ma.mariaBonus, lv);
    zeilen = ([[T.verstaerktWirkung(ziel?.name || ''), esc(T.plus(faktor(plus(level))))]]);
    typ = `<b class="alle-schild">${esc(T.verstaerktBringer(ziel?.name || ''))}</b>`;
    bringt = level < charakterMaxLevel() ? { verstaerkt: { name: ziel?.name || '', plus: plus(level + 1) }, woher } : null;
    if (ziel && !zustand.dauerhaft.mitarbeiter[ziel.id]) extra = `<p class="zeit-segen-stand">${esc(T.verstaerktFehlt(ziel.name))}</p>`;
  } else if (ma.offlineBonus) {
    // Offline-Belohnung (ab 0.24.0, Hirte)
    const jetzt = alleMinistriesFaktor(ma.offlineBonus, level);
    zeilen = ([[T.offlineWirkung, esc(T.faktor(faktor(jetzt)))], [T.offlineAnteil, esc(T.prozent(prozent(offlineAnteil(zustand))))],
      [T.offlineZeit, esc(T.evaDauerWert(offlineMaxStunden(zustand) * 60))]]); // ab 0.88.1
    typ = `<b class="alle-schild">${esc(T.offlineBringer)}</b>`;
    // ab 0.88.1: ab Lv. 11 dazu längere Offline-Zeit
    const plus = offlineStundenPlus(ma, level + 1);
    bringt = level < charakterMaxLevel() ? { offline: alleMinistriesFaktor(ma.offlineBonus, level + 1), offlineStunden: plus ? REGELN.offlineMaxStunden + offlineStundenGabe(zustand) + plus : null, woher } : null;
  } else if (ma.evaBoost) {
    // Tempo zum Antippen (ab 0.21.0, Eva): Dauer, Faktor, Abklingzeit; darunter der aktuelle Stand
    const w = evaWerte(level, ma);
    zeilen = ([
      [T.evaDauer, esc(T.evaDauerWert(w.dauerSek / 60))],
      [T.evaFaktor, esc(T.faktor(faktor(w.faktor)))],
      [T.evaAbklingzeit, esc(T.evaDauerWert(w.abklingSek / 60))],
    ]);
    typ = `<b class="alle-schild">${esc(T.evaBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { eva: evaWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.evaErklaerung(ma.name))}</p>`;
    const st = evaStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'bereit' ? T.evaIstBereit : st.phase === 'aktiv' ? T.evaLaeuft(st.rest) : T.evaWiederBereit(st.rest);
      extra += `<p class="zeit-segen-stand ${st.phase === 'bereit' ? 'bereit' : ''}">${SYMBOLE.tempo || ''} ${esc(text)}</p>`;
    }
  } else if (ma.jesusWunder) {
    // Wunder (ab 0.53.0, Jesus): Vorspul-Zeit und Abklingzeit je Level, darunter der aktuelle Stand
    const w = jesusWerte(level, ma);
    zeilen = ([
      [T.jesusVorspulen, esc(T.evaDauerWert(w.wunderSek / 60))],
      [T.jesusAbklingzeit, esc(T.evaDauerWert(w.abklingSek / 60))],
    ]);
    typ = `<b class="alle-schild">${esc(T.jesusBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { jesus: jesusWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.jesusErklaerung(ma.name))}</p>`;
    const st = jesusStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'bereit' ? T.jesusIstBereit : T.jesusWiederBereit(st.rest);
      extra += `<p class="zeit-segen-stand ${st.phase === 'bereit' ? 'bereit' : ''}">${SYMBOLE.uhr || ''} ${esc(text)}</p>`;
    }
  } else if (ma.schoepfung) {
    // Es werde … (ab 1.0.0, Jahwe): Ertrags-Faktor des erschaffenen Ministrys je Level
    zeilen = ([[T.jahweErtrag, esc('×' + faktor(schoepfungFaktor(level)))]]);
    typ = `<b class="alle-schild">${esc(T.jahweBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { jahwe: schoepfungFaktor(level + 1), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.jahweErklaerung(ma.name))}</p>`;
    const sid = schoepfungAktiv(zustand) ? zustand.lauf.schoepfung : null;
    const sm = sid ? MINISTRIES.find((m) => m.id === sid) : null;
    if (sm) extra += `<p class="zeit-segen-stand bereit">${esc(T.jahweIstDa(sm.name))}</p>`;
  } else if (ma.pfingstfeuer) {
    // Pfingstfeuer (ab 1.0.0, Heiliger Geist): Ertrag je Treffer, höchste Trefferzahl, Verkürzung und Abklingzeit je Level, darunter der Stand
    const w = geistWerte(level, ma);
    zeilen = ([
      [T.geistErtrag, esc(T.geistErtragWert(w.ertragSek))],
      [T.geistTreffer, esc(String(w.treffer))],
      [T.geistKuerzer, esc(T.geistKuerzerWert((w.kuerzer * 100).toFixed(1).replace('.', ',').replace(',0', '')))],
      [T.geistAbklingzeit, esc(T.evaDauerWert(w.abklingSek / 60))],
    ]);
    typ = `<b class="alle-schild">${esc(T.geistBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { geist: geistWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.geistErklaerung(ma.name, w.flammeSek))}</p>`;
    const st = geistStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'bereit' ? T.geistIstBereit : st.phase === 'brennt' ? T.geistBrennt : T.geistWiederBereit(st.rest);
      extra += `<p class="zeit-segen-stand ${st.phase === 'abklingen' ? '' : 'bereit'}">${SYMBOLE.flamme} ${esc(text)}</p>`;
    }
  } else if (ma.paulusMission) {
    // Mission (ab 0.32.0, Paulus): Baukosten-Rabatt und Missionsreise je Level, darunter der aktuelle Stand
    const w = paulusWerte(level, ma);
    const m = ma.paulusMission;
    zeilen = ([
      [T.paulusRabatt, esc(T.paulusRabattWert(prozent(w.rabatt)))],
      [T.paulusReise, esc(T.paulusReiseWert(w.reiseSek / 60))],
      [T.paulusBelohnung, esc(T.paulusBelohnungWert(w.segen[0], w.segen[1]))],
      [T.paulusEpisch, esc(T.paulusEpischWert(faktor(m.epischChance * 100)))],
    ]);
    typ = `<b class="alle-schild">${esc(T.paulusBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { paulus: paulusWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.paulusErklaerung(ma.name))}</p>`;
    const st = paulusStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'da' ? T.paulusIstDa : st.phase === 'unterwegs' ? T.paulusIstUnterwegs(st.rest) : T.paulusIstZurueck(ma.name);
      extra += `<p class="zeit-segen-stand ${st.phase === 'unterwegs' ? '' : 'bereit'}">${esc(text)}</p>`;
    }
  } else if (ma.manna) {
    // Manna am Morgen (ab 0.32.0, Mose): Mengen je Paket, darunter Erklärung und heutiger Stand
    const w = mannaWerte(level, ma, familienFaktor(zustand, ma.id)); // ab 0.62.0 mit Geschwister-Bonus
    zeilen = ([
      [T.mannaSegen, esc(T.mannaSpanne(w.segen[0], w.segen[1]))],
      [T.mannaSpenden, esc(T.mannaSpendenWert(w.spendenMinuten[0], w.spendenMinuten[1]))],
      [T.mannaKarten, esc(T.mannaSpanne(w.karten[0], w.karten[1]))],
    ]);
    typ = `<b class="alle-schild">${esc(T.mannaBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { manna: mannaWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.mannaErklaerung(ma.manna.abStunde, ma.manna.bisStunde))}</p>`;
    const st = mannaStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      const text = st.phase === 'bereit' ? T.mannaIstBereit : st.phase === 'abgeholt' ? T.mannaAbgeholt : st.phase === 'frueh' ? T.mannaFrueh(ma.manna.abStunde) : T.mannaVorbei;
      extra += `<p class="zeit-segen-stand ${st.phase === 'bereit' ? 'bereit' : ''}">${SYMBOLE.segen} ${esc(text)}</p>`;
    }
  } else if (ma.sammlungBonus) {
    // Spenden aller Ministries nach der Anzahl verschiedener Karten (ab 0.32.0, Salomo)
    const anzahl = verschiedeneKarten(zustand.dauerhaft);
    zeilen = ([
      [T.salomoProKarte, esc(T.salomoProKarteWert(faktor(sammlungProzent(ma, level))))],
      [T.salomoKarten, zahl(anzahl)],
      [T.salomoWirkung, esc(T.faktor(faktor(sammlungFaktorFuer(ma, level, anzahl))))],
    ]);
    typ = `<b class="alle-schild">${esc(T.salomoBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { salomo: sammlungProzent(ma, level + 1), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.salomoErklaerung)}</p>`;
  } else if (ma.ruthSammeln) {
    // Ähren sammeln (ab 0.32.0, Ruth): Faktor und Abklingzeit; darunter Vorrat und Stand
    const w = ruthWerte(level, ma);
    zeilen = ([
      [T.ruthFaktor, esc(T.ruthFaktorWert(faktor(w.faktor)))],
      [T.ruthAbklingzeit, esc(T.ruthAbklingWert(w.abklingSek / 60))],
    ]);
    typ = `<b class="alle-schild">${esc(T.ruthBringer)}</b>`;
    bringt = level < charakterMaxLevel() ? { ruth: ruthWerte(level + 1, ma), woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.ruthErklaerung(ma.name))}</p>`;
    const st = ruthStatus(zustand, Date.now());
    if (st.phase !== 'fehlt') {
      extra += `<p class="zeit-segen-stand">${SYMBOLE.spenden} ${esc(T.ruthVorrat(zahl(st.vorrat)))}</p>`;
      extra += `<p class="zeit-segen-stand ${st.phase === 'sammelt' ? 'bereit' : ''}">${esc(st.phase === 'sammelt' ? T.ruthIstBereit(ma.name) : T.ruthWiederBereit(st.rest))}</p>`;
    }
  } else if (ma.josuaStufen) {
    // Ministries beim Prestige wählen (ab 0.32.0, Josua): Tabelle je Stufe; bringt ein Level nichts, Hinweis auf den nächsten Bonus
    const w = josuaWerte(level, ma);
    zeilen = ([
      [T.josuaWuerfeln, esc(T.josuaWuerfelnWert(w.neuWuerfeln))],
      [T.josuaStreichen, esc(w.streichen ? T.josuaStreichenWert(w.streichen) : T.nein)],
      ...(ma.josuaStufen.some((s) => s.mauern) ? [[T.josuaMauern, esc(w.mauern ? T.josuaMauernWert(w.mauern, w.mauernSegen) : T.nein)]] : []), // ab 0.88.1
    ]);
    typ = `<b class="alle-schild">${esc(T.josuaBringer)}</b>`;
    const neu = josuaStufeAuf(level + 1, ma);
    const naechste = josuaNaechsteStufe(level, ma);
    const stufeText = (s) => T.josuaStufe(s.neuWuerfeln || 0, s.streichen || 0, s.mauern || 0);
    const hinweis = !neu && naechste ? T.josuaNaechster(naechste.abLevel, stufeText(naechste)) : '';
    bringt = level < charakterMaxLevel()
      ? { text: neu ? stufeText(neu) : [T.josuaKeinBonus, hinweis].filter(Boolean).join(' · '), symbol: SYMBOLE.level, woher } : null;
    extra = `<p class="zeit-segen-stand">${esc(T.josuaErklaerung)}</p>`;
  } else if (ma.alleOhne) {
    // Spenden aller Ministries ohne ein bestimmtes Ministry im Durchlauf (ab 0.21.0, Stephanus)
    const ohne = MINISTRIES.find((m) => m.id === ma.alleOhne.ohne);
    const jetzt = alleMinistriesFaktor(ma.alleOhne, level);
    const aktiv = alleOhneAktiv(zustand, ma);
    zeilen = ([[T.ohneWirkung, esc(T.faktor(faktor(jetzt)))], [T.ohneAktiv, esc(aktiv ? T.ja : T.nein)]]);
    typ = `${esc(T.zustaendig)} <b class="alle-schild">${esc(T.alleMinistries)}</b>`;
    bringt = level < charakterMaxLevel() ? { ohne: { name: ohne?.name || '', faktor: alleMinistriesFaktor(ma.alleOhne, level + 1) }, woher } : null;
    if (ohne) extra = `<p class="zeit-segen-stand ${aktiv ? 'bereit' : ''}">${esc(T.ohneBedingung(ohne.name))}</p>`;
  } else {
    const jetzt = alleMinistriesFaktor(alleWirkung(zustand, ma), level);
    zeilen = ([[T.alleWirkung, esc(T.faktor(faktor(jetzt)))]]);
    typ = `${esc(T.zustaendig)} <b class="alle-schild">${esc(T.alleMinistries)}</b>`;
    bringt = level < charakterMaxLevel() ? { alle: alleMinistriesFaktor(alleWirkung(zustand, ma), level + 1), woher } : null;
  }
  // ab 0.57.0: Familien-Bonus (Abraham, Isaak, Jakob), ab 0.62.0 je Familie (Mose, Aaron, Mirjam)
  const fam = familieVon(ma.id);
  if (fam) {
    const namen = fam.ids.map((id) => ALLE_CHARAKTERE.find((c) => c.id === id)?.name).filter(Boolean);
    const aktiv = familieKomplett(zustand, fam);
    const ft = T.familien?.[fam.id] || {};
    extra += `<p class="zeit-segen-stand ${aktiv ? 'bereit' : ''}">${esc(T.familieBedingung(ft.titel || '', namen.join(', ').replace(/, ([^,]*)$/, ' und $1'), Math.round((fam.faktor - 1) * 100)))}${aktiv && ft.aktiv ? ` ${esc(ft.aktiv)}` : ''}</p>`;
  }
  if (nurZeilen) return zeilen;
  effekte = tabelle(zeilen);
  const stand = kartenStand(zustand, 'charakter', ma.id);
  const mitRahmen = !!kartenRahmen('charakter', stufe);
  const karte = tcgKarte({
    art: TEXTE.tcg.mitarbeiter, klasse: 'tcg-charakter', name: ma.name, level,
    bildHtml: mitRahmen ? kartenBildCharakter(ma.id, null, stufe) : `<span class="tcg-emoji">${mitarbeiterAussehen(ma.id).bild}</span>`,
    typ: `${mitRahmen ? '' : `${esc(TEXTE.tcg.mitarbeiter)} · `}${typ}`,
    effekte,
    nr: ALLE_CHARAKTERE.findIndex((x) => x.id === ma.id) + 1, gesamt: ALLE_CHARAKTERE.length, seltenheit: ma.seltenheit,
    rahmenArt: 'charakter', id: ma.id, abzeichen: eventAbzeichen(ma), faehigkeit: TEXTE.faehigkeiten?.[ma.id] || '',
    fullart: stufe === 'episch' || stufe === 'legendaer' ? kartenFullart(ma.id, stufe) : '', // ab 0.32.0, legendaer ab 0.53.0
  });
  // ab 0.58.2 (Wunsch Lukas): Full-Art antippen → Textfelder blenden aus, das ganze Bild ist zu sehen (fenster.js)
  const bildHinweis = karte.includes('mit-fullart') ? `<p class="fullart-hinweis">${esc(TEXTE.tcg.fullartHinweis)}</p>` : '';
  return `${blattKopf(T.schliessen)}
    ${karte}${bildHinweis}
    ${nichtGewaehlt(zustand, ma)}${extra}
    ${kartenLeiste(stand)}
    <h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>${levelZeile(level + 1, bringt, stand)}`;
}

// ab 0.40.2 (Wunsch Lukas): Wirkung eines Charakters als Zeilen [[Name, Wert-HTML]] – dieselben wie auf der Karte
export function charakterZeilen(ma, zustand) {
  if (!ma.ministry) return besondersHtml(ma, zustand, true);
  const T = TEXTE.charakter;
  const jetzt = mitarbeiterBoni(zustand.dauerhaft.mitarbeiter[ma.id]?.level || REGELN.mitarbeiterStartLevel);
  return [
    [T.tabelleErtrag, esc(T.faktor(faktor(jetzt.ertrag)))],
    [T.tabelleGeschwindigkeit, esc(T.faktor(faktor(jetzt.geschwindigkeit)))],
  ];
}

export function charakterHtml(ma, zustand) {
  if (!ma.ministry) return besondersHtml(ma, zustand);
  const T = TEXTE.charakter;
  const a = mitarbeiterAussehen(ma.id);
  const ministry = MINISTRIES.find((m) => m.id === ma.ministry);
  // ab 0.38.0: Level aus der Sammlung (mitarbeiterLevel ist 0, wenn der Charakter in diesem Durchlauf nicht gewählt ist)
  const level = zustand.dauerhaft.mitarbeiter[ma.id]?.level || REGELN.mitarbeiterStartLevel;
  const bringt = mitarbeiterNaechstesBringt(level, charakterMaxLevel());
  const stand = kartenStand(zustand, 'charakter', ma.id);
  const ausblick = `<h3 class="abschnitt">${esc(TEXTE.level.naechstes)}</h3>`
    + levelZeile(level + 1, bringt, stand);
  const mitRahmen = !!kartenRahmen('charakter', ma.seltenheit || 'gewoehnlich');
  const effekte = tabelle(charakterZeilen(ma, zustand));
  const karte = tcgKarte({
    art: TEXTE.tcg.mitarbeiter, klasse: 'tcg-charakter', name: ma.name, level,
    bildHtml: mitRahmen ? kartenBildCharakter(ma.id, ma.ministry, ma.seltenheit) : `<span class="tcg-emoji">${a.bild}</span>`,
    // Mit Bild-Rahmen ist das Banner schmal: dort ohne „Mitarbeiter ·“, damit der Ministry-Name Platz hat
    typ: `${mitRahmen ? '' : `${esc(TEXTE.tcg.mitarbeiter)} · `}${esc(T.zustaendig)} ${ministry ? ministrySchild(ministry) : ''}`,
    effekte, nr: ALLE_CHARAKTERE.findIndex((x) => x.id === ma.id) + 1, gesamt: ALLE_CHARAKTERE.length, seltenheit: ma.seltenheit,
    rahmenArt: 'charakter', id: ma.id, faehigkeit: TEXTE.faehigkeiten?.[ma.id] || '',
  });
  return `${blattKopf(T.schliessen)}
    ${karte}
    ${nichtGewaehlt(zustand, ma)}
    ${kartenLeiste(stand)}
    ${ausblick}`;
}

// ab 1.4.2: nur die Karte eines Charakters (ohne Blatt-Kopf, Kartenleiste, Ausblick) – für das Fenster „Neuer Charakter“
export function charakterKarteNur(ma, zustand) {
  const t = document.createElement('template');
  t.innerHTML = charakterHtml(ma, zustand);
  return t.content.querySelector('.tcg-karte')?.outerHTML || '';
}

// ab 0.38.0 (Charakter-Auswahl): Hinweis unter der Karte, wenn man den Charakter hat, er in diesem Durchlauf aber nicht mitspielt
function nichtGewaehlt(zustand, ma) {
  if (!zustand.dauerhaft.mitarbeiter[ma.id] || charakterImLauf(zustand, ma.id)) return '';
  return `<p class="zeit-segen-stand nicht-gewaehlt">${esc(TEXTE.karte.nichtImLauf)}</p>`;
}
