// ARCHITEKTUR: Start und Spielschleife. Verbindet Logik, Inhalte und Ansicht.
import { MINISTRIES } from './inhalte/ministries/index.js';
import { REGELN } from './inhalte/regeln.js';
import { TEXTE } from './inhalte/texte.js';
import { laden, speichern, meldungMerken, meldungHolen } from './logik/speicher.js';
import {
  zeitVergeht, nachholen, einsammeln, bauen, stufenKaufen, automatisieren, karteAufsteigen, mitarbeiterAufsteigen,
  meldungZeigen, spendenProSekunde, prestige, kannPrestige,
} from './logik/spiel.js';
import { aktiveMinistries, ministryFuer } from './logik/plaetze.js';
import { rahmenBauen, rahmenAktualisieren, segenZumKonto, karteZurLeiste } from './ansicht/rahmen.js';
import { weltBauen, weltAktualisieren, fliegen, auszahlungFliegen, karrenAbfahren } from './ansicht/welt.js';
import { ministryKarteOeffnen, charakterKarteOeffnen, sammlungOeffnen, spendenOeffnen, prestigeOeffnen, erfolgeOeffnen, erfolgOeffnen, shopOeffnen, belohnungOeffnen, ranglisteOeffnen, einstellungenOeffnen, kartenAktualisieren, schliessen, levelHochZeigen, prestigeAnimieren } from './ansicht/karten.js';
import { truheFuer, truheKaufen, korbAbholen } from './logik/truhen.js';
import { zeitSegenPruefen, zeitSegenAbholen, zeitKartenAbholen, zeitSpendenAbholen } from './logik/zeitsegen.js';
import { karrenEinsammeln } from './logik/karren.js';
import { tempoStarten, tempoFaktor } from './logik/tempo.js';
import { kartenSumme } from './logik/karten.js';
import { questSichern, questZaehlen, questPruefen, questTruheOeffnen } from './logik/quests.js';
import { charakterFuer } from './inhalte/mitarbeiter/index.js';
import { offlineMelden, hinweisZeigen } from './ansicht/meldung.js';
import { alleErfolgStaende, erfolgEinsammeln } from './logik/erfolge.js';
import { erfolgAussehen, ANIMATION, SYMBOLE } from '../design/aussehen.js';
import { zahl } from './ansicht/format.js';
import { updatesEinrichten } from './system/update.js';
import { bildschirmEinrichten } from './system/bildschirm.js';
import { bilderVorladen } from './system/vorladen.js';
import { vorladePfade } from '../design/assets.js';
import { TRUHEN, KOLLEKTEN_KORB } from './inhalte/truhen.js';
import { ALLE_CHARAKTERE } from './inhalte/mitarbeiter/index.js';
import { profilLaden, profilSpeichern, spitznamePruefen, meldenNoetig } from './logik/profil.js';
import { eintragen, lesen } from './system/rangliste.js';

// MINISTRIES = ganze Sammlung; gespielt wird mit den Ministries auf den Plätzen des Laufs.
const zustand = laden(MINISTRIES);
const aktive = () => aktiveMinistries(zustand);
const welt = document.getElementById('welt');
const inhalt = document.getElementById('welt-inhalt');
const ebene = document.getElementById('ebene');

function sichern() { speichern(zustand, Date.now()); }

// ---------- Rangliste (ab 0.12.0, Wunsch Lukas) ----------
// Profil (Spitzname + anonyme Kennung) liegt getrennt vom Spielstand auf dem Gerät.
// Gemeldet wird nur mit Spitznamen und nur, wenn sich Prestige geändert hat (oder der Name).
const profil = profilLaden();
let meldetGerade = null;
let einstellungenDaten = { name: '', meldung: null }; // Daten des offenen Einstellungen-Fensters
function ranglisteMelden() {
  if (!meldenNoetig(profil, zustand.dauerhaft.prestige)) return Promise.resolve(true);
  if (meldetGerade) return meldetGerade;
  const prestigeJetzt = zustand.dauerhaft.prestige;
  meldetGerade = eintragen(profil, prestigeJetzt)
    .then(() => { profil.gemeldet = prestigeJetzt; profilSpeichern(profil); return true; })
    .catch(() => false) // offline o. Ä.: beim nächsten Start oder Prestige nochmal
    .finally(() => { meldetGerade = null; });
  return meldetGerade;
}

const aktionen = {
  einsammeln(m) {
    const betrag = einsammeln(zustand, m);
    if (betrag > 0) { fliegen(ansichten, m.id, '+' + zahl(betrag)); anzeigen(); }
  },
  kaufen(m, anzahl) {
    const r = stufenKaufen(zustand, m, anzahl);
    if (!r.gekauft) return;
    questZaehlen(zustand, 'stufen', r.gekauft); // Quest „Baue Ministries aus“ (ab 0.19.0)
    if (r.boni > 0) fliegen(ansichten, m.id, TEXTE.flug.bonus);
    if (r.segen > 0) segenZumKonto(rahmen, zustand, ansichten.get(m.id)?.box, r.segen); // fliegt zum Segen-Konto (ab 0.9.0)
    if (r.karten > 0) setTimeout(() => fliegen(ansichten, m.id, TEXTE.flug.karte(r.karten), 'karte'), ANIMATION.karteFlugNachBonusMs);
    anzeigen(); sichern();
  },
  bauen(m) { if (bauen(zustand, m)) { anzeigen(); sichern(); } },
  // Tempo-Knopf (ab 0.17.0): alle Ministries 1 Minute lang REGELN.tempoFaktor-mal so schnell, danach Abklingzeit
  tempoStarten() {
    if (!tempoStarten(zustand, Date.now())) return;
    for (const m of aktive()) if (zustand.lauf.ministries[m.id]?.stufe > 0) fliegen(ansichten, m.id, TEXTE.flug.tempo);
    anzeigen(); sichern();
  },
  automatisieren(m) { if (automatisieren(zustand, m)) { anzeigen(); sichern(); } },
  ministryOeffnen(m) { if (m) ministryKarteOeffnen(ebene, ministryFuer(zustand, m.id), zustand, aktionen); },
  prestigeOeffnen() { prestigeOeffnen(ebene, zustand, aktionen); },
  // ab 0.21.0: erst die Prestige-Animation, beim Höhepunkt läuft der eigentliche Neustart (prestigeAusfuehren)
  prestige() {
    if (!kannPrestige(zustand)) return;
    prestigeAnimieren(() => aktionen.prestigeAusfuehren());
  },
  prestigeAusfuehren() {
    const r = prestige(zustand, MINISTRIES);
    if (!r) return;
    questSichern(zustand); // neuer Lauf = neue Quests (Lukas, ab 0.19.0)
    schliessen();
    ansichten = weltBauen(inhalt, welt, aktive(), aktionen);
    anzeigen(); sichern();
    const erstes = aktive()[0];
    if (erstes) setTimeout(() => fliegen(ansichten, erstes.id, TEXTE.flug.segen(r.segen), 'segen'), ANIMATION.segenFlugNachPrestigeMs);
    if (r.karten.length) belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.belohnung.prestige, truhe: null, karten: r.karten, spenden: 0 });
    ranglisteMelden();
  },
  ranglisteOeffnen() {
    const daten = { status: 'laedt', liste: [], hatName: !!profil.spitzname };
    ranglisteOeffnen(ebene, zustand, aktionen, daten);
    ranglisteMelden()
      .then(() => lesen(profil.kennung, REGELN.ranglisteAnzahl))
      .then((liste) => { daten.status = 'fertig'; daten.liste = liste; })
      .catch(() => { daten.status = 'fehler'; })
      .finally(() => kartenAktualisieren(zustand));
  },
  einstellungenOeffnen() {
    einstellungenDaten = { name: profil.spitzname, meldung: null };
    einstellungenOeffnen(ebene, zustand, aktionen, einstellungenDaten);
  },
  spitznameSpeichern(text) {
    const p = spitznamePruefen(text);
    const daten = einstellungenDaten; // Fenster bleibt offen und zeigt die Meldung
    daten.name = p.ok ? p.name : text;
    daten.meldung = p.fehler;
    kartenAktualisieren(zustand);
    if (!p.ok) return;
    if (p.name !== profil.spitzname) { profil.spitzname = p.name; profil.gemeldet = -1; profilSpeichern(profil); }
    daten.meldung = 'gespeichert';
    kartenAktualisieren(zustand);
    ranglisteMelden().then((ok) => { if (!ok) { daten.meldung = 'offline'; kartenAktualisieren(zustand); } });
  },
  shopOeffnen() { shopOeffnen(ebene, zustand, aktionen); },
  truheKaufen(id) {
    const truhe = truheFuer(id);
    const r = truheKaufen(zustand, truhe);
    if (!r) return;
    questZaehlen(zustand, 'truhen');
    const name = TEXTE.shop.truhen[id]?.name || id;
    belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.belohnung.truhe(name), truhe: id, karten: r.karten, spenden: r.spenden });
    anzeigen(); sichern();
  },
  korbAbholen() {
    const r = korbAbholen(zustand, Date.now());
    if (!r) return;
    questZaehlen(zustand, 'truhen'); // der stündliche Korb zählt mit (Lukas)
    belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.belohnung.truhe(TEXTE.shop.korb.name), truhe: 'korb', karten: r.karten, spenden: 0, segen: r.segen });
    anzeigen(); sichern();
  },
  sammlungOeffnen() { sammlungOeffnen(ebene, zustand, aktionen); },
  erfolgeOeffnen() { erfolgeOeffnen(ebene, zustand, aktionen); },
  erfolgOeffnen(id) { erfolgOeffnen(ebene, zustand, aktionen, id); },
  erfolgEinsammeln(id) {
    if (erfolgEinsammeln(zustand, id) > 0) { kartenAktualisieren(zustand); anzeigen(); sichern(); }
  },
  spendenOeffnen() { spendenOeffnen(ebene, zustand, aktionen); },
  charakterOeffnen(ma) { if (ma) charakterKarteOeffnen(ebene, ma, zustand, aktionen); },
  // König David (ab 0.9.0-6): Segen über dem Kopf antippen → fliegt zum Konto, neuer Countdown
  zeitSegenEinsammeln(ma, von) {
    const segen = zeitSegenAbholen(zustand, ma, Date.now());
    if (segen > 0) { segenZumKonto(rahmen, zustand, von, segen); kartenAktualisieren(zustand); anzeigen(); sichern(); }
  },
  // Timotheus (ab 0.18.0): Spenden über dem Kopf antippen → Betrag fliegt über dem ersten Ministry hoch, neuer Countdown
  zeitSpendenEinsammeln(ma, von) {
    const betrag = zeitSpendenAbholen(zustand, ma, Date.now(), aktive());
    const erstes = aktive().find((m) => zustand.lauf.ministries[m.id]?.stufe > 0);
    if (betrag > 0 && erstes) fliegen(ansichten, erstes.id, '+' + zahl(betrag));
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Bibel-Karren (ab 0.15.0): Karren auf dem Weg antippen → Segen fliegt zum Konto, Karren verschwindet
  karrenEinsammeln(von) {
    const ort = von.getBoundingClientRect(); // vor dem Ausblenden merken, von dort fliegt der Segen los
    const segen = karrenEinsammeln(zustand, Date.now());
    if (segen > 0) questZaehlen(zustand, 'karren');
    if (segen > 0) { karrenAbfahren(von); segenZumKonto(rahmen, zustand, { getBoundingClientRect: () => ort }, segen); kartenAktualisieren(zustand); anzeigen(); sichern(); }
  },
  // Daniel (ab 0.10.0-4): Karte über dem Kopf antippen → fliegt zum Karten-Knopf, neuer Countdown.
  // Wird dabei eine Karte neu freigeschaltet, zeigt ein Hinweis oben, welche (Vorschlag Claude).
  zeitKartenEinsammeln(ma, von) {
    const karten = zeitKartenAbholen(zustand, ma, Date.now());
    if (!karten.length) return;
    karteZurLeiste(rahmen, von, kartenSumme(karten));
    const neu = karten.find((k) => k.neu);
    if (neu) {
      const name = neu.art === 'ministry' ? MINISTRIES.find((m) => m.id === neu.id)?.name : charakterFuer(neu.id)?.name;
      setTimeout(() => hinweisZeigen(ebene, SYMBOLE.karte, TEXTE.flug.neueKarte, name || '', aktionen.sammlungOeffnen, 'toast-neu'), ANIMATION.karteZurLeisteMs);
    }
    kartenAktualisieren(zustand); anzeigen(); sichern();
  },
  // Quest-Truhe (ab 0.19.0): geschaffte Quest antippen → Truhe öffnet sich, nächste Quest
  questTruheOeffnen(i) { // ab 0.19.3: i = welche der 3 Quests
    const r = questTruheOeffnen(zustand, i);
    if (!r) return;
    belohnungOeffnen(ebene, zustand, aktionen, { titel: TEXTE.quests.belohnung, truhe: 'holz', karten: r.karten, spenden: r.spenden, segen: r.segen });
    anzeigen(); sichern();
  },
  // ab 0.20.0: Level-Up-Animation auf der Karte (Wunsch Lukas)
  karteAufsteigen(m) { if (karteAufsteigen(zustand, m)) { questZaehlen(zustand, 'ministryLevel'); kartenAktualisieren(zustand); levelHochZeigen(zustand.dauerhaft.karten[m.id]?.level); anzeigen(); sichern(); } },
  mitarbeiterAufsteigen(ma) { if (mitarbeiterAufsteigen(zustand, ma.id)) { questZaehlen(zustand, 'charakterLevel'); kartenAktualisieren(zustand); levelHochZeigen(zustand.dauerhaft.mitarbeiter[ma.id]?.level); anzeigen(); sichern(); } },
};

zeitSegenPruefen(zustand, Date.now()); // ab 0.9.0-6
questSichern(zustand); // ab 0.19.0 Quests (ab 0.19.3 immer drei)
const rahmen = rahmenBauen(document.getElementById('kopf'), document.getElementById('leiste'), aktionen);
let ansichten = weltBauen(inhalt, welt, aktive(), aktionen);

// ---------- Weggelegt: verpasste Zeit nachholen ----------
// offeneMeldung: die gerade angezeigte Meldung. Lädt die App wegen eines Updates neu,
// wird sie gemerkt und danach wieder gezeigt (sonst wäre sie einfach weg).
let offeneMeldung = null;
function melden(verdient, sek) {
  if (verdient <= 0) return;
  if (offeneMeldung) { verdient += offeneMeldung.verdient; sek += offeneMeldung.sek; }
  offeneMeldung = { verdient, sek };
  offlineMelden(ebene, verdient, sek, () => { offeneMeldung = null; });
}
// Ab 0.17.0 (Lukas: Timer liefen nach dem Schließen nicht weiter): nachgeholt wird ab dem letzten Bild der
// Spielschleife (tickZuletzt) oder dem letzten Speichern, je nachdem, was später war – so wird nichts doppelt gezählt.
let tickZuletzt = 0;
function zurueck() {
  const jetztMs = Date.now();
  const ab = Math.max(zustand.zuletzt || 0, tickZuletzt) || null;
  tickZuletzt = jetztMs;
  const { verdient, sek } = nachholen(zustand, aktive(), ab, jetztMs);
  sichern();
  // Kurz weg (unter REGELN.offlineMeldungAbSekunden): keine Meldung, Spenden sind schon gutgeschrieben.
  // Ist noch eine Meldung offen, wird sie trotzdem weiter hochgezählt.
  if (offeneMeldung || meldungZeigen(verdient, sek)) melden(verdient, sek);
  else if (verdient > 0) anzeigen();
}
const gerettet = meldungHolen();
if (gerettet) melden(gerettet.verdient, gerettet.sek);
zurueck();
ranglisteMelden(); // z. B. wenn beim letzten Prestige kein Netz da war

// ---------- Anzeige ----------
function anzeigen() {
  const proSek = spendenProSekunde(zustand, aktive()).summe; // nur automatisierte Ministries
  questPruefen(zustand); // Zuwachs bei Segen/Spenden für die Quest (ab 0.19.0)
  rahmenAktualisieren(rahmen, zustand, proSek);
  weltAktualisieren(ansichten, zustand, aktive());
}

// ---------- Erfolge: Hinweis, sobald eine neue Stufe geschafft ist ----------
// Gemerkt wird, wie viele Stufen je Erfolg erreicht sind (beim Start ohne Hinweis).
const erfolgeErreicht = () => Object.fromEntries(alleErfolgStaende(zustand).map((s) => [s.erfolg.id, s.erreicht]));
let erfolgeVorher = erfolgeErreicht();
function erfolgePruefen() {
  const jetzt = erfolgeErreicht();
  for (const s of alleErfolgStaende(zustand)) {
    if (s.erreicht > (erfolgeVorher[s.erfolg.id] ?? 0)) {
      const T = TEXTE.erfolge;
      const name = s.erfolg.id === 'rang' ? T.rang : T[s.erfolg.id].name;
      hinweisZeigen(ebene, erfolgAussehen(s.erfolg.id).symbol, T.erreicht, `${name} · ${T.stufe(s.erreicht, s.stufenGesamt)}`, aktionen.erfolgeOeffnen);
      break; // mehrere gleichzeitig (z. B. mit Sammler-Rang): der erste reicht, der Punkt an der Leiste zeigt den Rest
    }
  }
  erfolgeVorher = jetzt;
}

// Bilder der Kartenübersicht, des Shops und der Karten im Leerlauf vorladen (ab 0.20.0, Wunsch Lukas)
requestAnimationFrame(() => requestAnimationFrame(() => bilderVorladen(vorladePfade({
  ministries: MINISTRIES.map((m) => m.id), charaktere: ALLE_CHARAKTERE.map((c) => c.id),
  truhen: [...TRUHEN.map((t) => t.id), KOLLEKTEN_KORB.id], seltenheiten: REGELN.seltenheiten,
}))));

// ---------- Spielschleife ----------
let letzte = performance.now();
let seitKarte = 0;
let seitSpeichern = 0;

// Die nächste Runde wird zuerst angemeldet: Geht in einem Bild etwas schief, läuft das Spiel
// trotzdem weiter (vorher blieb es stehen). Der Fehler steht einmal in der Konsole.
let fehlerGemeldet = false;
function schleife(jetzt) {
  requestAnimationFrame(schleife);

  try {
    schritt(jetzt);
  } catch (fehler) {
    letzte = jetzt;
    if (!fehlerGemeldet) { fehlerGemeldet = true; console.error(fehler); }
  }
}
function schritt(jetzt) {
  // Ab 0.17.0: Lücke nach echter Uhrzeit prüfen. iOS meldet das Zurückkommen in die Homebildschirm-App nicht
  // immer (kein visibilitychange) – dann holt die Spielschleife die verpasste Zeit selbst nach, bevor gespeichert wird.
  const jetztMs = Date.now();
  if (tickZuletzt && jetztMs - tickZuletzt > REGELN.lueckeNachholenAbSek * 1000) {
    letzte = jetzt;
    zurueck();
    return;
  }
  tickZuletzt = jetztMs;
  const dt = Math.max(0, Math.min((jetzt - letzte) / 1000, 1)); // größere Lücken holt zurueck() nach
  letzte = jetzt;
  const { ausgezahlt } = zeitVergeht(zustand, aktive(), dt, tempoFaktor(zustand, jetztMs)); // ab 0.17.0 mit Tempo-Knopf
  for (const a of ausgezahlt) auszahlungFliegen(ansichten, a.id, a.betrag, jetzt);
  anzeigen();

  seitKarte += dt;
  if (seitKarte > 0.25) {
    seitKarte = 0;
    if (zeitSegenPruefen(zustand, Date.now())) sichern(); // Countdown für neu freigeschaltete Charaktere (ab 0.9.0-6)
    kartenAktualisieren(zustand); erfolgePruefen();
  }
  seitSpeichern += dt;
  if (seitSpeichern > REGELN.speichernAlleSek) { seitSpeichern = 0; sichern(); }
}
requestAnimationFrame(schleife);

// ---------- App weg / wieder da ----------
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sichern();
  } else {
    zurueck();
    letzte = performance.now();
  }
});
window.addEventListener('pagehide', sichern);

// ---------- Automatische Updates (Homebildschirm-App) ----------
bildschirmEinrichten();
updatesEinrichten(() => { sichern(); meldungMerken(offeneMeldung); },
  (version) => hinweisZeigen(ebene, SYMBOLE.level, TEXTE.update.titel, TEXTE.update.text(version), null, 'toast-update')); // ab 0.19.3

let breiteVorher = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === breiteVorher) return;
  breiteVorher = window.innerWidth;
  ansichten = weltBauen(inhalt, welt, aktive(), aktionen);
  anzeigen();
});
