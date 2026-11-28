// Start und Spielschleife von Idle Church.
import { MINISTRIES } from './ministries/index.js';
import { laden, speichern } from './core/speicher.js';
import {
  zeitVergeht, offlineNachholen, starten, freischalten, stufenKaufen, karteVerbessern,
} from './core/spiel.js';
import { ertragProSekunde, ertragProZyklus } from './core/formeln.js';
import { formatZahl, formatDauer } from './core/zahlen.js';
import { karteBauen, karteAktualisieren, zahlFliegen } from './ui/welt.js';
import { ministryKarteOeffnen, ministryKarteAktualisieren } from './ui/ministrykarte.js';

const zustand = laden(MINISTRIES);
const welt = document.getElementById('welt');
const inhalt = document.getElementById('welt-inhalt');
const ebene = document.getElementById('ebene');
const spendenWert = document.getElementById('spenden-wert');
const segenWert = document.getElementById('segen-wert');
const proSek = document.getElementById('pro-sek');

const aktionen = {
  starten(m) { if (starten(zustand, m)) aktualisieren(); },
  kaufen(m, anzahl) { if (stufenKaufen(zustand, m, anzahl)) { aktualisieren(); speichern(zustand); } },
  freischalten(m) { if (freischalten(zustand, m)) { aktualisieren(); speichern(zustand); } },
  karteOeffnen(m) { ministryKarteOeffnen(ebene, m, zustand, aktionen); },
  karteVerbessern(m, art) {
    if (karteVerbessern(zustand, m, art)) { ministryKarteAktualisieren(); aktualisieren(); speichern(zustand); }
  },
};

let ansichten = karteBauen(inhalt, welt, MINISTRIES, aktionen);

// ---------- Offline-Einnahmen ----------
function offlineMelden(verdient, sek) {
  if (verdient <= 0) return;
  const box = document.createElement('div');
  box.className = 'hintergrund';
  const m = document.createElement('div');
  m.className = 'meldung';
  m.innerHTML = `
    <h2>Willkommen zurück!</h2>
    <p>Während du weg warst (${formatDauer(sek)}):</p>
    <div class="gross">🪙 +${formatZahl(verdient)}</div>
    <button>Super!</button>`;
  const zu = () => { box.remove(); m.remove(); };
  m.querySelector('button').addEventListener('click', zu);
  box.addEventListener('click', zu);
  ebene.append(box, m);
}

function nachholen() {
  const { verdient, sek } = offlineNachholen(zustand, MINISTRIES, zustand.zuletzt);
  zustand.zuletzt = Date.now();
  speichern(zustand);
  offlineMelden(verdient, sek);
}
nachholen();

// ---------- Anzeige ----------
function setzen(e, text) { if (e._text !== text) { e._text = text; e.textContent = text; } }

function aktualisieren() {
  setzen(spendenWert, formatZahl(zustand.lauf.spenden));
  setzen(segenWert, formatZahl(zustand.dauerhaft.segen));
  // pro Sekunde: nur Ministries, die automatisch laufen
  let summe = 0;
  for (const m of MINISTRIES) {
    const l = zustand.lauf.ministries[m.id];
    const k = zustand.dauerhaft.karten[m.id];
    if (l.stufe > 0 && k.mitarbeiter) summe += ertragProSekunde(m, l.stufe, k);
  }
  setzen(proSek, summe > 0 ? `· +${formatZahl(summe)}/s` : '');
  karteAktualisieren(ansichten, zustand, MINISTRIES);
}

// ---------- Spielschleife ----------
let letzte = performance.now();
let seitKarte = 0;
let seitSpeichern = 0;

function schleife(jetzt) {
  const dt = Math.min((jetzt - letzte) / 1000, 1); // große Lücken holt nachholen() nach
  letzte = jetzt;

  const { ausgezahlt } = zeitVergeht(zustand, MINISTRIES, dt);
  for (const id of ausgezahlt) {
    const m = MINISTRIES.find((x) => x.id === id);
    const l = zustand.lauf.ministries[id];
    zahlFliegen(ansichten, id, '+' + formatZahl(ertragProZyklus(m, l.stufe, zustand.dauerhaft.karten[id])));
  }
  aktualisieren();

  seitKarte += dt;
  if (seitKarte > 0.25) { seitKarte = 0; ministryKarteAktualisieren(); }

  seitSpeichern += dt;
  if (seitSpeichern > 5) { seitSpeichern = 0; speichern(zustand); }

  requestAnimationFrame(schleife);
}
requestAnimationFrame(schleife);

// ---------- App im Hintergrund / wieder da ----------
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    speichern(zustand);
    zustand.zuletzt = Date.now();
  } else {
    nachholen();
    letzte = performance.now();
  }
});
window.addEventListener('pagehide', () => speichern(zustand));

let breiteVorher = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === breiteVorher) return;
  breiteVorher = window.innerWidth;
  ansichten = karteBauen(inhalt, welt, MINISTRIES, aktionen);
  aktualisieren();
});
