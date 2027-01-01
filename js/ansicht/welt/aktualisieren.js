// ANSICHT: Spielwelt, weltAktualisieren (pro Bild) (ab 0.36.0 aus welt.js ausgelagert, Aufräumen C1). Keine eigenen Texte, Farben oder Spielwerte.

import { REGELN } from '../../inhalte/regeln.js';
import { SYMBOLE } from '../../../design/aussehen.js';
import { gebaeudeSvg, gebaeudeOben } from '../../../design/gebaeude.js';
import { stauSetzen } from '../szenen.js';
import { alleOhneAktiv } from '../../logik/spiel.js';
import { preis, maxAnzahl, naechsterBonus, vorherigerBonus, levelRahmen, ministryLookStufe } from '../../logik/formeln.js';
import { dauer, ertrag, bereit, kannAutomatisieren, autoPreis, mitarbeiterLevel } from '../../logik/spiel.js';
import { zeitSegenRest, zeitSegenWert, zeitSpendenBetrag } from '../../logik/zeitsegen.js';
import { karrenDa } from '../../logik/karren.js';
import { aktiverCharakter } from '../../logik/charakterauswahl.js'; // ab 0.38.0
import { zahl, setzen, betragSetzen, prozent, faktor } from '../format.js';
import { TEXTE } from '../../inhalte/texte.js';
import { gabeGesperrt } from '../../logik/kain.js'; // ab 0.57.0
import { brunnenProzent } from '../../logik/isaak.js'; // ab 0.57.0
import { jakobBelohnung } from '../../logik/jakob.js'; // ab 0.57.0
import { T, RING, TORTE } from './hilfen.js';
import { paulusZeigen, moseZeigen, ruthZeigen, evaZeigen, jesusZeigen, geistZeigen } from './figuren.js';
import { hinweisAktualisieren } from './hinweis.js';
import { ichbinZeigen } from './ichbin.js'; // ab 1.41.0
import { feuerZeigen } from './pfingstfeuer.js'; // ab 1.0.0
import { windZeigen } from './ueberflug.js'; // ab 1.32.1
import { alleDreiDa } from '../../logik/dreieinigkeit.js'; // ab 1.0.0: Lichtsäule über den dreien
import { schalten, ariaSetzen } from '../dom.js'; // ab 0.60.0
import { nachtFensterBild, nachtAusrichten } from './nacht.js'; // ab 0.96.0

export function weltAktualisieren(ansichten, zustand, ministries) {
  const spenden = zustand.lauf.spenden;
  // Charakter-Bereich / Marktplatz (ab 0.9.0-6, ab 0.21.0 feste Plätze): nur vorhandene Charaktere;
  // über David, Daniel, Timotheus und Abraham die Uhr, bei 0 die Blase zum Antippen
  const jetztMs = Date.now();
  for (const b of ansichten.bereich || []) {
    const e = aktiverCharakter(zustand, b.ma.id); // ab 0.38.0: nur Charaktere, die im Durchlauf mitspielen
    schalten(b.platz, 'hidden', !e);
    if (!e) continue;
    if (b.levelVorher !== e.level) {
      b.levelVorher = e.level;
      setzen(b.figurLevel, T.figurLevel(e.level));
      b.figurLevel.className = 'figur-level lr-' + levelRahmen(e.level);
    }
    if (b.eva) evaZeigen(b, zustand, jetztMs);
    if (b.jesus) jesusZeigen(b, zustand, jetztMs); // ab 0.53.0
    if (b.geist) geistZeigen(b, zustand, jetztMs); // ab 1.0.0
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
    // ab 0.57.0: Kain ohne Abel / Abel neben Kain leicht ausgegraut; ohne Countdown (auch Isaak mit allen Brunnen) keine Uhr
    const gesperrt = gabeGesperrt(zustand, b.ma);
    if (b.aktivVorher !== !gesperrt) { b.aktivVorher = !gesperrt; b.platz.classList.toggle('inaktiv', gesperrt); }
    const istBereit = rest === 0;
    schalten(b.uhr, 'hidden', istBereit || rest === null);
    schalten(b.blase, 'hidden', !istBereit);
    if (rest === null) continue;
    if (istBereit) {
      const w = zeitSegenWert(b.ma, e.level);
      if (b.ma.zeitBrunnen) {
        // Isaak (ab 0.57.0): Bonus des nächsten Brunnens
        const p = faktor(brunnenProzent(zustand, e.level, b.ma));
        setzen(b.zahl, T.brunnenBereit(p));
        ariaSetzen(b.blase, T.brunnenEinsammeln(b.ma.name));
      } else if (b.ma.zeitDienst) {
        // Jakob (ab 0.57.0): Segen der wartenden Belohnung
        const bel = jakobBelohnung(zustand, e.level, b.ma);
        setzen(b.zahl, T.zeitSegenBereit(bel.segen));
        ariaSetzen(b.blase, T.dienstEinsammeln(b.ma.name, bel.rahel ? TEXTE.charakter.dienstRahelName : TEXTE.charakter.dienstLeaName));
      } else if (b.ma.zeitSpenden) {
        // Timotheus (ab 0.18.0): Betrag nach dem aktuellen Ertrag der automatisierten Ministries
        const betrag = zahl(zeitSpendenBetrag(zustand, b.ma, ministries));
        setzen(b.zahl, T.zeitSegenBereit(betrag));
        ariaSetzen(b.blase, T.zeitSpendenEinsammeln(b.ma.name, betrag));
      } else {
        const n = w.segen ?? w.karten;
        setzen(b.zahl, T.zeitSegenBereit(n));
        ariaSetzen(b.blase, w.segen ? T.zeitSegenEinsammeln(b.ma.name, n) : T.zeitKartenEinsammeln(b.ma.name, n));
      }
    } else setzen(b.uhrZeit, T.zeitSegenUhr(rest));
  }
  if (ansichten.marktplatz) { // ab 1.0.0: alle drei besessen → Lichtsäule aus den Figuren (nur Belohnung, Design-Leitlinien)
    const voll = alleDreiDa(zustand);
    if (ansichten.dreiVoll !== voll) { ansichten.dreiVoll = voll; ansichten.marktplatz.classList.toggle('dreieinigkeit-voll', voll); }
  }
  // Bibel-Karren (ab 0.15.0)
  if (ansichten.karren) {
    const o = ansichten.optionen || {};
    const da = (o.karrenDa ? o.karrenDa(zustand, jetztMs) : karrenDa(zustand, jetztMs)) && ansichten.karrenPunkte.length > 0;
    schalten(ansichten.karren, 'hidden', !da);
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
  windZeigen(ansichten, zustand, jetztMs); // ab 1.32.1: Rückenwind des Missionsfliegers
  ichbinZeigen(ansichten, zustand, jetztMs, ministries); // ab 1.41.0: Licht, Flammen, Regenbogen
  feuerZeigen(ansichten, jetztMs); // ab 1.0.0: vor dem Hinweis (Ziel 'flamme')
  hinweisAktualisieren(ansichten, zustand, jetztMs); // ab 0.33.0: Pfeil zu Abholbarem / Leuchten in der Mitte
  for (const m of ministries) {
    const a = ansichten.get(m.id);
    if (!a) continue;
    let gastNr = 0; // ab 0.20.0: mehrere Gäste an einem Ministry (Jona + Elia) nebeneinander, ohne Überlappung
    for (const g of a.gaeste || []) {
      const e = aktiverCharakter(zustand, g.ma.id); // ab 0.38.0: nur gewählte Gäste
      schalten(g.figur, 'hidden', !e);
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
      nachtFensterBild(ansichten.nacht, m.id, gebaut, look); // ab 0.96.0: Fensterlicht nachts
      if (lookWechsel && gebaut) {
        a.gebaeude.classList.remove('look-glanz');
        void a.gebaeude.offsetWidth;
        a.gebaeude.classList.add('look-glanz');
      }
      a.box.classList.toggle('gesperrt', !gebaut);
      a.ring.style.visibility = gebaut ? 'visible' : 'hidden';
      a.ertragPille.style.visibility = gebaut ? 'visible' : 'hidden';
      schalten(a.eins, 'hidden', !gebaut);
      schalten(a.max, 'hidden', !gebaut);
      schalten(a.stufe.querySelector('.balken'), 'hidden', !gebaut);
      schalten(a.bauen, 'hidden', gebaut);
    }

    // Charakter-Figur: erscheint, sobald der Mitarbeiter da ist; Schild „Lvl x“ in der Farbe des Level-Rahmens
    if (a.figur) {
      const level = mitarbeiterLevel(zustand, m.id);
      schalten(a.figur, 'hidden', !gebaut || level <= 0);
      if (level > 0 && a.levelVorher !== level) {
        a.levelVorher = level;
        setzen(a.figurLevel, T.figurLevel(level));
        a.figurLevel.className = 'figur-level lr-' + levelRahmen(level);
      }
    }

    if (!gebaut) {
      setzen(a.stufeText, T.nochNichtGebaut);
      betragSetzen(a.bauen.unten, SYMBOLE.spenden, zahl(m.freischaltKosten));
      schalten(a.bauen, 'disabled', spenden < m.freischaltKosten);
      schalten(a.auto, 'hidden', true);
      continue;
    }

    // Fortschritt. Sehr schnelle Ministries: Ring voll und leuchtend statt laufend (ab 0.7.0)
    const d = dauer(zustand, m);
    const istBereit = bereit(zustand, m);
    const leuchtet = d < REGELN.ringLeuchtenUnterSek;
    // ab 0.69.0 (Performance-Check Claude): in 0,25-%-Schritten (langsame Ministries schreiben nicht mehr jedes Bild) und
    // nur, wenn der Block im Bild ist (.aus-sicht, js/ansicht/welt/sicht.js) – kommt er ins Bild, holt der nächste Takt es nach
    const anteil = leuchtet ? 1 : Math.round(Math.min(1, l.fortschritt / d) * 400) / 400;
    const offset = String(RING * (1 - anteil));
    if (a.ringOffset !== offset && !a.box.classList.contains('aus-sicht')) {
      a.ringOffset = offset;
      a.ringVg.style.strokeDashoffset = offset;
      a.ringTorte.style.strokeDashoffset = String(TORTE * (1 - anteil));
    }
    a.ring.classList.toggle('leuchtet', leuchtet && !istBereit);
    a.ring.classList.toggle('bereit', istBereit);
    schalten(a.muenze, 'hidden', !istBereit); // ab 0.16.0 große leuchtende Münze statt „Einsammeln“
    schalten(a.autoMarke, 'hidden', !l.automatisch);
    betragSetzen(a.ertragPille, SYMBOLE.spenden, zahl(ertrag(zustand, m)));

    // Stufe und Weg zum nächsten Bonus
    const naechster = naechsterBonus(l.stufe);
    const vorher = vorherigerBonus(l.stufe);
    setzen(a.stufeText, T.stufe(l.stufe));
    a.stufeBalken.style.width = prozent((l.stufe - vorher) / (naechster - vorher)) + '%';

    // Kaufen
    const p1 = preis(m, l.stufe, 1);
    betragSetzen(a.eins.unten, SYMBOLE.spenden, zahl(p1));
    schalten(a.eins, 'disabled', spenden < p1);
    const n = maxAnzahl(m, l.stufe, spenden);
    // ab 0.38.0 (Feedback #4, Wunsch Lukas): oben „MAX +n“, unten der Preis für alle n Stufen (gleiche Formel wie beim Kauf)
    setzen(a.max.oben, n > 0 ? T.maxMitAnzahl(n) : T.max);
    if (n > 0) betragSetzen(a.max.unten, SYMBOLE.spenden, zahl(preis(m, l.stufe, n)));
    else if (a.max.unten._betragSymbol) { a.max.unten._betragSymbol = null; a.max.unten._text = null; setzen(a.max.unten, T.nichtsKaufbar); }
    else setzen(a.max.unten, T.nichtsKaufbar);
    schalten(a.max, 'disabled', n <= 0);
    // MAX-Vorschau (ab 0.13.0): grauer Schatten im Stufen-Balken bis dahin, wo man mit MAX käme
    a.maxSchatten.style.width = n > 0 ? Math.round(((l.stufe + n - vorher) / (naechster - vorher)) * 1000) / 10 + '%' : '0%';

    // Automatisieren (ab 0.10.0-4): Knopf immer sichtbar, solange das Ministry nicht automatisiert ist;
    // grau, solange es nicht geht (zu wenig Spenden oder kein Mitarbeiter)
    schalten(a.auto, 'hidden', l.automatisch);
    schalten(a.auto, 'disabled', !kannAutomatisieren(zustand, m));
    betragSetzen(a.auto.unten, SYMBOLE.spenden, zahl(autoPreis(zustand, m)));
  }
  nachtAusrichten(ansichten.nacht); // ab 0.96.0
}
