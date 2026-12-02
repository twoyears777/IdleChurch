// ANSICHT: die Spielwelt zum Hochscrollen – setzt Inhalte, Design und Logik zusammen.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { REGELN } from '../inhalte/regeln.js';
import { mitarbeiterFuer, BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, SYMBOLE, KARTE_MASSE as M, ANIMATION } from '../../design/aussehen.js';
import { gebaeudeSvg, gebaeudeOben, wegSvg, grasBueschelSvg } from '../../design/gebaeude.js';
import { LEBEN, LEBEN_BILD } from '../../design/leben.js';
import { passantenPlanen, stauSetzen } from './szenen.js';
import { SZENEN_BILD, PAULUS_BLASE } from '../../design/szenen.js';
import { MARKTPLATZ, MARKT_BILD, wimpelSvg, VOEGEL, VOGEL_BILD } from '../../design/marktplatz.js';
import { evaStatus, evaWerte } from '../logik/eva.js';
import { paulusStatus, paulusWerte } from '../logik/paulus.js'; // ab 0.32.0
import { ruthStatus } from '../logik/ruth.js'; // ab 0.32.0
import { mannaBereit } from '../logik/mose.js'; // ab 0.32.0
import { alleOhneAktiv } from '../logik/spiel.js';
import { DEKO, DEKO_WELTHOEHE } from '../../design/deko.js';
import { DORFRAND, DORF_DEKO, MOSE_DORF } from '../../design/dorfrand.js'; // ab 0.30.0, MOSE_DORF ab 0.32.0
import { ASSETS, bild } from '../../design/assets.js';
import { preis, maxAnzahl, naechsterBonus, vorherigerBonus, levelRahmen, ministryLookStufe } from '../logik/formeln.js';
import { dauer, ertrag, bereit, kannAutomatisieren, autoPreis, mitarbeiterLevel } from '../logik/spiel.js';
import { zeitSegenRest, zeitSegenWert, zeitListe, zeitSpendenBetrag } from '../logik/zeitsegen.js';
import { karrenDa } from '../logik/karren.js';
import { zahl, setzen, betragSetzen, esc, faktor } from './format.js';
import { tradeBauen, tradeAktualisieren, tradeAnbieter } from './trade.js'; // Trades (ab 0.32.0)

// Klasse für den Schein besonderer Figuren nach Seltenheit (Aussehen in design/elemente.css):
// sehr selten violett (ab 0.15.0), ultra selten glühend (ab 0.20.0, Elia)
function seltenKlasse(c) {
  return c.seltenheit === 'episch' ? ' episch' : c.seltenheit === 'ultraSelten' ? ' ultra-selten' : c.seltenheit === 'sehrSelten' ? ' sehr-selten' : ''; // episch ab 0.32.0
}

const RING = 2 * Math.PI * M.ringRadius;
const TORTE = 2 * Math.PI * M.ringTorteRadius;
const T = TEXTE.welt;

function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function knopf(klasse, oben) {
  const b = el('button', 'kauf-knopf ' + klasse, `<span class="k-oben">${esc(oben)}</span><span class="k-unten"></span>`);
  b.unten = b.querySelector('.k-unten');
  return b;
}

// Grasbüschel abwechselnd links und rechts entlang des Wegs
function grasAmWeg(container) {
  const linie = container.querySelector('.weg-linie');
  const gruppe = container.querySelector('.weg-gras');
  if (!M.grasAbstand || !linie || !gruppe || !linie.getTotalLength) return;
  const laenge = linie.getTotalLength();
  const abstand = M.wegBreite / 2 - 4;
  let html = '';
  for (let s = M.grasStart, n = 0; s < laenge - M.grasEnde; s += M.grasAbstand, n++) {
    const a = linie.getPointAtLength(s), b = linie.getPointAtLength(Math.min(laenge, s + 1));
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const seite = n % 2 ? 1 : -1;
    const nx = (-dy / len) * seite, ny = (dx / len) * seite;
    html += grasBueschelSvg(a.x + nx * abstand, a.y + ny * abstand + 6, n % 2 ? 1 : -1, n % 3 === 0);
  }
  gruppe.innerHTML = html;
}

// Ausschlag der Weg-Serpentine (ab 0.26.0): Scheitel mittig in der freien Lücke neben den Kauf-Knöpfen eines Blocks –
// rechts begrenzt vom Ring des Blocks darunter (wenn der auf gleicher Höhe steht) oder vom Bildrand.
function wegSchwung(breite, platz) {
  const kaufEnde = breite * M.randAbstand + M.halbeBreite + M.kaufBreite / 2;
  const grenze = platz < M.knopfReiheUnten ? breite - M.reiheRand - M.ringReiheBreite : breite - M.wegBreite / 2 - 4;
  return Math.max(M.wegSchwungMin, (kaufEnde + grenze) / 2 - breite / 2);
}

// ab 0.28.0: kleine Bewegung an einem Deko-Bild (Aussehen in elemente.css „0.28.0 Deko-Leben“), Stelle als Anteil des Bilds
function dekoLeben(d, a) {
  const stelle = el('span', 'deko-leben deko-' + a.art);
  stelle.style.left = (a.x * 100) + '%';
  stelle.style.top = (a.y * 100) + '%';
  if (a.art === 'rauch') stelle.innerHTML = '<i style="--nr:0"></i><i style="--nr:1"></i><i style="--nr:2"></i>';
  if (a.art === 'giessen') stelle.innerHTML = '<i style="--nr:0"></i><i style="--nr:1"></i><i style="--nr:2"></i>';
  if (a.art === 'taube') stelle.innerHTML = `<span class="deko-taube-bild">${SZENEN_BILD.taubeSitzt}</span>`;
  // ab 0.32.0 (Mose): Flammen über dem Dornbusch – drei flackernde Teilbilder assets/deko/dornbusch-flamme.webp
  if (a.art === 'feuer') stelle.innerHTML = [0, 1, 2].map((n) => `<i style="--nr:${n}">${bild(ASSETS.deko('dornbusch-flamme.webp'), '')}</i>`).join('');
  if (a.art === 'drachen') stelle.innerHTML = `<span class="drachen-schnur"></span><span class="drachen-bild">${bild(ASSETS.deko('drachen.webp'), '')}</span>`;
  d.appendChild(stelle);
}

// liegt das Rechteck (x1–x2, y1–y2) auf dem Weg? (wegX = Mitte des Wegs je Höhe)
function aufWeg(wegX, x1, x2, y1, y2) {
  const halb = M.wegBreite / 2;
  for (let y = y1; y <= y2; y += 6) {
    const x = wegX(y);
    if (x + halb > x1 && x - halb < x2) return true;
  }
  return false;
}

// optionen (ab 0.24.0, Event-Lauf): { marktplatz: false, bereichBauen(bereich, breite, hoehe), ohneBlumen, ohneTiere,
//  karrenDa(zustand, jetzt), karrenOrt(zustand), karrenLabel } – ohne optionen alles wie bisher.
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
  const auslaufY = hoehe - unten;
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
  container.insertAdjacentHTML('beforeend', wegSvg(breite, hoehe, pfad.join(' '), M));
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
  const tradeOrte = []; // ab 0.32.0: Opa auf der Bank / Kind mit Drachen, wenn sie stehen (design/deko.js → trade)
  const dekoSetzen = (k, oben) => {
    if (optionen.ohneBlumen && k.bild.startsWith('blumen')) return; // ab 0.24.0: Winter-Welt ohne Blumen
    // ab 0.24.0 (Event-Lauf): keine Deko, die in den Event-Bereich unten ragt (sonst steht z. B. der Weihnachtsbaum vor einem Baum)
    // ab 0.27.0 auch beim Marktplatz: dort steht nur seine eigene Deko (design/marktplatz.js), damit nichts kollidiert
    if (oben + k.breite * M.dekoHoeheFaktor > hoehe - unten) return;
    if (oben > hoehe) return;
    // ab 0.26.0: keine Deko auf dem Weg – geprüft wird der untere Teil des Bilds (Stamm/Fuß), Bildränder sind meist leer
    const links = k.seite === 'rechts' ? breite - k.rand - k.breite : k.rand;
    const innen = k.breite * M.dekoRandLeer;
    if (aufWeg(wegX, links + innen, links + k.breite - innen, oben + k.breite * M.dekoFussAb, oben + k.breite * M.dekoFussBis)) return;
    const d = el('span', 'deko', bild(ASSETS.deko(k.bild), ''));
    d.style.top = oben + 'px';
    d.style.width = k.breite + 'px';
    d.style[k.seite === 'rechts' ? 'right' : 'left'] = k.rand + 'px';
    if (k.anim) dekoLeben(d, k.anim); // ab 0.28.0: kleine Bewegung (Rauch, Taube, Gießen, Drachen)
    if (k.trade) tradeOrte.push({ von: k.trade.von, x: links + k.breite * k.trade.x, oben, bild: d });
    container.appendChild(d);
  };
  for (const k of [...DEKO, ...(dorf ? DORF_DEKO : [])]) dekoSetzen(k, dorf + Math.round(k.oben * dekoFaktor));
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
  if (!optionen.ohneTiere) voegelPlanen(welt, leben, breite); // ab 0.21.0: ab und zu ein kleiner Vogelschwarm
  else clearTimeout(vogelZeitgeber);

  const ansichten = new Map();
  for (const p of punkte) {
    const { m } = p;
    const aussehen = aussehenFuer(m.bildVon || m.id); // ab 0.24.0: Event-Ministries nutzen ein vorhandenes Gebäude
    const ma = mitarbeiterFuer(m.id);

    const box = el('div', 'ministry ' + (p.links ? 'links' : 'rechts'));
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

  // Charakter-Bereich unter dem ersten Ministry (ab 0.9.0-6, Wunsch Lukas). Ab 0.21.0 (Wunsch Lukas) ein Marktplatz
  // so breit wie die Welt: Charaktere ohne Ministry stehen auf festen Plätzen (design/marktplatz.js), damit die Uhren
  // sich nicht überlappen. Dazu Wimpelkette, wehende Fahne, Apfelbaum (Eva), Käfig (Stephanus) und Glitzern am Brunnen.
  // Nur Charaktere, die man hat, stehen da (weltAktualisieren).
  const MP = MARKTPLATZ;
  if (optionen.marktplatz === false) {
    // ab 0.24.0 (Event-Lauf): eigener Bereich (z. B. Krippe, Weihnachtsbaum, Laternen) statt Marktplatz, ohne Charaktere
    const eb = el('div', 'charakter-bereich event-bereich');
    eb.style.bottom = (M.untenFrei + MP.abstandUnten) + 'px';
    eb.style.width = breite + 'px';
    eb.style.height = marktHoehe + 'px';
    optionen.bereichBauen?.(eb, breite, marktHoehe);
    container.appendChild(eb);
    ansichten.bereich = [];
  } else {
  const bereich = el('div', 'charakter-bereich marktplatz', wimpelSvg(breite, marktHoehe));
  bereich.style.bottom = (M.untenFrei + MP.abstandUnten) + 'px';
  bereich.style.width = breite + 'px';
  bereich.style.height = marktHoehe + 'px';
  // Stelle im Marktplatz (Anteile), Ebene nach Tiefe: weiter vorne = weiter oben
  const hinstellen = (e, p) => { e.style.left = (p.x * 100) + '%'; e.style.top = (p.y * 100) + '%'; e.style.zIndex = String(Math.round(p.y * 100)); };
  const baum = el('span', 'markt-deko', MARKT_BILD.apfelbaum);
  baum.style.width = MP.apfelbaum.breite + 'px';
  hinstellen(baum, MP.apfelbaum);
  baum.style.zIndex = '1'; // Baum und Fahne immer hinter den Figuren
  const fahne = el('span', 'markt-deko fahne', `<span class="fahne-mast">${MARKT_BILD.fahne}</span><span class="fahne-tuch">${MARKT_BILD.fahne}</span>`);
  fahne.style.width = MP.fahne.breite + 'px';
  fahne.style.setProperty('--mast', (MP.fahne.mastAnteil * 100) + '%');
  hinstellen(fahne, MP.fahne);
  fahne.style.zIndex = '1';
  // ab 0.21.1: Stände und Brunnen als einzelne Teile ohne Boden (Ebene nach Tiefe, Figuren davor/dahinter)
  for (const t of MP.teile) {
    const teil = el('span', 'markt-deko markt-teil', MARKT_BILD[t.bild]);
    teil.style.width = (t.breite * 100) + '%';
    hinstellen(teil, t);
    bereich.appendChild(teil);
  }
  const brunnenEbene = String(Math.round((MP.teile.find((t) => t.bild === 'brunnen')?.y ?? 0) * 100) + 1);
  const glitzer = el('span', 'brunnen-glitzer', Array.from({ length: MP.funkeln }, (_, i) => `<i class="funkel" style="--nr:${i}"></i>`).join(''));
  hinstellen(glitzer, MP.brunnen);
  glitzer.style.zIndex = brunnenEbene;
  const fontaene = el('span', 'fontaene', '<i class="tropfen" style="--nr:0"></i><i class="tropfen" style="--nr:1"></i><i class="tropfen" style="--nr:2"></i>');
  hinstellen(fontaene, MP.fontaene);
  fontaene.style.zIndex = brunnenEbene;
  // ab 0.24.0 (Wunsch Lukas): Weihnachtsbaum, dauerhaft (Event-Charaktere stehen auf dem Marktplatz)
  const tanne = el('span', 'markt-deko weihnachtsbaum', MARKT_BILD.weihnachtsbaum);
  tanne.style.width = MP.weihnachtsbaum.breite + 'px';
  hinstellen(tanne, MP.weihnachtsbaum);
  bereich.append(baum, fahne, tanne, glitzer, fontaene);
  // Plätze verteilen: erst die festen (id), dann neue Charaktere auf die freien Plätze, in Listen-Reihenfolge (stabil)
  const imBereich = BESONDERE.filter((c) => !c.stehtBei);
  const frei = MP.plaetze.filter((p) => !p.id || !imBereich.some((c) => c.id === p.id));
  const platzFuer = (ma) => MP.plaetze.find((p) => p.id === ma.id) || frei.shift() || MP.plaetze[MP.plaetze.length - 1];
  ansichten.bereich = imBereich.map((ma) => {
    const platz = el('div', 'cb-platz');
    // ab 0.32.0: Charaktere mit Eintrag in DORFRAND.figuren stehen im Dorfrand oben statt auf dem Marktplatz
    const dorfPlatz = dorf ? DORFRAND.figuren?.find((f) => f.id === ma.id) : null;
    if (dorfPlatz) dorfHinstellen(platz, dorfPlatz, breite);
    else hinstellen(platz, platzFuer(ma));
    const figur = el('button', 'figur figur-besonders' + seltenKlasse(ma), `<span class="figur-schein"></span><span class="figur-level"></span>${mitarbeiterAussehen(ma.id).figur}`);
    figur.setAttribute('aria-label', ma.name);
    // Eva (ab 0.21.0): Antippen startet ihr Tempo (ist es nicht bereit, öffnet sich ihre Karte)
    // Paulus (ab 0.32.0): eigener Klick in paulusBauen (Bestätigung, Abholen)
    // Ruth (ab 0.32.0): Antippen zahlt ihren Vorrat aus (sonst öffnet sich ihre Karte)
    if (!ma.paulusMission) figur.addEventListener('click', () => (ma.evaBoost ? aktionen.evaAntippen(ma) : ma.ruthSammeln ? aktionen.ruthAntippen(ma, figur) : aktionen.charakterOeffnen(ma)));
    platz.append(figur);
    let uhr = null, blase = null, eva = null, paulus = null, ruth = null;
    if (ma.ruthSammeln) ruth = ruthBauen(ma, platz, figur, aktionen); // ab 0.32.0
    const mose = ma.manna ? moseBauen(ma, platz, aktionen) : null; // ab 0.32.0: Dornbusch, Manna, Sprechblase
    if (ma.paulusMission) paulus = paulusBauen(ma, platz, figur, bereich, aktionen); // ab 0.32.0
    if (zeitListe(ma)) {
      uhr = el('span', 'zs-uhr', `<span class="zs-uhr-symbol">${SYMBOLE.uhr}</span><span class="zs-uhr-zeit"></span>`);
      const karten = !!ma.zeitKarten; // Daniel (ab 0.10.0-4): Karte statt Segen
      const spenden = !!ma.zeitSpenden; // Timotheus (ab 0.18.0): Spenden statt Segen
      const symbol = spenden ? SYMBOLE.spenden : karten ? SYMBOLE.karte : SYMBOLE.segen;
      blase = el('button', 'zs-blase' + (karten ? ' zs-karten' : '') + (spenden ? ' zs-spenden' : ''), `<span class="zs-symbol">${symbol}</span><span class="zs-zahl"></span>`);
      blase.hidden = true;
      blase.addEventListener('click', () => (spenden ? aktionen.zeitSpendenEinsammeln(ma, blase)
        : karten ? aktionen.zeitKartenEinsammeln(ma, blase) : aktionen.zeitSegenEinsammeln(ma, blase)));
      platz.append(uhr, blase);
    }
    if (ma.evaBoost) {
      // Eva (ab 0.21.0): bereit = Hinweis zum Antippen, aktiv = Restzeit + Ring, Abklingen = Restzeit grau
      platz.classList.add('eva-platz');
      const hinweis = el('span', 'eva-hinweis', SYMBOLE.tempoKnopf);
      const evaUhr = el('span', 'eva-uhr', `<svg class="eva-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="eva-ring-hg" cx="10" cy="10" r="7.5"/><circle class="eva-ring-vg" cx="10" cy="10" r="7.5" pathLength="100"/></svg><span class="eva-zeit"></span>`);
      hinweis.addEventListener('click', () => aktionen.evaAntippen(ma)); // ab 0.32.0: das Symbol über dem Kopf ist antippbar
      platz.append(hinweis, evaUhr);
      eva = { zeit: evaUhr.querySelector('.eva-zeit'), phase: null };
    }
    if (ma.alleOhne) {
      // Stephanus (ab 0.21.0): steht in einem Käfig (Käfig als Ebene vor der Figur)
      platz.classList.add('kaefig-platz');
      const kaefig = el('span', 'kaefig', MARKT_BILD.kaefig);
      kaefig.style.setProperty('--kaefig-breite', MP.kaefig.breite);
      kaefig.style.setProperty('--kaefig-hoehe', MP.kaefig.hoehe);
      platz.append(kaefig);
    }
    platz.hidden = true;
    (dorfPlatz ? container : bereich).appendChild(platz);
    return { ma, platz, figur, uhr, uhrZeit: uhr && uhr.querySelector('.zs-uhr-zeit'), blase, zahl: blase && blase.querySelector('.zs-zahl'), figurLevel: figur.querySelector('.figur-level'), levelVorher: null, eva, paulus, ruth, mose, aktivVorher: null };
  });
  container.appendChild(bereich);
  ansichten.marktplatz = bereich; // ab 0.27.0: Brot-Szene (js/ansicht/szenen.js)
  }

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

  welt.scrollTop = hoehe; // unten anfangen (Ministry 1)
  return ansichten;
}

// Paulus auf dem Marktplatz (ab 0.32.0, Wunsch Lukas): da → Antippen öffnet eine kleine Frage (Ja/Nein, kein versehentliches
// Losschicken); unterwegs → Figur weg, an seinem Platz ein Schild mit Restzeit (Antippen öffnet seine Karte);
// zurück → Figur mit hüpfendem Hinweis, Antippen holt die Belohnung. Dazu ab und zu seine Sprechblase (design/szenen.js → PAULUS_BLASE).
// Aussehen in elemente.css („Paulus“). Blase und Frage werden seitlich verschoben, damit sie ganz im Bildschirm bleiben.
function paulusBauen(ma, platz, figur, bereich, aktionen) {
  platz.classList.add('paulus-platz');
  const hinweis = el('button', 'paulus-hinweis', SYMBOLE.segen);
  const schild = el('button', 'paulus-schild', `<span class="paulus-schild-symbol">${SYMBOLE.uhr}</span><span class="paulus-zeit"></span>`);
  const frage = el('div', 'paulus-frage', `<p class="paulus-frage-text"></p><span class="paulus-frage-knoepfe">`
    + `<button class="paulus-ja">${esc(T.paulusJa)}</button><button class="paulus-nein">${esc(T.paulusNein)}</button></span>`);
  frage.hidden = true;
  platz.append(hinweis, schild, frage);
  const p = { ma, platz, bereich, frage, schild, hinweis, zeit: schild.querySelector('.paulus-zeit'), phase: null, reiseSek: 0, blase: null };
  const zu = () => { frage.hidden = true; paulusVorn(p); };
  const antippen = () => {
    if (p.phase === 'da') {
      if (!frage.hidden) { zu(); return; }
      blaseWeg(p);
      setzen(frage.querySelector('.paulus-frage-text'), T.paulusFrage(p.reiseSek / 3600));
      frage.hidden = false;
      paulusVorn(p);
      imBildschirm(frage);
    } else if (p.phase === 'zurueck') aktionen.paulusAbholen(ma, figur);
    else aktionen.charakterOeffnen(ma);
  };
  figur.addEventListener('click', antippen);
  hinweis.addEventListener('click', antippen);
  schild.addEventListener('click', () => aktionen.charakterOeffnen(ma));
  frage.querySelector('.paulus-ja').addEventListener('click', (e) => { e.stopPropagation(); zu(); aktionen.paulusLosschicken(); });
  frage.querySelector('.paulus-nein').addEventListener('click', (e) => { e.stopPropagation(); zu(); });
  paulusBlasePlanen(p);
  return p;
}

// Marktplatz nach vorne (über die Ministries), solange Blase oder Frage offen ist
function paulusVorn(p) {
  const offen = !p.frage.hidden || !!p.blase;
  p.platz.classList.toggle('vorn', offen);
  p.bereich.classList.toggle('paulus-spricht', offen);
}

// Element seitlich so verschieben, dass es ganz im Bildschirm bleibt (Abstand PAULUS_BLASE.rand)
function imBildschirm(e) {
  e.style.translate = 'none';
  const r = e.getBoundingClientRect();
  const breite = document.documentElement.clientWidth || globalThis.innerWidth || 0;
  const rand = PAULUS_BLASE.rand;
  const dx = r.left < rand ? rand - r.left : r.right > breite - rand ? breite - rand - r.right : 0;
  e.style.translate = `${Math.round(dx)}px 0`;
}

function blaseWeg(p) {
  if (!p.blase) return;
  p.blase.remove();
  p.blase = null;
  paulusVorn(p);
}

// Sprechblase ab und zu (nur wenn Paulus da und zu sehen ist, die Frage zu ist und die App im Vordergrund läuft).
// Ein Zeitgeber für die ganze App; beim Neubau der Welt wird er neu gestellt.
let paulusZeitgeber = null;
function paulusBlasePlanen(p) {
  clearTimeout(paulusZeitgeber);
  const B = PAULUS_BLASE;
  paulusZeitgeber = setTimeout(() => {
    if (!p.platz.isConnected) return;
    if (!document.hidden && p.phase === 'da' && !p.platz.hidden && p.frage.hidden && !p.blase) {
      const b = el('span', 'paulus-blase');
      setzen(b, T.paulusBlase);
      b.style.width = B.breite + 'px';
      b.style.setProperty('--blase-ms', B.sichtbarMs + 'ms');
      p.platz.appendChild(b);
      p.blase = b;
      paulusVorn(p);
      imBildschirm(b);
      setTimeout(() => { if (p.blase === b) blaseWeg(p); }, B.sichtbarMs);
    }
    paulusBlasePlanen(p);
  }, (B.abstandMinSek + Math.random() * (B.abstandMaxSek - B.abstandMinSek)) * 1000);
}

function paulusZeigen(b, zustand, jetzt) {
  const p = b.paulus;
  const st = paulusStatus(zustand, jetzt);
  p.reiseSek = paulusWerte(zustand.dauerhaft.mitarbeiter[b.ma.id]?.level || 1, b.ma).reiseSek;
  if (p.phase !== st.phase) {
    p.phase = st.phase;
    b.platz.dataset.phase = st.phase;
    if (st.phase !== 'da') { p.frage.hidden = true; blaseWeg(p); paulusVorn(p); }
    if (st.phase === 'da') b.figur.setAttribute('aria-label', T.paulusDa(b.ma.name));
    if (st.phase === 'zurueck') { b.figur.setAttribute('aria-label', T.paulusZurueck(b.ma.name)); p.hinweis.setAttribute('aria-label', T.paulusZurueck(b.ma.name)); }
  }
  if (st.phase === 'unterwegs') {
    setzen(p.zeit, T.paulusUhr(st.rest));
    p.schild.setAttribute('aria-label', T.paulusUnterwegs(b.ma.name, st.rest));
  }
}

// Figur im Dorfrand oben (ab 0.32.0): fp = { seite, rand, fuss } aus design/dorfrand.js → figuren (Mitte der Füße in px)
function dorfHinstellen(platz, fp, breite) {
  platz.classList.add('dorf-platz');
  platz.style.left = Math.round(fp.seite === 'rechts' ? breite - fp.rand : fp.rand) + 'px';
  platz.style.top = fp.fuss + 'px';
}

// Mose im Dorfrand (ab 0.32.0, Wunsch Lukas): neben ihm der brennende Dornbusch (Busch-Bild + flackernde Flammen wie die
// Deko-Bewegung), von 4 bis 12 Uhr Manna zum Antippen (hüpft wie Davids Blase). Nach dem Einsammeln seine Sprechblase
// (moseBlase, aus main.js). Stellen in design/dorfrand.js → MOSE_DORF, Aussehen in elemente.css („Mose“).
function moseBauen(ma, platz, aktionen) {
  const P = MOSE_DORF;
  platz.classList.add('mose-platz');
  const busch = el('span', 'deko dornbusch', bild(ASSETS.deko('dornbusch.webp'), ''));
  busch.style.width = P.busch.breite + 'px';
  busch.style.left = `calc(50% + ${P.busch.dx - P.busch.breite / 2}px)`;
  busch.style.bottom = (-P.busch.unten) + 'px';
  dekoLeben(busch, P.busch.anim);
  const manna = el('button', 'manna', bild(ASSETS.deko('manna.webp'), ''));
  manna.style.setProperty('--manna-breite', P.manna.breite + 'px');
  manna.style.left = `calc(50% + ${P.manna.dx}px)`;
  manna.style.bottom = (-P.manna.unten) + 'px';
  manna.setAttribute('aria-label', T.mannaEinsammeln(ma.name));
  manna.hidden = true;
  manna.addEventListener('click', () => aktionen.mannaEinsammeln(manna));
  platz.prepend(busch);
  platz.append(manna);
  return { manna, platz, bereit: null };
}

function moseZeigen(b, zustand, jetzt) {
  const bereit = mannaBereit(zustand, jetzt);
  if (b.mose.bereit === bereit) return;
  b.mose.bereit = bereit;
  b.mose.manna.hidden = !bereit;
}

// Sprechblase über Mose nach dem Einsammeln (Vers wörtlich, mehrzeilig, MOSE_DORF.blase.sichtbarMs lang)
export function moseBlase(ansichten) {
  const b = (ansichten.bereich || []).find((x) => x.mose);
  if (!b || b.platz.hidden) return;
  b.platz.querySelector('.mose-blase')?.remove();
  const e = el('span', 'mose-blase');
  setzen(e, T.moseBlase);
  e.style.width = MOSE_DORF.blase.breite + 'px';
  e.style.setProperty('--blase-ms', MOSE_DORF.blase.sichtbarMs + 'ms');
  b.platz.appendChild(e);
  b.platz.classList.add('vorn');
  // ganz im Bildschirm und links von den festen Knöpfen am rechten Rand (Pass, Event): seitlich verschieben
  const B = MOSE_DORF.blase;
  const breite = document.documentElement.clientWidth || globalThis.innerWidth || 0;
  const r = b.platz.getBoundingClientRect();
  const mitte = r.left + r.width / 2;
  const links = Math.max(B.randLinks, Math.min(mitte - B.breite / 2, breite - B.randRechts - B.breite));
  e.style.translate = Math.round(links - (mitte - B.breite / 2)) + 'px';
  setTimeout(() => { e.remove(); b.platz.classList.remove('vorn'); }, MOSE_DORF.blase.sichtbarMs);
}

// Ruth im Dorfrand (ab 0.32.0, Wunsch Lukas): über ihr ein Schild mit dem Vorrat (antippbar wie die Figur),
// während der Abklingzeit eine Uhr mit Ring wie bei Eva. Phase als data-phase (Aussehen in elemente.css, „Ruth“).
function ruthBauen(ma, platz, figur, aktionen) {
  platz.classList.add('ruth-platz');
  const schild = el('button', 'zs-blase zs-spenden ruth-vorrat', `<span class="zs-symbol">${SYMBOLE.spenden}</span><span class="zs-zahl"></span>`);
  schild.hidden = true;
  schild.addEventListener('click', () => aktionen.ruthAntippen(ma, figur));
  const uhr = el('span', 'eva-uhr ruth-uhr', `<svg class="eva-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="eva-ring-hg" cx="10" cy="10" r="7.5"/><circle class="eva-ring-vg" cx="10" cy="10" r="7.5" pathLength="100"/></svg><span class="eva-zeit"></span>`);
  platz.append(schild, uhr);
  return { schild, zahl: schild.querySelector('.zs-zahl'), zeit: uhr.querySelector('.eva-zeit'), phase: null, vorrat: null };
}

function ruthZeigen(b, zustand, jetzt) {
  const r = b.ruth;
  const st = ruthStatus(zustand, jetzt);
  if (r.phase !== st.phase) { r.phase = st.phase; b.platz.dataset.phase = st.phase; }
  const voll = st.phase === 'sammelt' && st.vorrat > 0;
  r.schild.hidden = !voll;
  if (voll && r.vorrat !== st.vorrat) {
    r.vorrat = st.vorrat;
    const betrag = zahl(st.vorrat);
    setzen(r.zahl, T.ruthVorrat(betrag));
    r.schild.setAttribute('aria-label', T.ruthAbholen(b.ma.name, betrag));
    b.figur.setAttribute('aria-label', T.ruthAbholen(b.ma.name, betrag));
  } else if (st.phase === 'sammelt' && !voll) b.figur.setAttribute('aria-label', T.ruthSammelt(b.ma.name));
  if (st.phase === 'abklingen') {
    r.vorrat = null;
    setzen(r.zeit, T.ruthUhr(st.rest));
    b.platz.style.setProperty('--eva-anteil', String(Math.round(st.anteil * 1000) / 1000));
    b.figur.setAttribute('aria-label', T.ruthAbklingen(b.ma.name, st.rest));
  }
}

// Eva auf dem Marktplatz (ab 0.21.0): Phase als data-phase (Aussehen in elemente.css), Restzeit und Ring-Anteil
function evaZeigen(b, zustand, jetzt) {
  const st = evaStatus(zustand, jetzt);
  if (b.eva.phase !== st.phase) {
    b.eva.phase = st.phase;
    b.platz.dataset.phase = st.phase;
  }
  if (st.phase === 'aktiv' || st.phase === 'abklingen') {
    setzen(b.eva.zeit, T.evaUhr(st.rest));
    // aktiv: Ring läuft leer; Abklingen: Ring füllt sich
    b.platz.style.setProperty('--eva-anteil', String(Math.round((st.phase === 'aktiv' ? 1 - st.anteil : st.anteil) * 1000) / 1000));
    b.figur.setAttribute('aria-label', st.phase === 'aktiv' ? T.evaAktiv(b.ma.name, st.rest) : T.evaAbklingen(b.ma.name, st.rest));
  } else if (st.phase === 'bereit') {
    b.figur.setAttribute('aria-label', T.evaBereit(b.ma.name, faktor(evaWerte(zustand.dauerhaft.mitarbeiter[b.ma.id]?.level || 1, b.ma).faktor)));
  }
}

// Vögel (ab 0.21.0, geklärt mit Lukas): ab und zu fliegt ein kleiner Schwarm (1–3) über den sichtbaren Teil der Welt.
// Nur ein Zeitgeber für die ganze App; beim Neubau der Welt wird er neu gestellt. Ohne Bewegung (prefers-reduced-motion) keine Vögel.
let vogelZeitgeber = null;
function voegelPlanen(welt, leben, breite) {
  clearTimeout(vogelZeitgeber);
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const V = VOEGEL;
  const zufall = (a, b) => a + Math.random() * (b - a);
  vogelZeitgeber = setTimeout(() => {
    if (!leben.isConnected) return;
    if (!document.hidden) {
      const n = Math.min(V.anzahlMax, Math.floor(zufall(V.anzahlMin, V.anzahlMax + 1)));
      const schwarm = el('div', 'vogel-schwarm' + (Math.random() < 0.5 ? ' nach-links' : ''));
      schwarm.style.top = Math.round(welt.scrollTop + welt.clientHeight * zufall(V.hoeheBereich[0], V.hoeheBereich[1])) + 'px';
      schwarm.style.setProperty('--flug', zufall(V.flugSekMin, V.flugSekMax).toFixed(1) + 's');
      schwarm.style.setProperty('--strecke', (breite + V.breite * 2 + V.versatz * n) + 'px');
      for (let i = 0; i < n; i++) {
        const v = el('div', 'vogel', VOGEL_BILD);
        v.style.width = V.breite + 'px';
        v.style.left = (-i * V.versatz) + 'px';
        v.style.top = ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * V.versatz * 0.6) + 'px';
        v.style.setProperty('--nr', i);
        schwarm.appendChild(v);
      }
      schwarm.addEventListener('animationend', (e) => { if (e.target === schwarm) schwarm.remove(); });
      leben.appendChild(schwarm);
    }
    voegelPlanen(welt, leben, breite);
  }, zufall(V.abstandMinSek, V.abstandMaxSek) * 1000);
}

export function weltAktualisieren(ansichten, zustand, ministries) {
  const spenden = zustand.lauf.spenden;
  // Charakter-Bereich / Marktplatz (ab 0.9.0-6, ab 0.21.0 feste Plätze): nur vorhandene Charaktere;
  // über David, Daniel, Timotheus und Abraham die Uhr, bei 0 die Blase zum Antippen
  const jetztMs = Date.now();
  for (const b of ansichten.bereich || []) {
    const e = zustand.dauerhaft.mitarbeiter[b.ma.id];
    b.platz.hidden = !e;
    if (!e) continue;
    if (b.levelVorher !== e.level) {
      b.levelVorher = e.level;
      setzen(b.figurLevel, T.figurLevel(e.level));
      b.figurLevel.className = 'figur-level lr-' + levelRahmen(e.level);
    }
    if (b.eva) evaZeigen(b, zustand, jetztMs);
    if (b.paulus) paulusZeigen(b, zustand, jetztMs); // ab 0.32.0
    if (b.ruth) ruthZeigen(b, zustand, jetztMs); // ab 0.32.0
    if (b.mose) moseZeigen(b, zustand, jetztMs); // ab 0.32.0
    if (b.ma.alleOhne) {
      // Stephanus (ab 0.21.0): leicht ausgegraut, solange seine Bedingung nicht erfüllt ist
      const aktiv = alleOhneAktiv(zustand, b.ma);
      if (b.aktivVorher !== aktiv) { b.aktivVorher = aktiv; b.platz.classList.toggle('inaktiv', !aktiv); }
    }
    if (!b.uhr) continue; // Maria: nichts nach Zeit
    const rest = zeitSegenRest(zustand, b.ma, jetztMs);
    const istBereit = rest === 0;
    b.uhr.hidden = istBereit;
    b.blase.hidden = !istBereit;
    if (istBereit) {
      const w = zeitSegenWert(b.ma, e.level);
      if (b.ma.zeitSpenden) {
        // Timotheus (ab 0.18.0): Betrag nach dem aktuellen Ertrag der automatisierten Ministries
        const betrag = zahl(zeitSpendenBetrag(zustand, b.ma, ministries));
        setzen(b.zahl, T.zeitSegenBereit(betrag));
        b.blase.setAttribute('aria-label', T.zeitSpendenEinsammeln(b.ma.name, betrag));
      } else {
        const n = w.segen ?? w.karten;
        setzen(b.zahl, T.zeitSegenBereit(n));
        b.blase.setAttribute('aria-label', w.segen ? T.zeitSegenEinsammeln(b.ma.name, n) : T.zeitKartenEinsammeln(b.ma.name, n));
      }
    } else setzen(b.uhrZeit, T.zeitSegenUhr(rest));
  }
  tradeAktualisieren(ansichten.trade, zustand); // Trades (ab 0.32.0)
  // Bibel-Karren (ab 0.15.0)
  if (ansichten.karren) {
    const o = ansichten.optionen || {};
    const da = (o.karrenDa ? o.karrenDa(zustand, jetztMs) : karrenDa(zustand, jetztMs)) && ansichten.karrenPunkte.length > 0;
    ansichten.karren.hidden = !da;
    if (da) {
      const gebaute = Math.max(1, ministries.filter((m) => zustand.lauf.ministries[m.id]?.stufe > 0).length);
      const n = Math.min(gebaute, ansichten.karrenPunkte.length);
      const i = Math.min(n - 1, Math.floor(((o.karrenOrt ? o.karrenOrt(zustand) : zustand.dauerhaft.karrenOrt) || 0) * n));
      if (ansichten.karrenStelle !== i) {
        ansichten.karrenStelle = i;
        const pkt = ansichten.karrenPunkte[i];
        ansichten.karren.style.left = pkt.x + 'px';
        ansichten.karren.style.top = pkt.y + 'px';
      }
    } else ansichten.karrenStelle = null;
    // ab 0.31.0 (Wunsch Lukas): Passanten stauen sich vor dem Karren (nicht im Event, dort laufen keine Passanten)
    if (ansichten.passantenEbenen) stauSetzen(da ? ansichten.karrenPunkte[ansichten.karrenStelle].y : null, ansichten.passantenEbenen);
  }
  for (const m of ministries) {
    const a = ansichten.get(m.id);
    if (!a) continue;
    let gastNr = 0; // ab 0.20.0: mehrere Gäste an einem Ministry (Jona + Elia) nebeneinander, ohne Überlappung
    for (const g of a.gaeste || []) {
      const e = zustand.dauerhaft.mitarbeiter[g.ma.id];
      g.figur.hidden = !e;
      if (e && g.gastNr !== gastNr) { g.gastNr = gastNr; g.figur.style.setProperty('--gast-nr', gastNr); }
      if (e) gastNr += 1;
      if (e && g.levelVorher !== e.level) {
        g.levelVorher = e.level;
        setzen(g.figurLevel, T.figurLevel(e.level));
        g.figurLevel.className = 'figur-level lr-' + levelRahmen(e.level);
      }
    }
    const l = zustand.lauf.ministries[m.id];
    const gebaut = l.stufe > 0;

    // ab 0.22.0: ab Karten-Level 10 das ausgebaute Gebäude (REGELN.ministryLook); beim Wechsel ein kurzer Glanz
    const look = ministryLookStufe(zustand.dauerhaft.karten[m.id]?.level || 1)?.datei ?? null;
    const lookWechsel = a.lookVorher !== undefined && a.lookVorher !== look && a.gebautVorher === gebaut;
    if (a.gebautVorher !== gebaut || a.lookVorher !== look) {
      a.gebautVorher = gebaut;
      a.lookVorher = look;
      a.gebaeude.innerHTML = gebaeudeSvg(a.aussehen, gebaut, look);
      if (a.lichter) a.gebaeude.appendChild(a.lichter); // ab 0.24.0: Lichterkette (Event-Lauf); ab 0.25.0 an allen Event-Gebäuden, auch ungebauten (Wunsch Lukas)
      gebaeudeOben(a.gebaeude, a.box);
      if (lookWechsel && gebaut) {
        a.gebaeude.classList.remove('look-glanz');
        void a.gebaeude.offsetWidth;
        a.gebaeude.classList.add('look-glanz');
      }
      a.box.classList.toggle('gesperrt', !gebaut);
      a.ring.style.visibility = gebaut ? 'visible' : 'hidden';
      a.ertragPille.style.visibility = gebaut ? 'visible' : 'hidden';
      a.eins.hidden = !gebaut;
      a.max.hidden = !gebaut;
      a.stufe.querySelector('.balken').hidden = !gebaut;
      a.bauen.hidden = gebaut;
    }

    // Charakter-Figur: erscheint, sobald der Mitarbeiter da ist; Schild „Lvl x“ in der Farbe des Level-Rahmens
    if (a.figur) {
      const level = mitarbeiterLevel(zustand, m.id);
      a.figur.hidden = !gebaut || level <= 0;
      if (level > 0 && a.levelVorher !== level) {
        a.levelVorher = level;
        setzen(a.figurLevel, T.figurLevel(level));
        a.figurLevel.className = 'figur-level lr-' + levelRahmen(level);
      }
    }

    if (!gebaut) {
      setzen(a.stufeText, T.nochNichtGebaut);
      betragSetzen(a.bauen.unten, SYMBOLE.spenden, zahl(m.freischaltKosten));
      a.bauen.disabled = spenden < m.freischaltKosten;
      a.auto.hidden = true;
      continue;
    }

    // Fortschritt. Sehr schnelle Ministries: Ring voll und leuchtend statt laufend (ab 0.7.0)
    const d = dauer(zustand, m);
    const istBereit = bereit(zustand, m);
    const leuchtet = d < REGELN.ringLeuchtenUnterSek;
    const anteil = leuchtet ? 1 : Math.min(1, l.fortschritt / d);
    const offset = String(RING * (1 - anteil));
    if (a.ringOffset !== offset) {
      a.ringOffset = offset;
      a.ringVg.style.strokeDashoffset = offset;
      a.ringTorte.style.strokeDashoffset = String(TORTE * (1 - anteil));
    }
    a.ring.classList.toggle('leuchtet', leuchtet && !istBereit);
    a.ring.classList.toggle('bereit', istBereit);
    a.muenze.hidden = !istBereit; // ab 0.16.0 große leuchtende Münze statt „Einsammeln“
    a.autoMarke.hidden = !l.automatisch;
    betragSetzen(a.ertragPille, SYMBOLE.spenden, zahl(ertrag(zustand, m)));

    // Stufe und Weg zum nächsten Bonus
    const naechster = naechsterBonus(l.stufe);
    const vorher = vorherigerBonus(l.stufe);
    setzen(a.stufeText, T.stufe(l.stufe));
    a.stufeBalken.style.width = Math.round(((l.stufe - vorher) / (naechster - vorher)) * 100) + '%';

    // Kaufen
    const p1 = preis(m, l.stufe, 1);
    betragSetzen(a.eins.unten, SYMBOLE.spenden, zahl(p1));
    a.eins.disabled = spenden < p1;
    const n = maxAnzahl(m, l.stufe, spenden);
    setzen(a.max.unten, n > 0 ? T.maxAnzahl(n) : T.nichtsKaufbar);
    a.max.disabled = n <= 0;
    // MAX-Vorschau (ab 0.13.0): grauer Schatten im Stufen-Balken bis dahin, wo man mit MAX käme
    a.maxSchatten.style.width = n > 0 ? Math.round(((l.stufe + n - vorher) / (naechster - vorher)) * 1000) / 10 + '%' : '0%';

    // Automatisieren (ab 0.10.0-4): Knopf immer sichtbar, solange das Ministry nicht automatisiert ist;
    // grau, solange es nicht geht (zu wenig Spenden oder kein Mitarbeiter)
    a.auto.hidden = l.automatisch;
    a.auto.disabled = !kannAutomatisieren(zustand, m);
    betragSetzen(a.auto.unten, SYMBOLE.spenden, zahl(autoPreis(zustand, m)));
  }
}

// Bibel-Karren eingesammelt (ab 0.20.0, Wunsch Lukas): eine Kopie hüpft kurz, fährt weich nach rechts weg und blendet aus,
// während der echte Karren sofort ausgeblendet wird. Der Segen fliegt separat zur Anzeige (segenZumKonto).
export function karrenAbfahren(karren) {
  const r = karren.getBoundingClientRect();
  const k = karren.cloneNode(true);
  k.removeAttribute('hidden');
  k.disabled = true;
  k.className = 'karren karren-weg';
  k.style.position = 'fixed';
  k.style.left = (r.left + r.width / 2) + 'px';
  k.style.top = (r.bottom - r.height * 0.22) + 'px'; // dieselbe Stelle wie translate(-50%, -78%) am Wegpunkt
  document.body.appendChild(k);
  setTimeout(() => k.remove(), ANIMATION.karrenWegMs);
}

// Fliegende Zahl über einer Figur (ab 0.32.0, Ruth): von = angetippte Figur, die Zahl steigt über ihrem Platz auf
export function flugBei(von, text, klasse = '') {
  const ort = von?.parentElement;
  if (!ort) return;
  const f = el('div', 'flug ' + klasse);
  f.textContent = text;
  ort.appendChild(f);
  setTimeout(() => f.remove(), ANIMATION.flugMs);
}

export function fliegen(ansichten, id, text, klasse = '') {
  const a = ansichten.get(id);
  if (!a) return;
  const f = el('div', 'flug ' + klasse);
  f.textContent = text;
  a.box.appendChild(f);
  setTimeout(() => f.remove(), ANIMATION.flugMs);
}

// Automatische Auszahlung als fliegende Zahl. Schnelle Ministries zahlen viele Male pro Sekunde aus:
// dann wird zusammengezählt und höchstens alle ANIMATION.flugAbstandMs eine Zahl gezeigt (ab 0.7.0).
export function auszahlungFliegen(ansichten, id, betrag, jetzt) {
  const a = ansichten.get(id);
  if (!a) return;
  a.flugSumme = (a.flugSumme || 0) + betrag;
  if (jetzt - (a.flugZuletzt ?? -Infinity) < ANIMATION.flugAbstandMs) return;
  a.flugZuletzt = jetzt;
  fliegen(ansichten, id, '+' + zahl(a.flugSumme));
  a.flugSumme = 0;
}
