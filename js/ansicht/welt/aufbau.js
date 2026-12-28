// ANSICHT: Spielwelt, weltBauen (Layout, Weg, Deko, Ministry-Blöcke) (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { mitarbeiterFuer, BESONDERE } from '../../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, SYMBOLE, KARTE_MASSE as M } from '../../../design/aussehen.js';
import { wegSvg, wegBloeckeSvg } from '../../../design/gebaeude.js';
import { LEBEN, LEBEN_BILD } from '../../../design/leben.js';
import { passantenPlanen } from '../szenen.js';
import { MARKTPLATZ } from '../../../design/marktplatz.js';
import { DEKO, DEKO_WELTHOEHE } from '../../../design/deko.js';
import { DORFRAND, DORF_DEKO } from '../../../design/dorfrand.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { esc } from '../format.js';
import { tradeBauen, tradeAnbieter } from '../trade.js';
import { el } from '../dom.js';
import { seltenKlasse, RING, TORTE, T, knopf, grasAmWeg, wegSchwung, dekoLeben, dekoRand } from './hilfen.js';
import { bereichBauen } from './bereich.js';
import { sichtbarkeitBeobachten } from './sicht.js';
import { voegelPlanen, vogelBlaseZu, vogelZeitgeberStoppen } from './voegel.js';
import { hinweisBauen } from './hinweis.js';
import { feuerBauen } from './pfingstfeuer.js'; // ab 1.0.0: Pfingstfeuer des Heiligen Geistes
import { haltenWiederholen } from './halten.js'; // ab 0.60.0
import { nachtBauen, nachtFensterAnlegen } from './nacht.js'; // ab 0.96.0
import { nachtDekoBauen } from './nachtdeko.js'; // ab 0.97.0

// optionen (ab 0.24.0, Event-Lauf): { marktplatz: false, bereichBauen(bereich, breite, hoehe), ohneBlumen, ohneTiere,
//  karrenDa(zustand, jetzt), karrenOrt(zustand), karrenLabel, deko (ab 0.33.0: eigene Deko-Liste mit block/dy),
//  zentrieren (ab 0.33.0: Start mittig auf dem ersten Ministry, Zahl = Mitte in px unter seiner Oberkante),
//  wegBloecke (ab 0.90.0: Weg auf ein Blockraster gerastert, { kachel, bloecke, rand, schatten }) } – ohne optionen alles wie bisher.
export function weltBauen(container, welt, ministries, aktionen, optionen = {}) {
  const breite = container.clientWidth || 390;
  // Unten bleibt Platz für den Charakter-Bereich mit den seltenen Charakteren (ab 0.9.0-6)
  // Ab 0.21.0 (Wunsch Lukas): dort steht der Marktplatz, so breit wie die Welt (Höhe aus dem Bild-Seitenverhältnis)
  const marktHoehe = Math.round(breite * MARKTPLATZ.seitenverhaeltnis);
  const unten = M.untenFrei + MARKTPLATZ.abstandUnten + marktHoehe + MARKTPLATZ.abstandOben;
  // ab 0.20.0 enger (Wunsch Lukas); auf sehr schmalen Bildschirmen etwas mehr Abstand, sonst stoßen die Blöcke aneinander
  const platz = breite < M.engUnter ? M.platzProMinistryEng : M.platzProMinistry;
  // ab 0.30.0: Dorfrand oben (nur Hauptwelt) – die Welt wird um diesen Streifen höher, alles andere rutscht mit
  const dorf = optionen.marktplatz === false ? 0 : DORFRAND.hoehe;
  const hoehe = Math.max(welt.clientHeight, ministries.length * platz + M.obenFrei + unten + dorf);
  container.innerHTML = '';
  container.style.height = hoehe + 'px';
  container.dataset.breite = String(breite); // ab 1.11.1-3: js/system/schleife.js baut neu, wenn die Welt später anders breit ist

  const punkte = ministries.map((m, i) => {
    const links = i % 2 === 0;
    const x = links ? breite * M.randAbstand + M.halbeBreite : breite * (1 - M.randAbstand) - M.halbeBreite;
    const y = hoehe - unten - (i + 1) * platz;
    return { m, links, x, y };
  });

  // Weg (ab 0.26.0 gleichmäßige Serpentine, Wunsch Lukas): schlängelt sich als Sinus symmetrisch um die Bildmitte,
  // eine Welle pro zwei Blöcke. Scheitel jeweils auf Höhe der Kauf-Knöpfe, auf der Seite gegenüber dem Gebäude;
  // dazwischen kreuzt er die Mitte neben dem Gebäude (hinter der Charakter-Figur).
  const wegRand = M.wegBreite / 2 + 4;
  const mitte = breite / 2;
  const schwung = Math.min(mitte - wegRand, wegSchwung(breite, platz));
  const y0 = punkte.length ? punkte[0].y + M.wegScheitel : hoehe; // Scheitel rechts neben dem untersten (linken) Block
  const sinus = (y) => mitte + schwung * Math.cos(Math.PI * (y - y0) / platz);
  // ab 0.27.0 (Wunsch Lukas): auch unten im Marktplatz/Event-Bereich keine Gerade mehr – die Serpentine läuft
  // gleichmäßig bis zum unteren Rand weiter
  const wegX = (y) => sinus(y);
  const wegPunkte = [];
  const schritt = platz / M.wegPunkteProBlock;
  for (let y = hoehe + M.wegStartUnter; y > -M.wegStartUnter - schritt; y -= schritt) wegPunkte.push({ x: wegX(y), y });
  // ab 0.15.0: Stelle für den Bibel-Karren pro Ministry – auf dem Weg, auf Höhe des Gebäude-Sockels
  const karrenPunkte = punkte.map((p) => {
    const y = p.y + M.wegSeiteHoehe + M.karrenVersatz;
    return { x: wegX(y), y };
  });
  // weiche Kurve durch alle Punkte (Catmull-Rom als kubische Bézier-Stücke)
  const pfad = [`M ${wegPunkte[0].x} ${wegPunkte[0].y}`];
  for (let i = 0; i < wegPunkte.length - 1; i++) {
    const p0 = wegPunkte[Math.max(0, i - 1)], p1 = wegPunkte[i], p2 = wegPunkte[i + 1], p3 = wegPunkte[Math.min(wegPunkte.length - 1, i + 2)];
    const r = (v) => Math.round(v * 10) / 10;
    pfad.push(`C ${r(p1.x + (p2.x - p0.x) / 6)} ${r(p1.y + (p2.y - p0.y) / 6)}, ${r(p2.x - (p3.x - p1.x) / 6)} ${r(p2.y - (p3.y - p1.y) / 6)}, ${r(p2.x)} ${r(p2.y)}`);
  }
  // ab 0.90.0: Event-Welt mit Blockweg (optionen.wegBloecke, design/eventwelt/<bilder>.js) – gleiche Kurve, auf Blöcke gerastert
  container.insertAdjacentHTML('beforeend', optionen.wegBloecke ? wegBloeckeSvg(breite, hoehe, wegX, M, optionen.wegBloecke) : wegSvg(breite, hoehe, pfad.join(' '), M));
  grasAmWeg(container);
  // ab 0.27.0 (Designupdate Teil 1): Passanten laufen auf dem Weg, in einer Ebene direkt über dem Weg (hinter den Gebäuden)
  const passanten = el('div', 'passanten');
  container.appendChild(passanten);
  // ab 0.29.0: der Pfarrer läuft in einer eigenen Ebene ganz vorne (wird unten als Letztes angehängt), sonst liegen
  // Gebäude-Blöcke über ihm und das Antippen kommt nicht an
  const passantenVorn = el('div', 'passanten passanten-vorn');
  // ab 0.27.0-4: Passanten laufen auf der (freien) Straße durch den Marktplatz bis zum Wiesenstreifen darunter
  // ab 0.29.0: vom oberen Kartenrand bis ganz unten, dazu der Pfarrer (über die Aktionen aus main.js)
  if (!optionen.ohneTiere) passantenPlanen(welt, passanten, wegX, hoehe - M.untenFrei - MARKTPLATZ.abstandUnten / 2, false, aktionen, passantenVorn);
  else passantenPlanen(welt, passanten, null, 0, true);

  // Deko (ab 0.9.0-10): nur was in design/deko.js eingetragen ist, ohne Platzhalter
  // ab 0.30.0: „oben“ zählt unterhalb des Dorfrands; dazu Zäune/Hecken (DORF_DEKO) und die Kulisse im Dorfrand
  const dekoFaktor = Math.min(1, (hoehe - dorf) / DEKO_WELTHOEHE); // ab 0.20.0: Deko mit der engeren Welt mitstauchen
  const dekoListe = []; // ab 0.97.0: für die Nacht-Deko (Katze auf der Bank, Licht im Häuschen)
  const tradeOrte = []; // ab 0.32.0: Opa auf der Bank / Kind mit Drachen, wenn sie stehen (design/deko.js → trade)
  const dekoSetzen = (k, oben) => {
    if (optionen.ohneBlumen && k.bild.startsWith('blumen')) return; // ab 0.24.0: Winter-Welt ohne Blumen
    // ab 0.24.0 (Event-Lauf): keine Deko, die in den Event-Bereich unten ragt (sonst steht z. B. der Weihnachtsbaum vor einem Baum)
    // ab 0.27.0 auch beim Marktplatz: dort steht nur seine eigene Deko (design/marktplatz.js), damit nichts kollidiert
    // ab 0.33.0: Event-Deko (k.block) ist für den Bereich unten mitgeplant und darf dort stehen
    if (k.block === undefined && oben + k.breite * M.dekoHoeheFaktor > hoehe - unten) return;
    if (oben > hoehe) return;
    // ab 0.26.0: keine Deko auf dem Weg – geprüft wird der untere Teil des Bilds (Stamm/Fuß), Bildränder sind meist leer
    // ab 1.29.1 (Feedback #31): Quest-Laternen fallen nie weg, sonst ist die Quest nicht zu schaffen – sie rücken neben den Weg (dekoRand)
    const rand = dekoRand(k, wegX, breite, oben);
    if (rand === null) return;
    const links = k.seite === 'rechts' ? breite - rand - k.breite : rand;
    const d = el('span', k.block === undefined ? 'deko' : 'deko deko-winter', bild(ASSETS.deko(k.bild), ''));
    d.style.top = oben + 'px';
    d.style.width = k.breite + 'px';
    d.style[k.seite === 'rechts' ? 'right' : 'left'] = rand + 'px';
    if (k.laterne !== undefined) d.dataset.laterne = k.laterne; // ab 1.25.0: Quest „Laternen anzünden“ (Arche Noah)
    if (k.anim) dekoLeben(d, k.anim); // ab 0.28.0: kleine Bewegung (Rauch, Taube, Gießen, Drachen)
    dekoListe.push({ bild: k.bild, d, links, oben, breite: k.breite });
    if (k.trade) tradeOrte.push({ von: k.trade.von, x: links + k.breite * k.trade.x, oben, bild: d });
    container.appendChild(d);
  };
  // ab 0.33.0 (Event-Lauf, Wunsch Lukas): eigene Winter-Deko über die ganze Karte (optionen.deko, design/eventwelt.js),
  // Höhe relativ zum Ministry-Block statt der Sommer-Deko aus design/deko.js
  if (optionen.deko) for (const k of optionen.deko) { const p = punkte[k.block]; if (p) dekoSetzen(k, Math.round(p.y + k.dy)); }
  else for (const k of [...DEKO, ...(dorf ? DORF_DEKO : [])]) dekoSetzen(k, dorf + Math.round(k.oben * dekoFaktor));
  if (dorf) for (const k of DORFRAND.teile) dekoSetzen(k, k.oben);

  // Leben: ziehende Wölkchen und flatternde Schmetterlinge (nur Deko)
  const leben = el('div', 'leben');
  for (const w of LEBEN.wolken) {
    const d = el('div', 'wolke', LEBEN_BILD.wolke);
    d.style.top = w.oben + 'px';
    d.style.setProperty('--groesse', w.groesse);
    d.style.setProperty('--tempo', w.tempo + 's');
    d.style.setProperty('--verzoegerung', w.verzoegerung + 's');
    leben.appendChild(d);
  }
  for (const f of optionen.ohneTiere ? [] : LEBEN.falter) {
    if (f.oben > hoehe - M.falterUntenFrei) continue;
    const d = el('div', 'falter ' + (f.seite === 'links' ? 'links' : 'rechts'), LEBEN_BILD.falter(f.art));
    d.style.top = f.oben + 'px';
    d.style.setProperty('--tempo', f.tempo + 's');
    d.style.setProperty('--verzoegerung', f.verzoegerung + 's');
    leben.appendChild(d);
  }
  container.appendChild(leben);
  // ab 0.33.0 (Vogel-Update): echte Vogelarten zum Antippen in einer eigenen Ebene über den Gebäuden (nicht im Event-Lauf)
  vogelBlaseZu();
  // ab 0.72.0: optionen.voegelEvent = Kurz-Event (48h-Map) → Party-Gäste fliegen trotz ohneTiere
  if (!optionen.ohneTiere || optionen.voegelEvent) {
    const voegel = el('div', 'vogel-ebene');
    container.appendChild(voegel);
    voegelPlanen(welt, voegel, breite, aktionen, true, optionen.voegelEvent || null);
  } else vogelZeitgeberStoppen();

  const ansichten = new Map();
  for (const p of punkte) {
    const { m } = p;
    const aussehen = aussehenFuer(m.bildVon || m.id); // ab 0.24.0: Event-Ministries nutzen ein vorhandenes Gebäude
    const ma = mitarbeiterFuer(m.id);

    const box = el('div', 'ministry ' + (p.links ? 'links' : 'rechts') + (m.schoepfung ? ' schoepfung' : '')); // ab 1.0.0: von Jahwe erschaffen (leuchtet)
    if (m.schoepfung) box.setAttribute('aria-description', T.schoepfungSchild);
    box.style.left = p.x + 'px';
    // ab 0.20.0: Ring + Ertrag rücken zum Bildschirmrand (design/elemente.css), damit der Weg in der Mitte durchpasst
    box.style.setProperty('--zum-rand', Math.max(0, (p.links ? p.x : breite - p.x) - M.reiheRand - M.ringReiheBreite / 2) + 'px');
    box.style.top = p.y + 'px';

    // obere Reihe: Fortschrittsring, Ertrag
    const reihe = el('div', 'oben-reihe');
    const ring = el('button', 'ring', `
      <svg viewBox="0 0 ${M.ringGroesse} ${M.ringGroesse}"><circle class="ring-torte" cx="${M.ringGroesse / 2}" cy="${M.ringGroesse / 2}" r="${M.ringTorteRadius}" stroke-width="${M.ringTorteRadius * 2}" stroke-dasharray="${TORTE}" stroke-dashoffset="${TORTE}"/>
      <circle class="ring-hg" cx="${M.ringGroesse / 2}" cy="${M.ringGroesse / 2}" r="${M.ringRadius}"/>
      <circle class="ring-vg" cx="${M.ringGroesse / 2}" cy="${M.ringGroesse / 2}" r="${M.ringRadius}" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/></svg>
      <span class="ring-muenze" hidden>${SYMBOLE.spenden}</span>
      <span class="auto-marke" hidden>${esc(T.auto)}</span>`);
    ring.setAttribute('aria-label', T.einsammeln); // Text nur noch für Vorlese-Hilfen (ab 0.16.0)
    ring.addEventListener('click', () => aktionen.einsammeln(m));
    const ertragPille = el('div', 'ertrag-pille');
    reihe.append(ring, ertragPille);

    const gebaeude = el('button', 'gebaeude');
    if (m.bildVon) gebaeude.dataset.event = 'ja'; // ab 0.24.0: Event-Gebäude (Schnee im CSS)
    // ab 0.24.0 (Wunsch Lukas): leuchtende Lichterkette an der Dachkante, zwei Bilder leuchten abwechselnd (elemente.css)
    const lichter = m.bildVon && optionen.lichter ? el('span', 'lichter', optionen.lichter(m.bildVon)) : null;
    gebaeude.setAttribute('aria-label', m.name);
    gebaeude.addEventListener('click', () => aktionen.ministryOeffnen(m));
    // Gebäude und Charakter-Figur daneben (ab 0.6.0-5). Die Figur steht zum Weg hin:
    // Ministry links vom Weg → Figur rechts, Ministry rechts vom Weg → Figur links.
    const platz = el('div', 'gebaeude-platz ' + (p.links ? 'figur-rechts' : 'figur-links'));
    platz.append(gebaeude);
    let figur = null, figurLevel = null;
    if (ma) {
      figur = el('button', 'figur', `<span class="figur-level"></span>${mitarbeiterAussehen(ma.id).figur}`);
      figur.setAttribute('aria-label', ma.name);
      figur.dataset.charakter = ma.id; // ab 0.73.0: Sprechblasen (js/ansicht/sprechblase.js)
      figur.hidden = true;
      figur.addEventListener('click', () => aktionen.charakterOeffnen(ma));
      figurLevel = figur.querySelector('.figur-level');
      platz.append(figur);
    }
    // Besondere Charaktere, die bei einem Ministry stehen (ab 0.15.0, Lazarus beim Lobpreisgottesdienst):
    // auf der anderen Seite des Gebäudes, nur wenn man die Karte hat (und das Ministry in der Rotation ist).
    const gaeste = BESONDERE.filter((c) => c.stehtBei === m.id).map((c) => {
      const g = el('button', 'figur figur-besonders figur-gast' + seltenKlasse(c), `<span class="figur-schein"></span><span class="figur-level"></span>${mitarbeiterAussehen(c.id).figur}`);
      g.setAttribute('aria-label', c.name);
      g.dataset.charakter = c.id; // ab 0.73.0: Sprechblasen
      g.hidden = true;
      g.addEventListener('click', () => aktionen.charakterOeffnen(c));
      platz.append(g);
      return { ma: c, figur: g, figurLevel: g.querySelector('.figur-level'), levelVorher: null };
    });
    const schild = el('div', 'schild', `<span class="schild-text">${esc(m.name)}</span>`); // ab 0.15.0 Titel-Schrift mit Kontur

    // Stufe steht im Balken (ab 0.9.0-9); der Balken zeigt den Weg zum nächsten Bonus
    const stufe = el('div', 'stufe-zeile', `<div class="balken"><i class="max-schatten"></i><div></div></div><span class="s-stufe"></span>`);

    const kauf = el('div', 'kauf');
    const eins = knopf('', T.plusEins);
    const max = knopf('', T.max);
    const auto = knopf('auto', T.auto);
    const bauen = knopf('bauen', T.bauen);
    haltenWiederholen(eins, () => aktionen.kaufen(m, 1)); // ab 0.60.0: gedrückt halten = immer schneller weiter kaufen
    eins.addEventListener('click', () => aktionen.kaufen(m, 1));
    max.addEventListener('click', () => aktionen.kaufen(m, 'max'));
    auto.addEventListener('click', () => aktionen.automatisieren(m));
    bauen.addEventListener('click', () => aktionen.bauen(m));
    kauf.append(eins, max, auto, bauen);

    box.append(reihe, platz, schild, stufe, kauf);
    container.appendChild(box);

    ansichten.set(m.id, {
      box, ring, ringVg: ring.querySelector('.ring-vg'), ringTorte: ring.querySelector('.ring-torte'), muenze: ring.querySelector('.ring-muenze'),
      autoMarke: ring.querySelector('.auto-marke'), ertragPille, figur, figurLevel, levelVorher: null, gebaeude, aussehen,
      stufeText: stufe.querySelector('.s-stufe'), stufeBalken: stufe.querySelector('.balken > div'), maxSchatten: stufe.querySelector('.max-schatten'),
      stufe,
      eins, max, auto, bauen, gebautVorher: null, gaeste, lichter,
    });
  }

  bereichBauen(container, ansichten, breite, marktHoehe, dorf, aktionen, optionen);
  // ab 0.96.0 (Wunsch Lukas): Lichter nachts – nur in der normalen Welt (Event-Welten haben eigene Stimmung)
  ansichten.nacht = optionen.marktplatz === false ? null : nachtBauen(container, breite, marktHoehe, true);
  if (ansichten.nacht) punkte.forEach((p, i) => nachtFensterAnlegen(ansichten.nacht, p.m.id, ansichten.get(p.m.id), i));
  // ab 0.97.0 (Wunsch Lukas: „cozy Stimmung nachts“): Glühwürmchen, Katze, Licht im Häuschen, Nebel
  nachtDekoBauen(ansichten.nacht, dekoListe, breite, hoehe);

  // Bibel-Karren (ab 0.15.0): steht, wenn er da ist, auf dem Weg neben einem zufälligen gebauten Ministry. Stelle aus dauerhaft.karrenOrt, Größe in design/aussehen.js → KARTE_MASSE.karrenBreite.
  const karren = el('button', 'karren', SYMBOLE.karren);
  karren.setAttribute('aria-label', optionen.karrenLabel || T.karrenEinsammeln);
  karren.style.width = M.karrenBreite + 'px';
  karren.hidden = true;
  karren.addEventListener('click', () => aktionen.karrenEinsammeln(karren));
  container.appendChild(karren);
  ansichten.karren = karren;
  ansichten.passantenEbenen = optionen.ohneTiere ? null : [passanten, passantenVorn]; // ab 0.31.0: für den Stau vor dem Karren
  ansichten.karrenPunkte = karrenPunkte;
  ansichten.karrenStelle = null;
  ansichten.optionen = optionen;
  container.appendChild(passantenVorn); // ab 0.29.0: Pfarrer-Ebene über allem
  // ab 0.32.0: Trade-Blase und -Fenster ganz vorne (nur in der Hauptwelt, im Event-Lauf gibt es keine Trade-Aktionen)
  ansichten.trade = tradeBauen(container, breite, tradeOrte, aktionen);
  ansichten.tradeAnbieter = tradeAnbieter(ansichten.trade);

  // unten anfangen (Ministry 1); ab 0.33.0 (Event-Lauf, Wunsch Lukas): auf das erste Ministry zentriert (optionen.zentrieren)
  if (optionen.zentrieren && punkte.length) aufMitteScrollen(welt, punkte[0].y + optionen.zentrieren);
  else welt.scrollTop = hoehe;
  ansichten.hinweis = hinweisBauen(welt); // ab 0.33.0: Pfeil zu Abholbarem
  ansichten.feuer = feuerBauen(aktionen); // ab 1.0.0
  sichtbarkeitBeobachten(welt, container); // ab 0.36.0 (L1): Animationen außerhalb des sichtbaren Teils anhalten
  return ansichten;
}

// ab 0.33.0 (Event-Lauf): Stelle mitte (px in der Welt) mittig in den freien Teil scrollen – zwischen der Unterkante der
// Quests (liegen fest über der Welt) und dem unteren Rand. Nur beim Aufbau der Welt (Öffnen, Breitenwechsel), nicht beim
// Aktualisieren. Mitte als feste Zahl (design/eventwelt.js → startMitte), weil die Bilder beim Aufbau noch laden.
function aufMitteScrollen(welt, mitte) {
  const oben = welt.getBoundingClientRect().top;
  const quests = document.querySelector('.quests')?.getBoundingClientRect();
  const verdeckt = quests && quests.bottom > oben ? quests.bottom - oben : 0;
  welt.scrollTop = Math.max(0, Math.round(mitte - (verdeckt + welt.clientHeight) / 2));
}
