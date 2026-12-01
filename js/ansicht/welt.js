// ANSICHT: die Spielwelt zum Hochscrollen – setzt Inhalte, Design und Logik zusammen.
// Keine eigenen Texte, Farben oder Spielwerte.
import { TEXTE } from '../inhalte/texte.js';
import { REGELN } from '../inhalte/regeln.js';
import { mitarbeiterFuer, BESONDERE } from '../inhalte/mitarbeiter/index.js';
import { aussehenFuer, mitarbeiterAussehen, SYMBOLE, KARTE_MASSE as M, ANIMATION } from '../../design/aussehen.js';
import { gebaeudeSvg, gebaeudeOben, wegSvg, grasBueschelSvg } from '../../design/gebaeude.js';
import { LEBEN, LEBEN_BILD } from '../../design/leben.js';
import { DEKO, DEKO_WELTHOEHE } from '../../design/deko.js';
import { ASSETS, bild } from '../../design/assets.js';
import { preis, maxAnzahl, naechsterBonus, vorherigerBonus, levelRahmen } from '../logik/formeln.js';
import { dauer, ertrag, bereit, kannAutomatisieren, mitarbeiterLevel } from '../logik/spiel.js';
import { zeitSegenRest, zeitSegenWert, zeitListe, zeitSpendenBetrag } from '../logik/zeitsegen.js';
import { karrenDa } from '../logik/karren.js';
import { zahl, setzen, betragSetzen, esc } from './format.js';

// Klasse für den Schein besonderer Figuren nach Seltenheit (Aussehen in design/elemente.css):
// sehr selten violett (ab 0.15.0), ultra selten glühend (ab 0.20.0, Elia)
function seltenKlasse(c) {
  return c.seltenheit === 'ultraSelten' ? ' ultra-selten' : c.seltenheit === 'sehrSelten' ? ' sehr-selten' : '';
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

export function weltBauen(container, welt, ministries, aktionen) {
  const breite = container.clientWidth || 390;
  // Unten bleibt Platz für den Charakter-Bereich mit den seltenen Charakteren (ab 0.9.0-6)
  const unten = M.untenFrei + M.weganfangFrei;
  // ab 0.20.0 enger (Wunsch Lukas); auf sehr schmalen Bildschirmen etwas mehr Abstand, sonst stoßen die Blöcke aneinander
  const platz = breite < M.engUnter ? M.platzProMinistryEng : M.platzProMinistry;
  const hoehe = Math.max(welt.clientHeight, ministries.length * platz + M.obenFrei + unten);
  container.innerHTML = '';
  container.style.height = hoehe + 'px';

  const punkte = ministries.map((m, i) => {
    const links = i % 2 === 0;
    const x = links ? breite * M.randAbstand + M.halbeBreite : breite * (1 - M.randAbstand) - M.halbeBreite;
    const y = hoehe - unten - (i + 1) * platz;
    return { m, links, x, y };
  });

  // Weg (ab 0.20.0 kurviger, Wunsch Lukas): läuft neben jedem Gebäude hinter der Charakter-Figur vorbei und wechselt
  // zwischen zwei Blöcken die Seite – durch die Lücke zwischen Ring/Ertrag des unteren und den Kauf-Knöpfen des oberen Blocks.
  const wegRand = M.wegBreite / 2 + 4;
  const imBild = (x) => Math.min(breite - wegRand, Math.max(wegRand, x));
  const wegPunkte = [];
  const karrenPunkte = []; // ab 0.15.0: Stelle für den Bibel-Karren pro Ministry (Weg neben dem Gebäude)
  punkte.forEach((p, i) => {
    const seite = { x: imBild(p.x + (p.links ? M.wegSeite : -M.wegSeite)), y: p.y + M.wegSeiteHoehe };
    if (i === 0) wegPunkte.push({ x: seite.x, y: hoehe + M.wegStartUnter });
    wegPunkte.push(seite);
    karrenPunkte.push({ x: seite.x, y: seite.y + M.karrenVersatz }); // auf dem Weg neben dem Gebäude, auf Höhe des Sockels
    const oben = punkte[i + 1];
    if (!oben) return;
    // Lücke: Ring + Ertrag des unteren Blocks stehen am Bildschirmrand, die Kauf-Knöpfe des oberen Blocks mittig darüber
    const ringEnde = p.links ? M.reiheRand + M.ringReiheBreite : breite - M.reiheRand - M.ringReiheBreite;
    const kaufAnfang = p.links ? oben.x - M.kaufBreite / 2 : oben.x + M.kaufBreite / 2;
    wegPunkte.push({ x: imBild((ringEnde + kaufAnfang) / 2), y: p.y + M.wegKreuzungHoehe });
  });
  const letzter = wegPunkte[wegPunkte.length - 1];
  wegPunkte.push({ x: letzter.x, y: letzter.y - M.wegBogenOben }, { x: breite / 2, y: -M.wegStartUnter });
  // weiche Kurve durch alle Punkte (Catmull-Rom als kubische Bézier-Stücke)
  const pfad = [`M ${wegPunkte[0].x} ${wegPunkte[0].y}`];
  for (let i = 0; i < wegPunkte.length - 1; i++) {
    const p0 = wegPunkte[Math.max(0, i - 1)], p1 = wegPunkte[i], p2 = wegPunkte[i + 1], p3 = wegPunkte[Math.min(wegPunkte.length - 1, i + 2)];
    const r = (v) => Math.round(v * 10) / 10;
    pfad.push(`C ${r(p1.x + (p2.x - p0.x) / 6)} ${r(p1.y + (p2.y - p0.y) / 6)}, ${r(p2.x - (p3.x - p1.x) / 6)} ${r(p2.y - (p3.y - p1.y) / 6)}, ${r(p2.x)} ${r(p2.y)}`);
  }
  container.insertAdjacentHTML('beforeend', wegSvg(breite, hoehe, pfad.join(' '), M));
  grasAmWeg(container);

  // Deko (ab 0.9.0-10): nur was in design/deko.js eingetragen ist, ohne Platzhalter
  const dekoFaktor = Math.min(1, hoehe / DEKO_WELTHOEHE); // ab 0.20.0: Deko mit der engeren Welt mitstauchen
  for (const k of DEKO) {
    const oben = Math.round(k.oben * dekoFaktor);
    if (oben > hoehe) continue;
    const d = el('span', 'deko', bild(ASSETS.deko(k.bild), ''));
    d.style.top = oben + 'px';
    d.style.width = k.breite + 'px';
    d.style[k.seite === 'rechts' ? 'right' : 'left'] = k.rand + 'px';
    container.appendChild(d);
  }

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
  for (const f of LEBEN.falter) {
    if (f.oben > hoehe - M.falterUntenFrei) continue;
    const d = el('div', 'falter ' + (f.seite === 'links' ? 'links' : 'rechts'), LEBEN_BILD.falter(f.art));
    d.style.top = f.oben + 'px';
    d.style.setProperty('--tempo', f.tempo + 's');
    d.style.setProperty('--verzoegerung', f.verzoegerung + 's');
    leben.appendChild(d);
  }
  container.appendChild(leben);

  const ansichten = new Map();
  for (const p of punkte) {
    const { m } = p;
    const aussehen = aussehenFuer(m.id);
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
      eins, max, auto, bauen, gebautVorher: null, gaeste,
    });
  }

  // Charakter-Bereich unter dem ersten Ministry (ab 0.9.0-6, Wunsch Lukas): Platz links vom Weg für die
  // seltenen Charaktere. Ab 0.10.0-6 (Wunsch Lukas) ohne sichtbare Markierung, und Maria steht hier statt am
  // Weganfang. Reihenfolge aus design/aussehen.js (David – Maria – Daniel, damit die Uhren nicht übereinanderliegen).
  // Nur Charaktere, die man hat, stehen da; sie werden gleichmäßig verteilt (weltAktualisieren).
  const B = M.charakterBereich;
  const bereichLinks = breite * M.randAbstand;
  const bereichBreite = Math.max(B.platzBreite, breite / 2 - M.wegBreite / 2 - B.abstandZumWeg - bereichLinks);
  const bereich = el('div', 'charakter-bereich');
  bereich.style.left = bereichLinks + 'px';
  bereich.style.bottom = (M.untenFrei + B.unten) + 'px';
  bereich.style.width = bereichBreite + 'px';
  bereich.style.height = B.hoehe + 'px';
  const rang = (ma) => { const i = B.reihenfolge.indexOf(ma.id); return i < 0 ? B.reihenfolge.length : i; };
  const imBereich = BESONDERE.filter((c) => !c.stehtBei).sort((a, b) => rang(a) - rang(b));
  ansichten.bereichBreite = bereichBreite;
  ansichten.bereichSichtbar = null;
  ansichten.bereich = imBereich.map((ma) => {
    const platz = el('div', 'cb-platz');
    const figur = el('button', 'figur figur-besonders' + seltenKlasse(ma), `<span class="figur-schein"></span><span class="figur-level"></span>${mitarbeiterAussehen(ma.id).figur}`);
    figur.setAttribute('aria-label', ma.name);
    figur.addEventListener('click', () => aktionen.charakterOeffnen(ma));
    platz.append(figur);
    let uhr = null, blase = null;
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
    platz.hidden = true;
    bereich.appendChild(platz);
    return { ma, platz, figur, uhr, uhrZeit: uhr && uhr.querySelector('.zs-uhr-zeit'), blase, zahl: blase && blase.querySelector('.zs-zahl'), figurLevel: figur.querySelector('.figur-level'), levelVorher: null };
  });
  container.appendChild(bereich);

  // Bibel-Karren (ab 0.15.0): steht, wenn er da ist, auf dem Weg neben einem zufälligen gebauten Ministry. Stelle aus dauerhaft.karrenOrt, Größe in design/aussehen.js → KARTE_MASSE.karrenBreite.
  const karren = el('button', 'karren', SYMBOLE.karren);
  karren.setAttribute('aria-label', T.karrenEinsammeln);
  karren.style.width = M.karrenBreite + 'px';
  karren.hidden = true;
  karren.addEventListener('click', () => aktionen.karrenEinsammeln(karren));
  container.appendChild(karren);
  ansichten.karren = karren;
  ansichten.karrenPunkte = karrenPunkte;
  ansichten.karrenStelle = null;

  welt.scrollTop = hoehe; // unten anfangen (Ministry 1)
  return ansichten;
}

export function weltAktualisieren(ansichten, zustand, ministries) {
  const spenden = zustand.lauf.spenden;
  // Charakter-Bereich (ab 0.9.0-6): nur vorhandene Charaktere, gleichmäßig verteilt (ab 0.10.0-6);
  // über David und Daniel die Uhr, bei 0 die Blase zum Antippen
  const B = M.charakterBereich;
  const jetztMs = Date.now();
  const sichtbar = (ansichten.bereich || []).filter((b) => zustand.dauerhaft.mitarbeiter[b.ma.id]);
  const schluessel = sichtbar.map((b) => b.ma.id).join(',');
  if (ansichten.bereichSichtbar !== schluessel) {
    ansichten.bereichSichtbar = schluessel;
    const platz = Math.min(B.platzBreite, ansichten.bereichBreite / Math.max(1, sichtbar.length));
    const rand = (ansichten.bereichBreite - sichtbar.length * platz) / 2;
    sichtbar.forEach((b, i) => {
      b.platz.style.left = (rand + i * platz) + 'px';
      b.platz.style.width = platz + 'px';
    });
  }
  for (const b of ansichten.bereich || []) {
    const e = zustand.dauerhaft.mitarbeiter[b.ma.id];
    b.platz.hidden = !e;
    if (!e) continue;
    if (b.levelVorher !== e.level) {
      b.levelVorher = e.level;
      setzen(b.figurLevel, T.figurLevel(e.level));
      b.figurLevel.className = 'figur-level lr-' + levelRahmen(e.level);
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
  // Bibel-Karren (ab 0.15.0)
  if (ansichten.karren) {
    const da = karrenDa(zustand, jetztMs) && ansichten.karrenPunkte.length > 0;
    ansichten.karren.hidden = !da;
    if (da) {
      const gebaute = Math.max(1, ministries.filter((m) => zustand.lauf.ministries[m.id]?.stufe > 0).length);
      const n = Math.min(gebaute, ansichten.karrenPunkte.length);
      const i = Math.min(n - 1, Math.floor((zustand.dauerhaft.karrenOrt || 0) * n));
      if (ansichten.karrenStelle !== i) {
        ansichten.karrenStelle = i;
        const pkt = ansichten.karrenPunkte[i];
        ansichten.karren.style.left = pkt.x + 'px';
        ansichten.karren.style.top = pkt.y + 'px';
      }
    } else ansichten.karrenStelle = null;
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

    if (a.gebautVorher !== gebaut) {
      a.gebautVorher = gebaut;
      a.gebaeude.innerHTML = gebaeudeSvg(a.aussehen, gebaut);
      gebaeudeOben(a.gebaeude, a.box);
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
    betragSetzen(a.auto.unten, SYMBOLE.spenden, zahl(m.automatisierenKosten));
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
