// ANSICHT: Kopfzeile (Segen, Spenden, Prestige) und untere Leiste.
// Ab 1.37.0 (Wunsch Lukas): Rangliste unten in der Leiste, Einstellungen als Zahnrad auf der Karte. Aussehen: design/elemente-17x-hud.css.
import { TEXTE } from '../inhalte/texte.js';
import { spielen } from '../system/klang.js'; // Sounds (ab 0.59.2)
import { SYMBOLE, ANIMATION, QUEST_SYMBOLE, QUEST_TRUHE_BILD, truheBild } from '../../design/aussehen.js';
import { kannPrestige, etwasVerbesserbar } from '../logik/spiel.js';
import { tempoStatus } from '../logik/tempo.js';
import { questFertig, questAnteil } from '../logik/quests.js';
import { QUESTS_GLEICHZEITIG } from '../inhalte/quests.js';
import { etwasEinsammelbar } from '../logik/erfolge.js';
import { etwasImShop, korbBereit } from '../logik/truhen.js';
import { loginSerieBereit } from '../logik/loginserie.js'; // ab 0.58.0
import { sichtbarerPass, passAbholbar, passTempoFaktor, passTempoRest } from '../logik/pass.js';
import { MINISTRIES } from '../inhalte/ministries/index.js';
import { ALLE_CHARAKTERE } from '../inhalte/mitarbeiter/index.js';
import { zahl, setzen, esc, prozent } from './format.js';
import { eventKnopfSymbol } from '../../design/eventwelt.js';
import { schalten } from './dom.js'; // ab 0.60.0

export function rahmenBauen(kopf, leiste, aktionen) {
  kopf.innerHTML = `
    <button class="waehrung spenden" data-kopf="spenden" aria-label="${esc(TEXTE.spendenUebersicht.titel)}">
      <span class="w-symbol">${SYMBOLE.spenden}</span>
      <div class="w-text"><span class="w-wert" data-wert="spenden">0</span>
        <span class="w-name"><span class="w-pro-sek"></span></span></div>
    </button>
    <button class="waehrung prestige" data-kopf="prestige" aria-label="${esc(TEXTE.prestige.titel)}">
      <span class="w-symbol">${SYMBOLE.prestige}</span>
      <div class="w-text"><span class="w-wert" data-wert="prestige">0</span></div>
    </button>
    <button class="waehrung segen" data-name="segen" aria-label="${esc(TEXTE.waehrung.namen.segen)}">
      <span class="w-symbol">${SYMBOLE.segen}</span>
      <div class="w-text"><span class="w-wert" data-wert="segen">0</span></div>
    </button>`;
  kopf.querySelector('[data-kopf="spenden"]').addEventListener('click', aktionen.spendenOeffnen);
  kopf.querySelector('[data-kopf="prestige"]').addEventListener('click', aktionen.prestigeOeffnen);
  // ab 0.16.0: Symbole ohne eigenes Fenster zeigen beim Antippen kurz ihren Namen als Sprechblase
  kopf.querySelectorAll('[data-name]').forEach((k) => k.addEventListener('click', () => nameZeigen(k)));
  const L = TEXTE.leiste;
  // ab 0.21.0 (Wunsch Lukas): zwei Knöpfe statt „Karten“, jeder öffnet nur seinen Bereich der Kartenübersicht
  const aktiv = { ministries: () => aktionen.sammlungOeffnen('ministry'), charaktere: () => aktionen.sammlungOeffnen('charakter'), shop: aktionen.shopOeffnen, erfolge: aktionen.erfolgeOeffnen,
    rangliste: aktionen.ranglisteOeffnen }; // ab 1.37.0 (Wunsch Lukas: wichtig, war oben zu klein) statt der Einstellungen
  const name = { ...L, rangliste: TEXTE.rangliste.knopf };
  leiste.innerHTML = ['ministries', 'charaktere', 'shop', 'erfolge', 'rangliste']
    .map((k) => `<button class="leiste-knopf ${aktiv[k] ? 'haupt' : ''}" data-leiste="${k}" ${aktiv[k] ? '' : 'disabled'}>
      <span>${SYMBOLE[k]}</span><small>${esc(name[k])}</small></button>`)
    .join('');
  // Abzeichen „GRATIS!“ über dem Shop-Symbol, solange der Kollekten-Korb bereit ist (ab 0.20.0, Wunsch Lukas)
  const gratis = document.createElement('span');
  gratis.className = 'gratis-abzeichen';
  schalten(gratis, 'hidden', true);
  gratis.setAttribute('aria-hidden', 'true');
  gratis.innerHTML = `${SYMBOLE.gratis}<b>${esc(L.gratis)}</b>`;
  leiste.querySelector('[data-leiste="shop"]').appendChild(gratis);
  leiste.addEventListener('click', (e) => {
    const k = e.target.closest('[data-leiste]');
    if (k && aktiv[k.dataset.leiste]) aktiv[k.dataset.leiste]();
  });
  // Einstellungen (ab 1.37.0): kleines Zahnrad unten links über der Leiste, gegenüber vom Tempo-Knopf
  const zahnrad = document.createElement('button');
  zahnrad.className = 'einstellungen-knopf';
  zahnrad.innerHTML = `<span>${SYMBOLE.einstellungen}</span>`;
  zahnrad.setAttribute('aria-label', L.einstellungen);
  zahnrad.addEventListener('click', aktionen.einstellungenOeffnen);
  document.body.appendChild(zahnrad);
  // Tempo-Knopf (ab 0.17.0, Faktor REGELN.tempoFaktor): unten rechts über der Leiste, liegt auf der Spielwelt (nicht auf dem Holz)
  const tempo = document.createElement('button');
  tempo.className = 'tempo-knopf';
  tempo.dataset.phase = 'bereit';
  tempo.innerHTML = `<span class="tempo-bild">${SYMBOLE.tempoKnopf}</span>
    <svg class="tempo-ring" viewBox="0 0 40 40" aria-hidden="true"><circle class="tempo-ring-vg" cx="20" cy="20" r="18" pathLength="100"/></svg>
    <span class="tempo-faktor">${esc(TEXTE.tempo.faktorLabel)}</span><span class="tempo-zeit"></span>`;
  tempo.setAttribute('aria-label', TEXTE.tempo.knopf);
  tempo.addEventListener('click', aktionen.tempoStarten);
  document.body.appendChild(tempo);
  // Quests mit Quest-Truhe (ab 0.19.0; ab 0.19.1 oben in der Mitte; ab 0.19.3 drei nebeneinander, Wunsch Lukas)
  const questLeiste = document.createElement('div');
  questLeiste.className = 'quests';
  const quests = [];
  for (let i = 0; i < QUESTS_GLEICHZEITIG; i++) {
    const q = document.createElement('button');
    q.className = 'quest';
    q.innerHTML = `<span class="quest-titel"></span>
      <span class="quest-unten"><span class="quest-symbol"></span><span class="quest-balken"><i></i><span class="quest-stand"></span></span></span>
      <span class="quest-truhe">${truheBild(QUEST_TRUHE_BILD)}</span>`;
    q.addEventListener('click', () => aktionen.questTruheOeffnen(i));
    questLeiste.appendChild(q);
    quests.push({ knopf: q, art: null, symbol: q.querySelector('.quest-symbol'), titel: q.querySelector('.quest-titel'),
      fuellung: q.querySelector('.quest-balken i'), stand: q.querySelector('.quest-stand') });
  }
  document.body.appendChild(questLeiste);
  // Pass „Die gute Rase“ (ab 0.23.0, Wunsch Lukas): Symbol rechts unter den Quests, rote Zahl = Belohnungen zum Abholen
  const pass = document.createElement('button');
  pass.className = 'pass-knopf';
  schalten(pass, 'hidden', true);
  pass.innerHTML = `<span class="pass-bild">${SYMBOLE.pass}</span><span class="pass-zahl" hidden></span><span class="pass-tempo" hidden></span>`;
  pass.setAttribute('aria-label', TEXTE.pass.knopf);
  pass.addEventListener('click', aktionen.passOeffnen);
  document.body.appendChild(pass);
  // Event-Knöpfe (ab 0.24.0, Wunsch Lukas: rechts unter dem Pass): wechseln in den Event-Lauf, nur während eines Events sichtbar.
  // Ab 0.50.0 (Wunsch Lukas: Rave Night parallel zu Weihnachten) je laufendem Event ein Knopf, untereinander.
  const eventKnoepfe = new Map(); // Event-id → Knopf
  // Feedback-Button (ab 0.23.0, Wunsch Lukas): ab 1.39.1 unten links rechts neben dem Zahnrad; nur eingeloggt sichtbar
  const feedback = document.createElement('button');
  feedback.className = 'feedback-knopf';
  schalten(feedback, 'hidden', true);
  feedback.innerHTML = `<span class="feedback-bild">${SYMBOLE.feedback}</span>`;
  feedback.setAttribute('aria-label', TEXTE.feedback.knopf);
  feedback.addEventListener('click', aktionen.feedbackOeffnen);
  document.body.appendChild(feedback);
  // Minispiel-Idee (ab 1.43.0, Wunsch Lukas): rechts neben dem Feedback, Schalter 'spielidee'. Muss direkt nach dem Feedback stehen (CSS)
  const idee = document.createElement('button');
  idee.className = 'idee-knopf';
  schalten(idee, 'hidden', true);
  idee.innerHTML = `<span>${SYMBOLE.spielidee}</span>`;
  idee.setAttribute('aria-label', TEXTE.spielidee.knopf);
  idee.addEventListener('click', aktionen.spielideeOeffnen);
  document.body.appendChild(idee);
  // Login-Serie (ab 0.58.0, Wunsch Lukas): links unter den Quests, gegenüber vom Pass, rote Markierung = heute abholbar
  const serie = document.createElement('button');
  serie.className = 'serie-knopf';
  serie.innerHTML = `<span class="serie-knopf-bild">${SYMBOLE.loginSerie}</span><span class="serie-punkt" hidden></span>`;
  serie.setAttribute('aria-label', TEXTE.loginSerie.knopf);
  serie.addEventListener('click', aktionen.loginSerieOeffnen);
  document.body.appendChild(serie);
  const r = {
    serie, seriePunkt: serie.querySelector('.serie-punkt'),
    eventKnoepfe, eventOeffnen: aktionen.eventOeffnen, eventSichtbar: aktionen.eventSichtbar,
    feedback, feedbackSichtbar: aktionen.feedbackSichtbar,
    idee, spielideeSichtbar: aktionen.spielideeSichtbar,
    pass, passZahl: pass.querySelector('.pass-zahl'), passTempo: pass.querySelector('.pass-tempo'),
    quests,
    tempo, tempoZeit: tempo.querySelector('.tempo-zeit'),
    spenden: kopf.querySelector('[data-wert="spenden"]'),
    segen: kopf.querySelector('[data-wert="segen"]'),
    segenKasten: kopf.querySelector('.waehrung.segen'),
    segenSymbol: kopf.querySelector('.waehrung.segen .w-symbol'),
    segenUnterwegs: 0, // Segen, der gerade zum Konto fliegt und noch nicht angezeigt wird (ab 0.9.0)
    proSek: kopf.querySelector('.w-pro-sek'),
    prestige: kopf.querySelector('[data-wert="prestige"]'),
    prestigeKnopf: kopf.querySelector('[data-kopf="prestige"]'),
    ministriesKnopf: leiste.querySelector('[data-leiste="ministries"]'),
    charaktereKnopf: leiste.querySelector('[data-leiste="charaktere"]'),
    erfolgeKnopf: leiste.querySelector('[data-leiste="erfolge"]'),
    shopKnopf: leiste.querySelector('[data-leiste="shop"]'),
    gratis,
    spendenKasten: kopf.querySelector('.waehrung.spenden'),
    spendenForm: '', // Form von Betrag und „+x/s“ (Ziffern egal), bei der die Spenden-Schrift zuletzt eingepasst wurde
  };
  // ab 0.34.0: Feld wird breiter/schmaler (Prestige/Segen wachsen, Drehen, Schrift geladen) → Spenden neu einpassen
  if (window.ResizeObserver) new ResizeObserver(() => spendenEinpassen(r)).observe(r.spendenKasten);
  document.fonts?.ready.then(() => spendenEinpassen(r));
  return r;
}

// Spenden-Betrag oben: steht genau in der Mitte des Felds (ab 1.37.0, Wunsch Lukas), „+x/s“ darunter, Münze rechts. Er ist
// höchstens --spenden-gross groß und wird bei langen Zahlen kleiner, damit er die Münze nie berührt. Nur Ansicht, keine Spielwerte.
function spendenEinpassen(r) {
  const k = r.spendenKasten;
  if (!k.isConnected || !k.clientWidth) return;
  const gross = parseFloat(getComputedStyle(k).getPropertyValue('--spenden-gross')) || 27;
  k.style.setProperty('--spenden-schrift', `${gross}px`);
  const wert = r.spenden.getBoundingClientRect().width;
  const muenze = k.querySelector('.w-symbol').getBoundingClientRect();
  const feld = k.getBoundingClientRect();
  const platz = feld.width - 2 * (feld.right - muenze.left + 5); // links gleich viel frei wie rechts, sonst wäre es nicht mittig
  if (wert > platz && platz > 0) k.style.setProperty('--spenden-schrift', `${Math.max(12, Math.floor(gross * (platz / wert) * 2) / 2)}px`);
}

function nameZeigen(knopf) {
  knopf.querySelector('.namens-blase')?.remove();
  const b = document.createElement('span');
  b.className = 'namens-blase';
  b.textContent = TEXTE.waehrung.namen[knopf.dataset.name] || '';
  knopf.append(b);
  setTimeout(() => b.remove(), ANIMATION.namensBlaseMs);
}

export function rahmenAktualisieren(r, zustand, proSek) {
  setzen(r.spenden, zahl(zustand.lauf.spenden));
  segenZeigen(r, zustand);
  setzen(r.prestige, zahl(zustand.dauerhaft.prestige));
  for (const e of [r.segen, r.prestige]) e.classList.toggle('lang', e.textContent.length > 5); // ab 1.37.0: schmale Felder
  // ab 0.40.3 (Performance-Check): die Punkte sind teuer (alle Erfolge/Karten durchrechnen) – höchstens 4× pro Sekunde
  const t = performance.now();
  if (!(t - (r.punkteZeit ?? -Infinity) < ANIMATION.hinweisPunkteAbstandMs)) {
    r.punkteZeit = t;
    r.prestigeKnopf.classList.toggle('bereit', kannPrestige(zustand)); // leuchtet, wenn Prestige geht
    // Punkt an Ministries bzw. Charaktere, wenn mindestens eine Karte dieses Bereichs genug Karten fürs nächste Level hat (ab 0.21.0 getrennt)
    r.ministriesKnopf.classList.toggle('hinweis', etwasVerbesserbar(zustand, MINISTRIES, []));
    r.charaktereKnopf.classList.toggle('hinweis', etwasVerbesserbar(zustand, [], ALLE_CHARAKTERE));
    // Punkt am Erfolge-Symbol, wenn eine Erfolgs-Stufe aufs Einsammeln wartet
    r.erfolgeKnopf.classList.toggle('hinweis', etwasEinsammelbar(zustand));
    // Punkt am Shop-Symbol nur, wenn der Kollekten-Korb bereit ist (ab 0.21.0: bezahlbare Truhen zählen nicht mehr)
    r.shopKnopf.classList.toggle('hinweis', etwasImShop(zustand));
  }
  const gratisDa = korbBereit(zustand, Date.now()); // ab 0.20.0: Abzeichen „GRATIS!“, auch wenn man nicht im Shop ist
  if (r.gratis.hidden === gratisDa) {
    schalten(r.gratis, 'hidden', !gratisDa);
    r.shopKnopf.setAttribute('aria-label', gratisDa ? `${TEXTE.leiste.shop}: ${TEXTE.leiste.gratis}` : TEXTE.leiste.shop);
  }
  setzen(r.proSek, proSek > 0 ? ' ' + TEXTE.proSekunde(zahl(proSek)) : '');
  const form = (r.spenden.textContent + '|' + r.proSek.textContent).replace(/\d/g, '0'); // ab 0.34.0: nur bei neuer Länge/Einheit messen
  if (form !== r.spendenForm) { r.spendenForm = form; spendenEinpassen(r); }
  tempoZeigen(r, zustand);
  questZeigen(r, zustand);
  passZeigen(r, zustand);
  eventKnoepfeZeigen(r);
  const fb = !!r.feedbackSichtbar?.(); // Feedback nur eingeloggt (ab 0.23.0)
  if (r.feedback.hidden === fb) r.feedback.hidden = !fb;
  const si = !!r.spielideeSichtbar?.(); // ab 1.43.0
  if (r.idee.hidden === si) r.idee.hidden = !si;
  serieZeigen(r, zustand);
}

// Login-Serie (ab 0.58.0): rote Markierung, solange heute ein Tag abholbar ist
function serieZeigen(r, zustand) {
  const bereit = loginSerieBereit(zustand, Date.now());
  if (r.seriePunkt.hidden === bereit) {
    schalten(r.seriePunkt, 'hidden', !bereit);
    r.serie.setAttribute('aria-label', bereit ? `${TEXTE.loginSerie.knopf} · ${TEXTE.loginSerie.bereit}` : TEXTE.loginSerie.knopf);
  }
}

// Pass-Symbol (ab 0.23.0): nur solange der Pass läuft (ab 0.56.0 auch in der Abholfrist, solange noch etwas abholbar ist); rote Zahl = abholbare Stufen; darunter die Restzeit eines Pass-Tempos
function passZeigen(r, zustand) {
  const jetzt = Date.now();
  const da = !!sichtbarerPass(zustand, jetzt);
  if (r.pass.hidden === da) r.pass.hidden = !da;
  if (!da) return;
  const n = passAbholbar(zustand, jetzt);
  if (r.passZahl.hidden === n > 0) r.passZahl.hidden = !(n > 0);
  setzen(r.passZahl, n > 0 ? String(n) : '');
  const label = n > 0 ? `${TEXTE.pass.knopf} · ${TEXTE.pass.abholbar(n)}` : TEXTE.pass.knopf;
  if (r.pass.getAttribute('aria-label') !== label) r.pass.setAttribute('aria-label', label);
  const rest = passTempoRest(zustand, jetzt);
  if (r.passTempo.hidden === rest > 0) r.passTempo.hidden = !(rest > 0);
  setzen(r.passTempo, rest > 0 ? TEXTE.pass.tempoKurz(passTempoFaktor(zustand, jetzt), rest) : '');
}

// Quests (ab 0.19.0, ab 0.19.3 drei): Symbol, Titel, Balken „x/y“; geschafft = Truhe wackelt, Balken sagt „Öffnen!“
function questZeigen(r, zustand) {
  const T = TEXTE.quests;
  r.quests.forEach((el, i) => {
    const q = zustand.lauf.quests?.[i];
    // ab 0.35.0: mit der Prüfung „Nur 1 Quest“ gibt es weniger Quests – die übrigen Felder verschwinden
    if (el.knopf.hidden !== !q) el.knopf.hidden = !q;
    if (!q) return;
    if (el.art !== q.art) {
      el.art = q.art;
      el.symbol.innerHTML = QUEST_SYMBOLE[q.art] || '';
      setzen(el.titel, T.titel[q.art] || '');
    }
    const fertig = questFertig(zustand, i);
    el.knopf.classList.toggle('fertig', fertig);
    schalten(el.knopf, 'disabled', !fertig && q.art !== 'karren'); // ab 0.56.0 (Feedback #12): Karren-Quest antippbar → scrollt zum Karren
    const breite = prozent(questAnteil(zustand, i), 1) + '%';
    if (el.fuellung.style.width !== breite) el.fuellung.style.width = breite;
    const stand = T.stand(zahl(Math.floor(q.stand)), zahl(q.ziel));
    setzen(el.stand, fertig ? T.fertig : stand);
    const label = fertig ? T.oeffnen : `${T.titel[q.art]} ${stand}`;
    if (el.knopf.getAttribute('aria-label') !== label) el.knopf.setAttribute('aria-label', label);
  });
}

// Tempo-Knopf (ab 0.17.0, Entscheidung Lukas): während das Tempo läuft der Countdown auf dem Knopf,
// beim Abklingen ist er grau und ein Ring füllt sich, bis er wieder bereit ist.
function tempoZeigen(r, zustand) {
  const s = tempoStatus(zustand, Date.now());
  if (r.tempo.dataset.phase !== s.phase) {
    r.tempo.dataset.phase = s.phase;
    schalten(r.tempo, 'disabled', s.phase !== 'bereit');
    if (s.phase === 'bereit') r.tempo.setAttribute('aria-label', TEXTE.tempo.knopf);
  }
  // ab 0.20.0: Timer „0:42“ über der Uhr in beiden Phasen; Ring leert sich beim Boost und füllt sich beim Abklingen
  setzen(r.tempoZeit, s.phase === 'bereit' ? '' : TEXTE.tempo.rest(s.rest));
  if (s.phase !== 'bereit') r.tempo.style.setProperty('--tempo-anteil', (s.phase === 'aktiv' ? 1 - s.anteil : s.anteil).toFixed(3));
  if (s.phase !== 'bereit') {
    const text = s.phase === 'aktiv' ? TEXTE.tempo.aktiv(s.rest) : TEXTE.tempo.abklingen(s.rest);
    if (r.tempo.getAttribute('aria-label') !== text) r.tempo.setAttribute('aria-label', text);
  }
}

function segenZeigen(r, zustand) {
  setzen(r.segen, zahl(Math.max(0, zustand.dauerhaft.segen - r.segenUnterwegs)));
}

// Segen fliegt vom Ministry zum Segen-Konto oben (ab 0.9.0, Wunsch Lukas). Die Anzeige zählt erst
// beim Ankommen hoch und pulsiert kurz. Spiellogik unverändert: der Segen ist schon gutgeschrieben.
export function segenZumKonto(r, zustand, von, betrag) {
  if (!(betrag > 0)) return;
  spielen('segen');
  r.segenUnterwegs += betrag;
  segenZeigen(r, zustand);
  setTimeout(() => {
    const ziel = r.segenSymbol.getBoundingClientRect();
    const start = von ? von.getBoundingClientRect() : ziel;
    const x = start.left + start.width / 2;
    const y = Math.min(Math.max(start.top, 0), window.innerHeight);
    const f = document.createElement('div');
    f.className = 'segen-flieger';
    f.innerHTML = `<span class="sf-symbol">${SYMBOLE.segen}</span><span class="sf-zahl">+${esc(zahl(betrag))}</span>`;
    f.style.setProperty('--x', x + 'px');
    f.style.setProperty('--y', y + 'px');
    f.style.setProperty('--dx', (ziel.left + ziel.width / 2 - x) + 'px');
    f.style.setProperty('--dy', (ziel.top + ziel.height / 2 - y) + 'px');
    f.style.setProperty('--dauer', ANIMATION.segenZumKontoMs + 'ms');
    document.body.appendChild(f);
    setTimeout(() => {
      f.remove();
      r.segenUnterwegs = Math.max(0, r.segenUnterwegs - betrag);
      segenZeigen(r, zustand);
      r.segenKasten.classList.remove('puls');
      void r.segenKasten.offsetWidth; // Animation neu starten
      r.segenKasten.classList.add('puls');
    }, ANIMATION.segenZumKontoMs);
  }, ANIMATION.segenFlugNachBonusMs);
}

// Karte von Daniel fliegt zum Karten-Knopf unten in der Leiste (ab 0.10.0-4, Wunsch Lukas: Animation wie beim Segen).
// Spiellogik unverändert: die Karten sind schon gutgeschrieben, der Knopf pulsiert beim Ankommen.
export function karteZurLeiste(r, von, anzahl) {
  if (!(anzahl > 0)) return;
  spielen('karteFliegt');
  // ab 0.21.0: die Karte kann Ministry oder Charakter sein, daher fliegt sie zwischen beide Knöpfe, beide pulsieren
  const a = r.ministriesKnopf.getBoundingClientRect();
  const b = r.charaktereKnopf.getBoundingClientRect();
  const ziel = { left: Math.min(a.left, b.left), top: a.top, width: Math.max(a.right, b.right) - Math.min(a.left, b.left), height: a.height };
  const start = von ? von.getBoundingClientRect() : ziel;
  const x = start.left + start.width / 2;
  const y = Math.min(Math.max(start.top, 0), window.innerHeight);
  const f = document.createElement('div');
  f.className = 'segen-flieger karten-flieger';
  f.innerHTML = `<span class="sf-symbol">${SYMBOLE.karte}</span><span class="sf-zahl">+${esc(zahl(anzahl))}</span>`;
  f.style.setProperty('--x', x + 'px');
  f.style.setProperty('--y', y + 'px');
  f.style.setProperty('--dx', (ziel.left + ziel.width / 2 - x) + 'px');
  f.style.setProperty('--dy', (ziel.top + ziel.height / 2 - y) + 'px');
  f.style.setProperty('--dauer', ANIMATION.karteZurLeisteMs + 'ms');
  document.body.appendChild(f);
  setTimeout(() => {
    f.remove();
    for (const k of [r.ministriesKnopf, r.charaktereKnopf]) {
      k.classList.remove('puls');
      void k.offsetWidth; // Animation neu starten
      k.classList.add('puls');
    }
  }, ANIMATION.karteZurLeisteMs);
}

// Event-Knöpfe (ab 0.50.0): r.eventSichtbar() liefert die laufenden Events [{ id, name, bilder }] (leer ohne Event)
function eventKnoepfeZeigen(r) {
  const liste = r.eventSichtbar?.() || [];
  for (const [id, k] of r.eventKnoepfe) if (!liste.some((e) => e.id === id)) { k.remove(); r.eventKnoepfe.delete(id); }
  liste.forEach((ev, i) => {
    let k = r.eventKnoepfe.get(ev.id);
    if (!k) {
      k = document.createElement('button');
      k.className = 'event-knopf';
      k.dataset.eventKnopf = ev.id;
      k.innerHTML = `<span class="event-bild">${eventKnopfSymbol(ev.bilder)}</span><span class="event-ab" hidden></span>`;
      k.setAttribute('aria-label', ev.name);
      k.addEventListener('click', () => r.eventOeffnen(ev.id));
      document.body.appendChild(k);
      r.eventKnoepfe.set(ev.id, k);
    }
    if (k.style.getPropertyValue('--event-nr') !== String(i)) k.style.setProperty('--event-nr', String(i));
    k.classList.toggle('mit-pass', !r.pass.hidden);
    const ab = k.querySelector('.event-ab'); // ab 0.50.0: Schild „ab 18:00“, solange das Event nur angekündigt ist
    if (ab.textContent !== ev.bald) { ab.textContent = ev.bald; ab.hidden = !ev.bald; }
  });
}
