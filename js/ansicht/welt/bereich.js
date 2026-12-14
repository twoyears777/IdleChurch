// ANSICHT: Spielwelt, Marktplatz / Event-Bereich (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { BESONDERE } from '../../inhalte/mitarbeiter/index.js';
import { DREIEINIGKEIT } from '../../inhalte/dreieinigkeit.js'; // ab 1.0.0
import { mitarbeiterAussehen, SYMBOLE, KARTE_MASSE as M } from '../../../design/aussehen.js';
import { MARKTPLATZ, MARKT_BILD, wimpelSvg } from '../../../design/marktplatz.js';
import { DORFRAND } from '../../../design/dorfrand.js';
import { zeitListe } from '../../logik/zeitsegen.js';
import { el } from '../dom.js';
import { seltenKlasse } from './hilfen.js';
import { paulusBauen, dorfHinstellen, moseBauen, ruthBauen } from './figuren.js';

// Marktplatz bzw. Event-Bereich unter den Ministries samt Charakteren (aus weltBauen). Legt ansichten.bereich und
// ansichten.marktplatz an.
export function bereichBauen(container, ansichten, breite, marktHoehe, dorf, aktionen, optionen) {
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
  const imBereich = BESONDERE.filter((c) => !c.stehtBei && !c.ministry); // ab 0.55.0: Zachäus steht als Mitarbeiter am Ministry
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
    figur.dataset.charakter = ma.id; // ab 0.73.0: Sprechblasen (js/ansicht/sprechblase.js)
    // Eva (ab 0.21.0): Antippen startet ihr Tempo (ist es nicht bereit, öffnet sich ihre Karte)
    // Paulus (ab 0.32.0): eigener Klick in paulusBauen (Bestätigung, Abholen)
    // Ruth (ab 0.32.0): Antippen zahlt ihren Vorrat aus (sonst öffnet sich ihre Karte)
    if (DREIEINIGKEIT.charaktere.includes(ma.id)) platz.classList.add('dreieinigkeit-platz'); // ab 1.0.0: Leuchten + Lichtsäule
    if (!ma.paulusMission) figur.addEventListener('click', () => (ma.evaBoost ? aktionen.evaAntippen(ma) : ma.jesusWunder ? aktionen.jesusAntippen(ma) : ma.pfingstfeuer ? aktionen.geistAntippen?.(ma) : ma.ruthSammeln ? aktionen.ruthAntippen(ma, figur) : aktionen.charakterOeffnen(ma)));
    platz.append(figur);
    let uhr = null, blase = null, eva = null, jesus = null, geist = null, paulus = null, ruth = null;
    if (ma.ruthSammeln) ruth = ruthBauen(ma, platz, figur, aktionen); // ab 0.32.0
    const mose = ma.manna ? moseBauen(ma, platz, aktionen) : null; // ab 0.32.0: Dornbusch, Manna, Sprechblase
    if (ma.paulusMission) paulus = paulusBauen(ma, platz, figur, bereich, aktionen); // ab 0.32.0
    if (zeitListe(ma)) {
      uhr = el('span', 'zs-uhr', `<span class="zs-uhr-symbol">${SYMBOLE.uhr}</span><span class="zs-uhr-zeit"></span>`);
      const karten = !!ma.zeitKarten; // Daniel (ab 0.10.0-4): Karte statt Segen
      const spenden = !!ma.zeitSpenden || !!ma.zeitBrunnen; // Timotheus (ab 0.18.0): Spenden statt Segen; Isaak (ab 0.57.0): Brunnen
      const symbol = spenden ? SYMBOLE.spenden : karten ? SYMBOLE.karte : SYMBOLE.segen;
      blase = el('button', 'zs-blase' + (karten ? ' zs-karten' : '') + (spenden ? ' zs-spenden' : ''), `<span class="zs-symbol">${symbol}</span><span class="zs-zahl"></span>`);
      blase.hidden = true;
      blase.addEventListener('click', () => (ma.zeitBrunnen ? aktionen.brunnenGraben(ma, blase) // ab 0.57.0, Isaak
        : ma.zeitDienst ? aktionen.dienstEinsammeln(ma, blase) // ab 0.57.0, Jakob
        : spenden ? aktionen.zeitSpendenEinsammeln(ma, blase)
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
    if (ma.jesusWunder) {
      // Jesus (ab 0.53.0): wie Eva – bereit = Hinweis zum Antippen (Uhr-Symbol: Zeit vorspulen), Abklingen = Restzeit + Ring
      platz.classList.add('eva-platz', 'jesus-platz');
      const hinweis = el('span', 'eva-hinweis', SYMBOLE.uhr);
      const jUhr = el('span', 'eva-uhr', `<svg class="eva-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="eva-ring-hg" cx="10" cy="10" r="7.5"/><circle class="eva-ring-vg" cx="10" cy="10" r="7.5" pathLength="100"/></svg><span class="eva-zeit"></span>`);
      hinweis.addEventListener('click', () => aktionen.jesusAntippen(ma));
      platz.append(hinweis, jUhr);
      jesus = { zeit: jUhr.querySelector('.eva-zeit'), phase: null };
    }
    if (ma.pfingstfeuer) {
      // Heiliger Geist (ab 1.0.0): wie Jesus – bereit = Flammen-Symbol zum Antippen, Abklingen = Restzeit + Ring
      platz.classList.add('eva-platz', 'geist-platz');
      const hinweis = el('span', 'eva-hinweis', SYMBOLE.flamme);
      const gUhr = el('span', 'eva-uhr', `<svg class="eva-ring" viewBox="0 0 20 20" aria-hidden="true"><circle class="eva-ring-hg" cx="10" cy="10" r="7.5"/><circle class="eva-ring-vg" cx="10" cy="10" r="7.5" pathLength="100"/></svg><span class="eva-zeit"></span>`);
      hinweis.addEventListener('click', () => aktionen.geistAntippen?.(ma));
      platz.append(hinweis, gUhr);
      geist = { zeit: gUhr.querySelector('.eva-zeit'), phase: null };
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
    return { ma, platz, figur, uhr, uhrZeit: uhr && uhr.querySelector('.zs-uhr-zeit'), blase, zahl: blase && blase.querySelector('.zs-zahl'), figurLevel: figur.querySelector('.figur-level'), levelVorher: null, eva, jesus, geist, paulus, ruth, mose, aktivVorher: null };
  });
  container.appendChild(bereich);
  ansichten.marktplatz = bereich; // ab 0.27.0: Brot-Szene (js/ansicht/szenen.js)
  }
}
