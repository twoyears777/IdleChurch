// ARCHITEKTUR: Start und Spielschleife. Verbindet Logik, Inhalte und Ansicht.
import { MINISTRIES } from './inhalte/ministries/index.js';
import { REGELN } from './inhalte/regeln.js';
import { TEXTE } from './inhalte/texte.js';
import { laden, speichern, meldungMerken, meldungHolen } from './logik/speicher.js';
import {
  zeitVergeht, nachholen, einsammeln, bauen, stufenKaufen, automatisieren, karteAufsteigen, mitarbeiterAufsteigen,
  meldungZeigen, spendenProSekunde, prestige,
} from './logik/spiel.js';
import { aktiveMinistries, ministryFuer } from './logik/plaetze.js';
import { rahmenBauen, rahmenAktualisieren } from './ansicht/rahmen.js';
import { weltBauen, weltAktualisieren, fliegen } from './ansicht/welt.js';
import { ministryKarteOeffnen, charakterKarteOeffnen, sammlungOeffnen, spendenOeffnen, prestigeOeffnen, kartenAktualisieren, schliessen } from './ansicht/karten.js';
import { offlineMelden } from './ansicht/meldung.js';
import { zahl } from './ansicht/format.js';
import { updatesEinrichten } from './system/update.js';

// MINISTRIES = ganze Sammlung; gespielt wird mit den Ministries auf den Plätzen des Laufs.
const zustand = laden(MINISTRIES);
const aktive = () => aktiveMinistries(zustand);
const welt = document.getElementById('welt');
const inhalt = document.getElementById('welt-inhalt');
const ebene = document.getElementById('ebene');

function sichern() { speichern(zustand, Date.now()); }

const aktionen = {
  einsammeln(m) {
    const betrag = einsammeln(zustand, m);
    if (betrag > 0) { fliegen(ansichten, m.id, '+' + zahl(betrag)); anzeigen(); }
  },
  kaufen(m, anzahl) {
    const r = stufenKaufen(zustand, m, anzahl);
    if (!r.gekauft) return;
    if (r.boni > 0) fliegen(ansichten, m.id, TEXTE.flug.bonus);
    if (r.segen > 0) setTimeout(() => fliegen(ansichten, m.id, TEXTE.flug.segen(r.segen), 'segen'), 350);
    anzeigen(); sichern();
  },
  bauen(m) { if (bauen(zustand, m)) { anzeigen(); sichern(); } },
  automatisieren(m) { if (automatisieren(zustand, m)) { anzeigen(); sichern(); } },
  ministryOeffnen(m) { if (m) ministryKarteOeffnen(ebene, ministryFuer(zustand, m.id), zustand, aktionen); },
  prestigeOeffnen() { prestigeOeffnen(ebene, zustand, aktionen); },
  prestige() {
    const r = prestige(zustand, MINISTRIES);
    if (!r) return;
    schliessen();
    ansichten = weltBauen(inhalt, welt, aktive(), aktionen);
    anzeigen(); sichern();
    const erstes = aktive()[0];
    if (erstes) setTimeout(() => fliegen(ansichten, erstes.id, TEXTE.flug.segen(r.segen), 'segen'), 300);
  },
  sammlungOeffnen() { sammlungOeffnen(ebene, zustand, aktionen); },
  spendenOeffnen() { spendenOeffnen(ebene, zustand, aktionen); },
  charakterOeffnen(ma) { if (ma) charakterKarteOeffnen(ebene, ma, zustand, aktionen); },
  karteAufsteigen(m) { if (karteAufsteigen(zustand, m)) { kartenAktualisieren(zustand); anzeigen(); sichern(); } },
  mitarbeiterAufsteigen(ma) { if (mitarbeiterAufsteigen(zustand, ma.id)) { kartenAktualisieren(zustand); anzeigen(); sichern(); } },
};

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
function zurueck() {
  const { verdient, sek } = nachholen(zustand, aktive(), zustand.zuletzt, Date.now());
  sichern();
  // Kurz weg (unter REGELN.offlineMeldungAbSekunden): keine Meldung, Spenden sind schon gutgeschrieben.
  // Ist noch eine Meldung offen, wird sie trotzdem weiter hochgezählt.
  if (offeneMeldung || meldungZeigen(verdient, sek)) melden(verdient, sek);
  else if (verdient > 0) anzeigen();
}
const gerettet = meldungHolen();
if (gerettet) melden(gerettet.verdient, gerettet.sek);
zurueck();

// ---------- Anzeige ----------
function anzeigen() {
  const proSek = spendenProSekunde(zustand, aktive()).summe; // nur automatisierte Ministries
  rahmenAktualisieren(rahmen, zustand, proSek);
  weltAktualisieren(ansichten, zustand, aktive());
}

// ---------- Spielschleife ----------
let letzte = performance.now();
let seitKarte = 0;
let seitSpeichern = 0;

function schleife(jetzt) {
  const dt = Math.min((jetzt - letzte) / 1000, 1); // größere Lücken holt zurueck() nach
  letzte = jetzt;
  const { ausgezahlt } = zeitVergeht(zustand, aktive(), dt);
  for (const a of ausgezahlt) fliegen(ansichten, a.id, '+' + zahl(a.betrag));
  anzeigen();

  seitKarte += dt;
  if (seitKarte > 0.25) { seitKarte = 0; kartenAktualisieren(zustand); }
  seitSpeichern += dt;
  if (seitSpeichern > REGELN.speichernAlleSek) { seitSpeichern = 0; sichern(); }
  requestAnimationFrame(schleife);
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
updatesEinrichten(() => { sichern(); meldungMerken(offeneMeldung); });

let breiteVorher = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === breiteVorher) return;
  breiteVorher = window.innerWidth;
  ansichten = weltBauen(inhalt, welt, aktive(), aktionen);
  anzeigen();
});
