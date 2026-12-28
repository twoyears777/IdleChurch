// ANSICHT: Ankündigung „Neuer Modus: DESERT“ im Vollbild (ab 1.28.0, Wunsch Lukas 28.12.2026: „dem neuen Modus würdig, genretypisch, Wow-Effekt“,
// umgebaut am selben Tag, weil sie „sehr nichtssagend“ war: Man sieht jetzt, was man im Spiel macht).
// Ablauf: Neuigkeit mit den vieren in ihren Ecken → jeder räumt mit seinem Angriff den Vorgänger weg (Welle, Hering, Hand, Krug) →
// sieben Posaunen, die Mauern von Jericho fallen → das Logo schlägt ein → Regel in einem Satz und der Knopf in den Modus.
// Antippen geht weiter bzw. springt während der Show ans Ende. Texte: TEXTE.match.ankuendigung, Zeiten: MATCH_ANKUENDIGUNG (design/match.js), Aussehen: design/elemente-17u-ankuendigung.css.
// Bewegt werden nur Ort, Größe und Deckkraft (keine Filter, keine Masken): Das iPhone hat schon wegen weniger Speicher die App beendet.
import { TEXTE } from '../inhalte/texte.js';
import { MATCH } from '../inhalte/match.js';
import { ASSETS } from '../../design/assets.js';
import { MATCH_ANKUENDIGUNG as Z, MATCH_SPERRE } from '../../design/match.js';
import { klangEinstellungLesen, spielen } from '../system/klang.js';
import { esc } from './format.js';
import { HORN } from './matchmenue.js';
import { mitte } from '../logik/matchtempo.js';
import { tippSperre } from '../logik/tippsperre.js';

const A = ASSETS.match, FIGUREN = [['mose', 'matchWelle'], ['paulus', 'matchHering'], ['jakob', 'matchGriff'], ['isaak', 'matchKrug']], MAUER = ['turm', 'wand', 'turm', 'tor', 'turm', 'wand', 'turm'];
const BILDER = ['logo', 'strahlen', 'sturm0', 'sturm1', 'flut', 'wurf', 'hand', 'krug-gross', 'platsch', 'jericho-turm', 'jericho-wand', 'jericho-tor', 'truemmer0', 'truemmer1', ...FIGUREN.flatMap(([f]) => [`kampf-${f}`, `${f}-gross`])];
const bild = (name, art, stil = '') => `<img class="${art}" src="${A(name)}" alt=""${stil && ` style="${stil}"`}>`;
const bildDa = (name) => new Promise((ok) => { const b = new Image(); b.onload = b.onerror = ok; b.src = A(name); });
let offen = false;

// los = in den Modus wechseln, zu = „Später“. Merken tut es der Aufrufer (js/main.js). frei() = ist nach dem Laden der Bilder noch immer nichts anderes offen?
// → true, wenn sie da ist; false = später noch einmal versuchen
export async function ankuendigungZeigen(ebene, { los, zu, frei = () => true }) {
  if (offen) return true;
  offen = true;
  const alleDa = await Promise.race([Promise.all(BILDER.map(bildDa)).then(() => true), new Promise((ok) => { setTimeout(ok, Z.bilderWartenMs); })]);
  if (!frei()) { offen = false; return false; }
  const T = TEXTE.match.ankuendigung, N = TEXTE.match.figuren, ton = klangEinstellungLesen().sounds, e = document.createElement('div'); let uhren = [], stufe = 'auf', tastatur = false;
  e.className = 'ma'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', `${T.neu}: ${TEXTE.match.titel}`);
  const beginn = (i) => i * Z.figurAlleMs, akt = ([f], i) => `<div class="ma-akt ${f}" style="--ab:${beginn(i)}ms;--weg:${beginn(i + 1)}ms"><div class="ma-innen">${bild('strahlen', 'ma-schein')}${bild(`kampf-${f}`, 'ma-kaempfer')}<i></i></div><p><b>${esc(N[f].name)}</b>${esc(T.taten[f])}</p>${{ mose: bild('flut', 'ma-flut'), paulus: bild('wurf', 'ma-wurf') + bild('hand', 'ma-hand') }[f] || ''}</div>`;
  e.innerHTML = `<div class="ma-buehne">
      <div class="ma-auf">${FIGUREN.map(([f]) => `<div class="ma-ecke ${f}">${bild(`kampf-${f}`, '')}</div>`).join('')}<div class="ma-schild"><em>${esc(T.neu)}</em><p>${esc(T.auf)}</p></div>${ton ? `<b class="ma-tippen">${esc(T.tippen)}</b>` : ''}</div>
      ${FIGUREN.map(akt).join('')}
      <div class="ma-krug" style="--ab:${beginn(3)}ms">${bild('krug-gross', '')}</div>${bild('platsch', 'ma-platsch', `--ab:${beginn(3)}ms`)}
      <div class="ma-szene">${bild('strahlen', 'ma-strahlen')}
        <div class="ma-truemmer">${Array.from({ length: 6 }, (_, i) => bild(`truemmer${i % 2}`, `t${i}`)).join('')}</div>
        <div class="ma-helden">${FIGUREN.map(([f], i) => bild(`${f}-gross`, `ma-held h${i}`, `--ab:${Z.logoMs + 60 + i * 80}ms`)).join('')}</div>
        <div class="ma-mauer">${MAUER.map((m, i) => bild(`jericho-${m}`, `ma-stein ${m}`, `--ab:${Z.fallMs + Math.abs(i - 3) * 60}ms;--kippt:${(i % 2 ? 1 : -1) * (9 + i)}deg`)).join('')}</div>
        <div class="ma-staub">${Array.from({ length: 8 }, (_, i) => bild(`sturm${i % 2}`, `ma-puff w${i}`)).join('')}</div>
        <div class="ma-posaunen"><span>${Array.from({ length: MATCH.posaunen.anzahl }, (_, i) => `<i style="--ab:${Z.posauneAbMs + i * Z.posauneAlleMs}ms">${HORN}</i>`).join('')}</span><p>${esc(T.jericho)}</p></div>
      </div>
      <img class="ma-logo" src="${A('logo')}" alt="${esc(TEXTE.match.titel)}">
    </div>
    <div class="ma-fuss"><p>${esc(T.satz)}</p><div class="ma-merkmale">${T.merkmale.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
      <button class="ma-los">${esc(T.knopf)}</button><button class="ma-spaeter">${esc(T.spaeter)}</button></div>
    <i class="ma-blitz"></i>`;
  for (const [k, ms] of Object.entries({ jericho: Z.jerichoMs, bebt: Z.posauneAbMs, fall: Z.fallMs, logo: Z.logoMs, fuss: Z.fussMs })) e.style.setProperty(`--${k}`, `${ms}ms`);
  ebene.append(e); document.body.classList.add('fenster-auf', 'welt-verdeckt'); // die Welt darunter ruht und wird nicht gezeichnet

  const buehne = e.querySelector('.ma-buehne'), nach = (ms, tun) => uhren.push(setTimeout(tun, ms)), halt = () => { uhren.forEach(clearTimeout); uhren = []; };
  const ruck = (weit) => !leicht && buehne.animate?.([[0, 0], [-weit, weit * 0.7], [weit * 0.8, -weit * 0.6], [-weit * 0.4, weit * 0.3], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })), { duration: Z.ruckMs });
  // Wie flüssig läuft das Handy? Die letzten Bilder zählen, ein einzelner Hänger nicht
  const zeiten = []; let vorBild = 0, leicht = '';
  const messen = (t) => {
    if (stufe === 'ende' || !e.isConnected) return;
    if (vorBild) { zeiten.push(t - vorBild); if (zeiten.length > Z.messBilder) zeiten.shift(); } vorBild = t;
    if (stufe === 'show' && zeiten.length === Z.messBilder && mitte(zeiten) > Z.zuLangsamMs) ende(); else requestAnimationFrame(messen);
  };
  const sperre = tippSperre(MATCH_SPERRE.ankuendigung); let da = false; const knoepfeDa = () => { if (!da) sperre.an(Date.now()); da = true; }; // Wer ungeduldig tippt, soll nicht aus Versehen „Jetzt spielen“ oder „Später“ treffen
  const ende = () => { if (stufe === 'ende') return; halt(); knoepfeDa(); stufe = 'ende'; e.className = `ma los ende${leicht}`; if (tastatur) e.querySelector('.ma-los').focus({ preventScroll: true }); };
  function show() {
    if (stufe !== 'auf') return;
    halt(); stufe = 'show'; if (mitte(zeiten) > Z.leichtAbMs) leicht = ' leicht'; e.className = `ma los${leicht}`;
    // Was durch ist, fliegt sofort raus: Das hält den Grafikspeicher unter dem der normalen Karte
    const raus = (ms, was) => nach(ms, () => e.querySelectorAll(was).forEach((x) => x.remove()));
    raus(Z.wegMs, '.ma-auf, .ma-flut'); raus(Z.jerichoMs + Z.wegMs, '.ma-akt, .ma-krug, .ma-platsch'); raus(Z.logoMs, '.ma-posaunen'); raus(Z.fussMs, '.ma-mauer');
    FIGUREN.forEach(([f, klang], i) => { if (i < 3) raus(beginn(i + 1) + Z.wegMs, `.ma-akt.${f}`); nach(beginn(i), () => spielen(klang)); nach(beginn(i) + Z.trefferMs, () => { spielen('matchGetroffen'); ruck(9); }); });
    nach(Z.jerichoMs + Z.einschlagMs, () => { spielen('matchPosaune'); ruck(7); });
    nach(Z.fallMs - Z.krachVorMs, () => spielen('matchMauerfall'));
    nach(Z.fallMs, () => ruck(12));
    nach(Z.logoMs + Z.einschlagMs, () => { spielen('matchGetroffen'); ruck(16); try { navigator.vibrate?.(60); } catch { /* iPhone: nichts */ } });
    nach(Z.fussMs, knoepfeDa); nach(Z.fussMs + Z.endeNachMs, ende);
  }
  const weg = (dann) => { halt(); window.removeEventListener('keydown', taste, true); e.remove(); offen = false; document.body.classList.remove('fenster-auf', 'welt-verdeckt'); dann?.(); };
  const taste = (k) => { tastatur = true; if (k.key === 'Escape') { k.preventDefault(); k.stopPropagation(); if (stufe !== 'ende') ende(); else if (!sperre.haelt(Date.now())) weg(zu); } else if (k.key === 'Enter' && stufe !== 'ende') { k.preventDefault(); if (stufe === 'auf') show(); else ende(); } };
  window.addEventListener('keydown', taste, true);
  let seit = 0; // ein Doppeltipp am Anfang soll die Show nicht gleich überspringen
  e.addEventListener('click', (k) => {
    const knopf = da && k.target.closest('.ma-los, .ma-spaeter'); // vorher sind sie unsichtbar: Dann ist es ein Tipp wie jeder andere
    if (knopf && sperre.haelt(Date.now())) return;
    if (knopf && knopf.matches('.ma-los')) { spielen('matchLos'); weg(los); } else if (knopf) { spielen('tipp'); weg(zu); } else if (stufe === 'auf') { seit = Date.now(); show(); } else if (Date.now() - seit > Z.ueberspringenAbMs) ende();
  });
  // Es geht von selbst weiter. Wer Sounds anhat, bekommt mehr Zeit und „Tippen“: Erst nach einer Berührung darf das iPhone Ton machen
  // Kommen die Bilder zu langsam (schlechtes Netz), steht gleich das Endbild da
  if (!alleDa || matchMedia('(prefers-reduced-motion: reduce)').matches) ende(); else { requestAnimationFrame(messen); nach(ton ? Z.mitTonMs : Z.vonSelbstMs, show); }
  return true;
}
