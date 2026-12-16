// LOGIK: Pass „Die gute Rase“ (ab 0.23.0, Wunsch Lukas). Kein HTML, keine Texte, keine Farben.
// Werte und Belohnungen in js/inhalte/pass.js.
//
// Spielstand (dauerhaft, bleibt bei Prestige):
//  dauerhaft.paesse[id] = { start, xp, abgeholt: [Stufen-Index …], fertig, bonusAbgeholt }  (bonusAbgeholt ab 0.80.0)  – pro Pass, damit neue Pässe bei 0 starten
//  dauerhaft.passTempo  = { bis, faktor }  – Geschwindigkeits-Bonus aus dem Pass (läuft in echter Zeit, wie der Tempo-Knopf)
// Lauf (wird bei Prestige zurückgesetzt): lauf.passBoniXp = XP aus Boni in diesem Durchlauf (Obergrenze bonusMaxProLauf).
// Annahme Claude: Der Countdown startet für jeden Spieler beim ersten Start mit 0.23.0 (kein fester Termin).
import { PAESSE, AKTUELLER_PASS } from '../inhalte/pass.js';
import { TRUHEN } from '../inhalte/truhen.js';
import { kartenGeben, truhenKarten } from './karten.js';
import { ertragGesamtProSekunde, spendenGutschreiben } from './spiel.js'; // spendenGutschreiben ab 0.36.0 (B10)
import { aktiveMinistries } from './plaetze.js';
import { segenGutschreiben } from './schnapszahl.js'; // ab 0.46.0: 67-Aufrundung
import { schalterAn } from './schalter.js'; // ab 0.80.0: Bonusstufen hinter Schalter 'passbonus'

const TAG_MS = 24 * 60 * 60 * 1000;

// Ende eines Passes (ms): start + dauerTage, ab 1.3.1 höchstens pass.endeFest (festes Ende für alle Spieler)
export function passEnde(pass, s) {
  const ende = s.start + pass.dauerTage * TAG_MS;
  return Number.isFinite(pass.endeFest) ? Math.min(ende, pass.endeFest) : ende;
}

export function passFuer(id) {
  return PAESSE.find((p) => p.id === id) || null;
}

// XP für Stufe n (1-basiert), auf 5 gerundet
export function xpFuerStufe(pass, n) {
  return Math.max(5, Math.round((pass.xpStufe1 * pass.xpWachstum ** (n - 1)) / 5) * 5);
}

// Legt den aktuellen Pass im Spielstand an (beim Start). Ist er abgelaufen: gutschreiben (falls so eingestellt)
// und ggf. den nächsten Pass starten. Rückgabe: true, wenn sich etwas geändert hat (dann speichern).
export function passSichern(zustand, jetzt, zufall = Math.random) {
  const d = zustand.dauerhaft;
  if (!d.paesse || typeof d.paesse !== 'object') d.paesse = {};
  let id = AKTUELLER_PASS;
  let geaendert = false;
  for (let schutz = 0; id && schutz < 20; schutz++) {
    const pass = passFuer(id);
    if (!pass) return geaendert;
    let s = d.paesse[id];
    if (!s) { s = d.paesse[id] = { start: jetzt, xp: 0, abgeholt: [], fertig: false, bonusStartXp: xpBisFertig(pass) }; geaendert = true; }
    if (jetzt < passEnde(pass, s)) return geaendert;
    if (!s.fertig) {
      s.fertig = true;
      geaendert = true;
      if (pass.nachAblauf === 'gutschreiben') {
        for (let i = 0; i < pass.stufen.length; i++) if (stufeErreicht(pass, s, i) && !s.abgeholt.includes(i)) belohnungGeben(zustand, pass, s, i, jetzt, zufall);
        // ab 1.2.0: offene Bonusstufen auch gutschreiben
        const b = passBonus(pass, s);
        if (b?.offen > 0) { s.bonusAbgeholt = b.verdient; segenGutschreiben(zustand, b.segen); }
      }
    }
    if (!pass.folgt) return geaendert;
    if (!d.paesse[pass.folgt]) d.paesse[pass.folgt] = { start: Math.max(passEnde(pass, s), s.start), // ab 1.3.1: neue Spieler nach endeFest starten den Folge-Pass sofort
       xp: 0, abgeholt: [], fertig: false, bonusStartXp: xpBisFertig(passFuer(pass.folgt)) };
    id = pass.folgt;
  }
  return geaendert;
}

// Laufender Pass: { pass, stand } oder null (keiner oder abgelaufen → Symbol verschwindet)
export function aktiverPass(zustand, jetzt) {
  const paesse = zustand.dauerhaft.paesse || {};
  let id = AKTUELLER_PASS;
  for (let schutz = 0; id && schutz < 20; schutz++) {
    const pass = passFuer(id);
    const s = paesse[id];
    if (!pass || !s) return null;
    // ab 1.5.2: ein abgeschlossener Pass (fertig) lebt nicht wieder auf, wenn die Uhr zurückgestellt wird
    if (!s.fertig && jetzt >= s.start && jetzt < passEnde(pass, s)) return { pass, stand: s };
    if (!s.fertig && jetzt < s.start) return null;
    id = pass.folgt;
  }
  return null;
}

// ab 0.56.0 (Go Lukas 07.12.2026): Pass ohne Nachfolger ist abgelaufen, aber noch in der Abholfrist (pass.abholTage)
// und hat Erreichtes, das noch nicht abgeholt ist → { pass, stand, bis } (bis = Ende der Frist, ms), sonst null.
// In der Frist gibt es keine neuen XP (passXp nutzt aktiverPass); danach verfällt der Rest.
export function passAbholfrist(zustand, jetzt) {
  const paesse = zustand.dauerhaft.paesse || {};
  let id = AKTUELLER_PASS;
  for (let schutz = 0; id && schutz < 20; schutz++) {
    const pass = passFuer(id);
    const s = paesse[id];
    if (!pass || !s) return null;
    const ende = passEnde(pass, s);
    if (jetzt < ende) return null; // läuft noch (oder Uhr vor dem Start)
    if (pass.folgt) { id = pass.folgt; continue; }
    const bis = ende + (pass.abholTage || 0) * TAG_MS;
    if (jetzt >= bis || offeneStufen(pass, s) === 0) return null;
    return { pass, stand: s, bis };
  }
  return null;
}

// Laufender Pass oder Pass in der Abholfrist (für Symbol und Fenster): { pass, stand, frist } – frist = Ende der Abholfrist (ms) oder 0
export function sichtbarerPass(zustand, jetzt) {
  const a = aktiverPass(zustand, jetzt);
  if (a) return { ...a, frist: 0 };
  const f = passAbholfrist(zustand, jetzt);
  return f ? { pass: f.pass, stand: f.stand, frist: f.bis } : null;
}

// Sekunden bis zum Ende des laufenden Passes (0 = keiner); ab 0.56.0 in der Abholfrist: bis zum Ende der Frist
export function passRest(zustand, jetzt) {
  const a = aktiverPass(zustand, jetzt);
  if (a) return Math.max(0, (passEnde(a.pass, a.stand) - jetzt) / 1000);
  const f = passAbholfrist(zustand, jetzt);
  return f ? Math.max(0, (f.bis - jetzt) / 1000) : 0;
}

// XP-Stand: erreichte Stufen, XP in der aktuellen Stufe und benötigte XP
export function passFortschritt(pass, s) {
  let rest = s.xp;
  let stufe = 0;
  while (stufe < pass.stufen.length && rest >= xpFuerStufe(pass, stufe + 1)) { rest -= xpFuerStufe(pass, stufe + 1); stufe++; }
  const fertig = stufe >= pass.stufen.length;
  const noetig = fertig ? 0 : xpFuerStufe(pass, stufe + 1);
  return { stufe, xp: fertig ? 0 : rest, noetig, anteil: fertig ? 1 : rest / noetig, fertig };
}

function stufeErreicht(pass, s, i) {
  return passFortschritt(pass, s).stufe > i;
}

// Pass-XP gutschreiben. quelle = Schlüssel aus pass.xp (truhe, korb, questTruhe, karteVerbessert, prestige, bonus).
// Boni: pro Durchlauf höchstens bonusMaxProLauf XP. Rückgabe: gutgeschriebene XP.
export function passXp(zustand, quelle, menge = 1, jetzt = Date.now()) {
  const a = aktiverPass(zustand, jetzt);
  if (!a || !(menge > 0)) return 0;
  let xp = (a.pass.xp[quelle] || 0) * menge;
  if (quelle === 'bonus') {
    const schon = zustand.lauf.passBoniXp || 0;
    xp = Math.max(0, Math.min(xp, a.pass.xp.bonusMaxProLauf - schon));
    zustand.lauf.passBoniXp = schon + xp;
  }
  a.stand.xp += xp;
  return xp;
}

function offeneStufen(pass, s) {
  const { stufe } = passFortschritt(pass, s);
  let n = 0;
  for (let i = 0; i < stufe; i++) if (!s.abgeholt.includes(i)) n++;
  return n;
}

// Wie viele erreichte Stufen warten aufs Abholen (rote Zahl am Symbol); ab 0.56.0 auch in der Abholfrist; ab 0.80.0 plus Bonusstufen
export function passAbholbar(zustand, jetzt) {
  const a = sichtbarerPass(zustand, jetzt);
  return a ? offeneStufen(a.pass, a.stand) + (passBonus(a.pass, a.stand)?.offen || 0) : 0;
}

// ---------- Bonusstufen (ab 0.80.0, Wunsch Lukas 10.12.2026) ----------
// Nach der letzten Stufe zählen Pass-XP weiter: je bonusXp eine Bonusstufe mit Segen (abwechselnd aus pass.bonus.segen).
// Gezählt ab bonusStartXp (Lukas: alte XP über Stufe 25 zählen nicht, man fängt bei 25 mit 0 an). Beim ersten Laden mit
// 0.80.0 setzt passErgaenzen bonusStartXp = max(XP, XP bis Stufe 25) und merkt die alten Über-XP in bonusAltXp
// (Lukas: „speicher die mal, falls Spieler rumheulen“). Nur mit Schalter 'passbonus'.
export function bonusXp(pass) {
  if (!pass.bonus) return 0;
  return Math.max(5, Math.round((xpFuerStufe(pass, pass.stufen.length) * pass.bonus.xpAnteil) / 5) * 5);
}

function xpBisFertig(pass) {
  let summe = 0;
  for (let n = 1; n <= pass.stufen.length; n++) summe += xpFuerStufe(pass, n);
  return summe;
}

// Segen der Bonusstufe nr (1-basiert)
export function bonusSegen(pass, nr) {
  const liste = pass.bonus.segen;
  return liste[(nr - 1) % liste.length];
}

// Stand der Bonusstufen oder null (kein Bonus, Schalter aus oder letzte Stufe noch nicht erreicht)
// → { verdient, abgeholt, offen, segen (offen zusammen), xp, noetig, anteil, naechsterSegen }
export function passBonus(pass, s) {
  if (!pass?.bonus || !s || !schalterAn('passbonus') || !passFortschritt(pass, s).fertig) return null;
  const noetig = bonusXp(pass);
  const start = Math.max(xpBisFertig(pass), Number.isFinite(s.bonusStartXp) ? s.bonusStartXp : 0);
  const ueber = Math.max(0, s.xp - start);
  const verdient = Math.floor(ueber / noetig);
  const abgeholt = Math.min(Math.floor(s.bonusAbgeholt || 0), verdient);
  let segen = 0;
  for (let nr = abgeholt + 1; nr <= verdient; nr++) segen += bonusSegen(pass, nr);
  const xp = ueber - verdient * noetig;
  return { verdient, abgeholt, offen: verdient - abgeholt, segen, xp, noetig, anteil: xp / noetig, naechsterSegen: bonusSegen(pass, verdient + 1) };
}

// Alle offenen Bonusstufen auf einmal abholen (auch in der Abholfrist). Rückgabe: { anzahl, segen } oder null
export function passBonusAbholen(zustand, jetzt) {
  const a = sichtbarerPass(zustand, jetzt);
  const b = a && passBonus(a.pass, a.stand);
  if (!b || b.offen <= 0) return null;
  a.stand.bonusAbgeholt = b.verdient;
  return { anzahl: b.offen, segen: segenGutschreiben(zustand, b.segen) };
}

// Status einer Stufe für die Anzeige: 'abgeholt' | 'bereit' | 'gesperrt'
export function stufeStatus(pass, s, i) {
  if (s.abgeholt.includes(i)) return 'abgeholt';
  return stufeErreicht(pass, s, i) ? 'bereit' : 'gesperrt';
}

// Belohnung einer Stufe abholen. Rückgabe: { art, karten, segen, spenden, truhe, tempo } oder null
export function passAbholen(zustand, i, jetzt, zufall = Math.random) {
  const a = sichtbarerPass(zustand, jetzt); // ab 0.56.0: auch in der Abholfrist
  if (!a || stufeStatus(a.pass, a.stand, i) !== 'bereit') return null;
  return belohnungGeben(zustand, a.pass, a.stand, i, jetzt, zufall);
}

function belohnungGeben(zustand, pass, s, i, jetzt, zufall) {
  s.abgeholt.push(i);
  return belohnungAuszahlen(zustand, pass.stufen[i], jetzt, zufall);
}

// Eine Belohnung (Art wie in js/inhalte/pass.js) gutschreiben. Ab 0.58.0 auch für die Login-Serie (js/logik/loginserie.js).
// Rückgabe: { art, karten, segen, spenden, truhe, tempo }
export function belohnungAuszahlen(zustand, b, jetzt, zufall = Math.random) {
  const r = { art: b.art, karten: [], segen: 0, spenden: 0, truhe: null, tempo: null };
  if (b.art === 'segen') {
    r.segen = segenGutschreiben(zustand, b.menge);
  } else if (b.art === 'spenden') {
    r.spenden = ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)) * b.minuten * 60;
    r.spenden = spendenGutschreiben(zustand, r.spenden);
  } else if (b.art === 'tempo') {
    // startet sofort (Wunsch Lukas). Läuft noch einer, gilt der stärkere Faktor und die Zeit wird angehängt (Annahme Claude).
    const t = zustand.dauerhaft.passTempo;
    const laeuft = passTempoLaeuft(t, jetzt);
    // ab 0.36.0 (B9): start merken – steht die Uhr vor dem Start, gilt das Tempo nicht (vorher: Uhr zurück = fast 2 Tage Tempo)
    zustand.dauerhaft.passTempo = { start: laeuft ? (t.start || jetzt) : jetzt, bis: (laeuft ? t.bis : jetzt) + b.minuten * 60000, faktor: laeuft ? Math.max(t.faktor, b.faktor) : b.faktor };
    r.tempo = { faktor: b.faktor, minuten: b.minuten };
  } else if (b.art === 'truhe') {
    const truhe = TRUHEN.find((t) => t.id === b.truhe);
    if (truhe) {
      r.truhe = truhe.id;
      // ab 1.5.2: Inhalt wie gekauft, also auch mit der Episch-Chance der Truhe (fehlte); weiter ohne Legendär und ohne Garantie
      r.karten = kartenGeben(zustand, truhenKarten(zustand, truhe.karten, truhe.selteneChance || 0, zufall, truhe.sehrSelteneChance || 0, truhe.ultraSelteneChance || 0, truhe.epischeChance || 0));
      if (zufall() < truhe.spendenChance) {
        r.spenden = ertragGesamtProSekunde(zustand, aktiveMinistries(zustand)) * truhe.spendenMinuten * 60;
        r.spenden = spendenGutschreiben(zustand, r.spenden);
      }
    }
  } else if (b.art === 'karte') {
    r.karten = kartenGeben(zustand, Array.from({ length: b.anzahl }, () => ({ art: 'charakter', id: b.charakter })));
  }
  return r;
}

// Geschwindigkeits-Bonus aus dem Pass gerade jetzt (1 = keiner)
// ab 0.36.0 (B9): nur zwischen start und bis (alte Stände ohne start: höchstens die Dauer bis „bis“ wie vorher)
function passTempoLaeuft(t, jetzt) {
  return !!t && t.bis > jetzt && jetzt >= (t.start || 0);
}
export function passTempoFaktor(zustand, jetzt) {
  const t = zustand.dauerhaft.passTempo;
  return passTempoLaeuft(t, jetzt) ? t.faktor : 1;
}

// Restsekunden des Pass-Tempos (0 = keins)
export function passTempoRest(zustand, jetzt) {
  const t = zustand.dauerhaft.passTempo;
  return passTempoLaeuft(t, jetzt) ? (t.bis - jetzt) / 1000 : 0;
}

// Spielstand prüfen (aus speicher.js → ergaenzen): kaputte Werte reparieren, alte Stände ohne Pass bekommen {}.
export function passErgaenzen(lauf, dauerhaft) {
  const zahl = (w) => (typeof w === 'number' && Number.isFinite(w) && w >= 0 ? w : 0);
  const alt = dauerhaft.paesse && typeof dauerhaft.paesse === 'object' && !Array.isArray(dauerhaft.paesse) ? dauerhaft.paesse : {};
  dauerhaft.paesse = {};
  for (const [id, s] of Object.entries(alt)) {
    const pass = passFuer(id);
    if (!pass || !s || typeof s !== 'object') continue;
    const abgeholt = Array.isArray(s.abgeholt) ? s.abgeholt : [];
    dauerhaft.paesse[id] = {
      start: zahl(s.start), xp: zahl(s.xp), fertig: s.fertig === true, bonusAbgeholt: Math.floor(zahl(s.bonusAbgeholt)), // bonusAbgeholt ab 0.80.0
      // ab 0.80.0: Start der Bonusstufen; fehlt er (Spielstand von vor 0.80.0), zählen bisherige XP über Stufe 25 nicht (Lukas)
      bonusStartXp: typeof s.bonusStartXp === 'number' && Number.isFinite(s.bonusStartXp) && s.bonusStartXp >= 0 ? s.bonusStartXp : Math.max(zahl(s.xp), xpBisFertig(pass)),
      bonusAltXp: typeof s.bonusAltXp === 'number' && Number.isFinite(s.bonusAltXp) && s.bonusAltXp >= 0 ? s.bonusAltXp : Math.max(0, zahl(s.xp) - xpBisFertig(pass)),
      abgeholt: [...new Set(abgeholt.filter((i) => Number.isInteger(i) && i >= 0 && i < pass.stufen.length))],
    };
  }
  const t = dauerhaft.passTempo;
  dauerhaft.passTempo = t && typeof t === 'object' && zahl(t.bis) > 0 && zahl(t.faktor) >= 1 ? { start: Math.min(zahl(t.start), zahl(t.bis)), bis: zahl(t.bis), faktor: zahl(t.faktor) } : null;
  lauf.passBoniXp = zahl(lauf.passBoniXp);
}
