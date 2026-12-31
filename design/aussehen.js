// DESIGN: wie die Dinge aussehen, die per JavaScript gezeichnet werden.
// Bilder (Assets) kommen über design/assets.js – fehlt ein Bild, gilt der Platzhalter hier.
import { ASSETS, bild, bildKlein } from './assets.js';
// Farben, Symbole, Abstände der Karte. Alles Optische, das nicht ins CSS passt.

// Pro Ministry (Schlüssel = id aus js/inhalte/ministries/*.js)
const MINISTRY_FARBEN = {
  bibel:       { dach: '#7fa37a', dachHell: '#a3c29d', wand: '#fbf1dc' },
  orgel:       { dach: '#9a7fb8', dachHell: '#bba3d3', wand: '#f6efe6' },
  jugendkreis: { dach: '#d9824f', dachHell: '#eba57a', wand: '#fcefe0' },
  senioren:    { dach: '#c96f73', dachHell: '#de9396', wand: '#fbeee8' },
  lobpreis:    { dach: '#5f8fae', dachHell: '#86afc9', wand: '#eef2ee' },
  kinderkirche:       { dach: '#e0a83c', dachHell: '#f0c66e', wand: '#fdf3dc' },
  kirchenchor:        { dach: '#7a8f5a', dachHell: '#9fb47e', wand: '#f4f0e2' },
  jugendgottesdienst: { dach: '#b85c4a', dachHell: '#d4826f', wand: '#fbece4' },
  // ab 0.16.0 (erst mit der Karte dabei)
  krabbelgruppe:      { dach: '#d95b4a', dachHell: '#ec8a7a', wand: '#fdf1e6' },
  blasorchester:      { dach: '#3f7f6a', dachHell: '#6aa58f', wand: '#f4efe2' },
  pfadfinder:         { dach: '#6b8a3e', dachHell: '#93b062', wand: '#f2ecd8' },
  jungschar:          { dach: '#8a5a3a', dachHell: '#b07f5c', wand: '#f7ecdf' },
  kirchencafe:        { dach: '#a8483c', dachHell: '#c9706a', wand: '#f8ebe4' },
  // ab 1.32.1 (Schalter 'neueministries'); Farben aus den 3D-Modellen
  gemeindegarten:     { dach: '#5fa99a', dachHell: '#8fcfc0', wand: '#eaf6ef' },
  livestream:         { dach: '#6b45c4', dachHell: '#9a7be0', wand: '#f4f0ea' },
  missionsflieger:    { dach: '#d9432f', dachHell: '#f0705a', wand: '#f7ecd6' },
};
const MINISTRY_AUSSEHEN = Object.fromEntries(Object.entries(MINISTRY_FARBEN).map(([id, a]) => [id, {
  ...a,
  symbol: '', // ab 0.14.0 ohne Symbol (Wunsch Lukas: der Name reicht)
  gebaeudeBild: ASSETS.ministry(id).gebaeude,
  gebaeudeLook: ASSETS.ministry(id).gebaeudeLook, // ab 0.22.0
  nachtBild: ASSETS.ministry(id).nacht, // ab 0.96.0: leuchtende Fenster nachts (js/ansicht/welt/nacht.js)
  // ab 0.83.0 (Kritzel-Kirche): Skizze für ungebaute Gebäude, nur wenn das laufende Event eine hat (sonst null, keine Anfrage)
  gebaeudeSkizze: ASSETS.ministry(id).skizze,
}]));

// Fallback, falls ein neues Ministry hier noch nicht eingetragen ist
const STANDARD_AUSSEHEN = { symbol: '', dach: '#8a8fa8', dachHell: '#a9aec4', wand: '#f4f4f4' };

// Ab 0.22.0: Auch ein neues Ministry ohne Eintrag in MINISTRY_FARBEN bekommt sein Gebäude-Bild
// (assets/ministries/<id>/gebaeude.webp), nur die Farben sind dann Standard. Der Eintrag oben ist also optional.
const NEUE_MINISTRIES = {};
export function aussehenFuer(id) {
  if (MINISTRY_AUSSEHEN[id] || !id) return MINISTRY_AUSSEHEN[id] || STANDARD_AUSSEHEN;
  // ab 1.30.1 (Feedback #30): auch mit Nachtlichtern. Ohne Eintrag gibt es kein Stufe-10-Gebäude, also immer das Licht zum normalen Bild
  if (!NEUE_MINISTRIES[id]) { // ab 0.40.3 ohne ||= (iOS 13/14)
    const b = ASSETS.ministry(id);
    NEUE_MINISTRIES[id] = { ...STANDARD_AUSSEHEN, gebaeudeBild: b.gebaeude, nachtBild: () => b.nacht(null) };
  }
  return NEUE_MINISTRIES[id];
}

// Pro Mitarbeiter-Charakter (Schlüssel = id aus js/inhalte/mitarbeiter/*.js)
const MITARBEITER_FARBEN = {
  hanna:  { bild: '👩‍🦰', farbe: '#a3c29d' },
  johann: { bild: '👴', farbe: '#bba3d3' },
  jonas:  { bild: '🧑‍🦱', farbe: '#eba57a' },
  gerda:  { bild: '👵', farbe: '#de9396' },
  mia:    { bild: '👩‍🎤', farbe: '#86afc9' },
  lena:   { bild: '👩‍🏫', farbe: '#f0c66e' },
  martha: { bild: '👩‍🦳', farbe: '#9fb47e' },
  tim:    { bild: '🧑‍🎸', farbe: '#d4826f' },
  maria:  { bild: '🙏', farbe: '#5b74b8' }, // seltene Karte (ab 0.8.0-3)
  david:  { bild: '👑', farbe: '#c9a13b' }, // seltene Karte (ab 0.9.0-6), steht im Charakter-Bereich
  daniel: { bild: '🦁', farbe: '#b9844a' }, // seltene Karte (ab 0.10.0-4), steht im Charakter-Bereich neben David
  lazarus: { bild: '🕊️', farbe: '#9db6a0' }, // seltene Karte (ab 0.15.0), steht beim Lobpreisgottesdienst
  abraham: { bild: '⭐', farbe: '#7a5cb8' }, // sehr seltene Karte (ab 0.15.0), steht im Charakter-Bereich
  // ab 0.18.0: gewöhnliche Karten ohne eigenes Ministry. hintergrund = Ministry, dessen Karten-Hintergrund
  // hinter der Figur steht (es gibt keinen eigenen „gewöhnlich“-Hintergrund).
  timotheus: { bild: '📜', farbe: '#8fa86a', hintergrund: 'bibel' }, // Spenden nach Zeit, Charakter-Bereich
  zachaeus: { bild: '🌳', farbe: '#c49a5a', hintergrund: 'krabbelgruppe' }, // steht bei der Krabbelgruppe
  // ab 0.20.0: Charaktere mit Geschwindigkeits-Bonus (Emoji + Farbe Vorschlag Claude). Gäste eines Ministrys zeigen
  // auf der Karte dessen Hintergrund; Ester den Hintergrund „Sehr Selten“, Elia die Lava („Ultra Selten“).
  adam: { bild: '🍎', farbe: '#7fa36a', hintergrund: 'kirchencafe' }, // steht beim Kirchencafé
  jona: { bild: '🐋', farbe: '#5f8fb8', hintergrund: 'pfadfinder' }, // steht bei den Pfadfindern
  gideon: { bild: '🎺', farbe: '#b8894a', hintergrund: 'blasorchester' }, // steht beim Blasorchester
  ester: { bild: '👸', farbe: '#9a6fc8' }, // sehr selten, Charakter-Bereich
  elia: { bild: '🔥', farbe: '#d9542f' }, // ultra selten, steht bei den Pfadfindern
  // ab 0.21.0 (Emoji + Farbe Vorschlag Claude): beide auf dem Marktplatz (design/marktplatz.js)
  eva: { bild: '🍏', farbe: '#7fae5a' }, // ultra selten, Tempo zum Antippen, neben dem Apfelbaum
  stephanus: { bild: '🪨', farbe: '#8a7f72' }, // sehr selten, Spenden ohne Lobpreis, im Käfig
  // ab 0.32.0 (Emoji + Farbe Vorschlag Claude): im Dorfrand oben (design/dorfrand.js → figuren)
  salomo: { bild: '📖', farbe: '#c9a13b' }, // ultra selten, Weisheit, im Pavillon
  ruth: { bild: '🌾', farbe: '#d9b45a' }, // sehr selten, Ähren sammeln, am Getreidefeld
  josua: { bild: '🗺️', farbe: '#8a6f4e' }, // ultra selten, Ministries beim Prestige wählen, am Rosenbogen
  // ab 0.57.0 (Emoji + Farbe Vorschlag Claude, bis die Bilder aus Canva da sind): auf dem Marktplatz
  kain: { bild: '🥕', farbe: '#8a5a3a' }, // selten, Ackerbauer, nimmt Abel die Gabe
  abel: { bild: '🐑', farbe: '#d8cfa8' }, // sehr selten, Hirte, Segen nach Zeit
  isaak: { bild: '⛲', farbe: '#5f9fb8' }, // episch, gräbt Brunnen
  jakob: { bild: '🪜', farbe: '#b88a4a' }, // episch, Himmelsleiter / Lea und Rahel
  // ab 0.62.0 (Emoji + Farbe Vorschlag Claude; Bilder aus Canva 0.62.0-2): am Dorfrand bei Mose
  aaron: { bild: '🌿', farbe: '#6f8f4a' }, // sehr selten, grünender Stab, Segen nach Zeit
  mirjam: { bild: '🪘', farbe: '#c46a8a' }, // selten, Tamburin, alle Ministries schneller
  // ab 0.83.0 (Kritzel-Kirche): selbst gezeichnet – eigener Rahmen (KARTEN_RAHMEN_EIGEN) und Hintergrund (Karopapier)
  kalle: { bild: '✏️', farbe: '#8a63c9', kartenHintergrund: ASSETS.kartenHintergrundEigen('kalle') },
};
// Figur mit vorläufigem Bild (ab 0.20.0, ASSETS.mitarbeiterVorlaeufig): erst das eigene Bild, dann das geliehene, dann der Platzhalter
function figurBild(pfad, id, ersatz, klasse, klein = false) { // klein ab 1.17.2: kleine Kopie für die Sammlung (bildKlein)
  const vorl = ASSETS.mitarbeiterVorlaeufig[id];
  const b = klein ? bildKlein : bild;
  return b(pfad(id), vorl ? b(pfad(vorl), ersatz, klasse) : ersatz, klasse);
}
const MITARBEITER_AUSSEHEN = Object.fromEntries(Object.entries(MITARBEITER_FARBEN).map(([id, a]) => [id, {
  ...a, bild: figurBild(ASSETS.mitarbeiter, id, a.bild),
  // Bild im Fenster der Karte mit Rahmen: ohne Porträt bleibt das Fenster leer
  portraet: figurBild(ASSETS.mitarbeiter, id, ''),
  // ganze Figur in der Spielwelt neben dem Gebäude (ab 0.6.0-5); ab 0.11.0-4 eigene Cartoon-Version,
  // ohne sie die gemalte Figur der Karte, ohne Bild das Emoji
  figur: figurBild(ASSETS.mitarbeiterWelt, id,
    figurBild(ASSETS.mitarbeiter, id, `<span class="figur-emoji">${a.bild}</span>`, 'figur-bild'), 'figur-bild figur-welt'),
}]));
const STANDARD_MITARBEITER = { bild: '🙂', portraet: '', figur: '<span class="figur-emoji">🙂</span>', farbe: '#8a8fa8' };

// Ab 0.22.0: Auch ein neuer Charakter ohne Eintrag in MITARBEITER_FARBEN bekommt seine Bilder
// (assets/mitarbeiter/<id>.webp, assets/mitarbeiter/welt/<id>.webp); fehlen sie, steht das Standard-Emoji da.
// Der Eintrag oben ist also optional (nur für eigenes Emoji, Farbe oder `hintergrund`).
const NEUE_CHARAKTERE = {};
export function mitarbeiterAussehen(id) {
  if (MITARBEITER_AUSSEHEN[id] || !id) return MITARBEITER_AUSSEHEN[id] || STANDARD_MITARBEITER;
  const emoji = STANDARD_MITARBEITER.bild;
  if (!NEUE_CHARAKTERE[id]) NEUE_CHARAKTERE[id] = { // ab 0.40.3 ohne ||= (iOS 13/14)
    ...STANDARD_MITARBEITER,
    bild: figurBild(ASSETS.mitarbeiter, id, emoji),
    portraet: figurBild(ASSETS.mitarbeiter, id, ''),
    figur: figurBild(ASSETS.mitarbeiterWelt, id,
      figurBild(ASSETS.mitarbeiter, id, `<span class="figur-emoji">${emoji}</span>`, 'figur-bild'), 'figur-bild figur-welt'),
  };
  return NEUE_CHARAKTERE[id];
}

// Seltenheit der Karten (Schlüssel = Stufe aus js/inhalte/regeln.js → seltenheiten).
// symbol = Zeichen unten rechts auf der Karte (wie bei Pokémon: ● gewöhnlich).
// Die Rahmen pro Stufe stehen in design/elemente.css unter .selten-<stufe>.
// steine (ab 0.37.0): Anzahl gezeichneter Rauten im Sammelalbum (0 = ein Punkt), design/elemente-16-album.css
export const SELTENHEIT_AUSSEHEN = {
  gewoehnlich: { symbol: '●', steine: 0 },
  selten: { symbol: '◆', steine: 1 }, // ab 0.8.0-3: tiefblaue Karte mit Holo-Schimmer (elemente.css → .selten-selten)
  sehrSelten: { symbol: '◆◆', steine: 2 }, // ab 0.15.0: violett-goldene Karte mit stärkerem Holo (elemente.css → .selten-sehrSelten)
  ultraSelten: { symbol: '◆◆◆', steine: 3 }, // ab 0.20.0: lava-artige Karte, dezent animiert (elemente.css → .selten-ultraSelten)
  episch: { symbol: '◆◆◆◆', steine: 4 }, // ab 0.32.0: Full-Art-Karte mit Schimmer (elemente.css → .selten-episch)
  legendaer: { symbol: '◆◆◆◆◆', steine: 5 }, // ab 0.53.0: Full-Art wie Episch, dazu Holo, Ornament-Kranz, Goldstaub (elemente-07b-legendaer.css)
};
// Kartenrahmen als Bild (aus Canva), pro Kartenart und Seltenheit.
// Steht eine Stufe hier, bekommt die Karte den Bild-Rahmen; die Felder darauf liegen in
// design/elemente.css unter .mit-rahmen. Sonst gilt der gezeichnete Rahmen.
export const KARTEN_RAHMEN = {
  charakter: ['gewoehnlich', 'selten', 'sehrSelten', 'ultraSelten', 'episch', 'legendaer'], // legendaer ab 0.53.0 // ultraSelten ab 0.20.0, eigener Rahmen ab 0.26.0; episch ab 0.32.0 (Full-Art)
  ministry: ['gewoehnlich', 'selten', 'sehrSelten', 'ultraSelten', 'episch'], // ab 1.32.1 sehrSelten/ultraSelten (dieselbe Datei wie bei den Charakteren, design/assets.js) // ab 0.16.0 seltene Ministries (Rahmen = Kopie des seltenen Charakter-Rahmens); ab 1.12.0 episch (Kopie des epischen)
};
// ab 0.83.0 (Wunsch Lukas: Kritzel-Kalles Karte selbst gezeichnet, auch im normalen Spiel): eigener Rahmen je Charakter-id
// (assets/karten/eigen-<name>.webp, Felder wie beim Bild-Rahmen; Schrift über .rahmen-<name> in design/event-kritzel.css)
export const KARTEN_RAHMEN_EIGEN = { kalle: 'kritzel' };
export function kartenRahmen(art, stufe, id = null) {
  if (art === 'charakter' && KARTEN_RAHMEN_EIGEN[id]) return ASSETS.karteEigen(KARTEN_RAHMEN_EIGEN[id]);
  if (!(KARTEN_RAHMEN[art] || []).includes(stufe)) return null;
  return ASSETS.karte(art, ASSETS.kartenRahmenVorlaeufig[`${art}-${stufe}`] || stufe);
}
// Steht vorerst ein geliehener Rahmen da? (ab 0.20.0, dann färbt elemente.css ihn über .rahmen-ersatz um)
export function kartenRahmenErsatz(art, stufe) {
  return !!kartenRahmen(art, stufe) && !!ASSETS.kartenRahmenVorlaeufig[`${art}-${stufe}`];
}

// Bild im Fenster einer Karte mit Rahmen (ab 0.6.0): zwei Ebenen übereinander.
// Hinten der Hintergrund des Ministrys (assets/ministries/<id>/hintergrund.webp),
// vorne das Gebäude (Ministry-Karte) bzw. die Figur (Charakter-Karte, steht vor dem Hintergrund ihres Ministrys).
// Fehlt ein Bild, bleibt die Ebene leer bzw. es gilt der Platzhalter.
function ebenen(hintergrundPfad, vorneHtml, art, klein = false) {
  return `<span class="karten-bild kb-${art}">${(klein ? bildKlein : bild)(hintergrundPfad, '', 'kb-hintergrund')}`
    + `<span class="kb-vorne">${vorneHtml}</span></span>`;
}
// klein (ab 1.17.2): kleine Kopien für die Kacheln der Sammlung (assets/vorschau/…), sonst die vollen Bilder
export function kartenBildMinistry(id, gebaeudeHtml, klein = false) {
  return ebenen(ASSETS.ministry(id).hintergrund, gebaeudeHtml, 'ministry', klein);
}
// Ohne Ministry (seltene Charaktere wie Maria) liegt der Hintergrund ihrer Seltenheit dahinter.
export function kartenBildCharakter(id, ministryId, stufe = 'gewoehnlich', klein = false) {
  ministryId = ministryId || MITARBEITER_FARBEN[id]?.hintergrund || null; // ab 0.18.0
  const a = MITARBEITER_FARBEN[id] || STANDARD_MITARBEITER;
  return ebenen(a.kartenHintergrund || (ministryId ? ASSETS.ministry(ministryId).hintergrund : ASSETS.kartenHintergrund(stufe)), // ab 0.83.0 eigener (Kalle)
    figurBild(ASSETS.mitarbeiter, id, `<span class="kb-emoji">${a.bild}</span>`, 'kb-figur', klein), 'charakter', klein);
}

// Full-Art (ab 0.32.0, epische Karten): Bild über die ganze Karte (assets/mitarbeiter/<id>-fullart.webp), liegt hinter
// Rahmen und Text. Fehlt es, bleibt die Ebene leer: dann zeigt die Karte den Verlauf aus thema.css (--episch-grund)
// und die Figur im normalen Bildfenster (elemente.css → .selten-episch).
// Ab 0.53.0 (legendär, Wunsch Lukas „deutlich mehr als Episch“): zusätzliche Effekt-Ebenen aus Canva über dem Bild –
// Ornament-Kranz (dreht sich), Goldstaub (steigt auf), Holo-Folie (wandert mit dem Kippen). Bewegung nur per CSS
// (elemente-07b-legendaer.css). Fehlt ein Effekt-Bild, zeichnet CSS einen schlichten Ersatz.
export function kartenFullart(id, stufe = 'episch', art = 'charakter') { // art 'ministry' ab 1.12.0
  const L = ASSETS.legendaer;
  const ERSATZ = '<i class="lg-ersatz"></i>';
  const extra = stufe === 'legendaer'
    ? `<span class="lg-kranz">${bild(L.kranz, ERSATZ)}</span><span class="lg-staub">${bild(L.staub, ERSATZ)}</span><span class="lg-holo">${bild(L.holo, ERSATZ)}</span>`
    : '';
  return `<span class="tcg-fullart${stufe === 'legendaer' ? ' lg-fullart' : ''}" aria-hidden="true">${bild(art === 'ministry' ? ASSETS.ministryFullart(id) : ASSETS.mitarbeiterFullart(id), '')}${extra}</span>`;
}

export function seltenheitAussehen(stufe) {
  return SELTENHEIT_AUSSEHEN[stufe] || SELTENHEIT_AUSSEHEN.gewoehnlich;
}

// Erfolge: Symbol pro Erfolg (Schlüssel = id aus js/inhalte/erfolge.js)
export const ERFOLG_AUSSEHEN = {
  boni: { symbol: bild(ASSETS.erfolge.symbol('boni'), '⭐') },
  charakter: { symbol: bild(ASSETS.erfolge.symbol('charakter'), '🙌') },
  ministry: { symbol: bild(ASSETS.erfolge.symbol('ministry'), '⛪') },
  rang: { symbol: bild(ASSETS.erfolge.symbol('rang'), '🏅') },
  karten: { symbol: bild(ASSETS.symbole.karte, '🃏') }, // ab 0.18.0: vorhandenes Karten-Symbol, kein neues Asset
  // ab 0.33.0: neue Erfolge (Bilder von Lukas, assets/erfolge/symbol-<id>.webp; fehlt eines, steht das Emoji da)
  prestige: { symbol: bild(ASSETS.erfolge.symbol('prestige'), '🕊️') },
  quests: { symbol: bild(ASSETS.erfolge.symbol('quests'), '📜') },
  eventTop10: { symbol: bild(ASSETS.erfolge.symbol('eventTop10'), '🏆') },
  voegel: { symbol: bild(ASSETS.erfolge.symbol('voegel'), '🐦') },
};
export function erfolgAussehen(id) {
  return ERFOLG_AUSSEHEN[id] || { symbol: '🏆' };
}
// Medaillen-Reihe, von unten nach oben. Die Stufen eines Erfolgs werden gleichmäßig darauf
// verteilt (bei 15 Stufen: 1–3 Holz, 4–6 Bronze …). Farben in thema.css (--medaille-…),
// Bilder in assets/erfolge/medaille-<art>.webp (fehlt eines, bleibt die gemalte Medaille).
export const MEDAILLEN = ['holz', 'bronze', 'silber', 'gold', 'holo'];
export function medailleFuer(erreicht, gesamt) {
  if (erreicht <= 0) return 'leer';
  return MEDAILLEN[Math.min(MEDAILLEN.length - 1, Math.floor(((erreicht - 1) / gesamt) * MEDAILLEN.length))];
}
// Noch keine Stufe: graue Holz-Medaille (Graustufen kommen aus elemente.css, .m-leer)
export function medailleBild(art) {
  return ASSETS.erfolge.medaille(art === 'leer' ? 'holz' : art);
}

// Gemeinsame Farben der Zeichnungen
export const ZEICHEN_FARBEN = {
  rand: '#3a2a1e',
  holz: '#8a5a3b',
  glas: '#f6dfa0',
  kreuz: '#f2c14e',
  schatten: 'rgba(70,50,25,.2)',
  gesperrtDach: '#b9ab98',
  gesperrtWand: '#ece3d3',
  wegRand: '#5c4028', // ab 0.9.0-12: klare dunkle Kontur im Cartoon-Stil (vorher '#b89a6a')
  weg: '#dec29e', // Grundfarbe der Weg-Kachel (ab 0.9.0-12), sichtbar, falls die Textur fehlt
  wegMitte: '#c9ad7c',
  wegSchatten: 'rgba(90,65,35,.18)',
  gras: '#7fa86a',
};

// Handgezeichnete Deko (später durch Bilder aus assets/ ersetzbar)
const STRICH = 'stroke="#3a2a1e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

// Truhen (ab 0.8.0): gezeichneter Platzhalter, bis ein Bild in assets/truhen/ liegt
const TRUHE_HOLZ = `<svg class="truhe-svg" viewBox="0 0 80 64"><path d="M8 28 C8 12 20 6 40 6 C60 6 72 12 72 28 Z" fill="#c98a5a" ${STRICH}/><path d="M8 28 H72 V56 C72 58 70 60 68 60 H12 C10 60 8 58 8 56 Z" fill="#a8683f" ${STRICH}/><path d="M22 8 V60 M58 8 V60" stroke="#7a4a2a" stroke-width="4" fill="none"/><path d="M8 28 H72" ${STRICH} fill="none"/><rect x="33" y="22" width="14" height="16" rx="3" fill="#f2c14e" ${STRICH}/><circle cx="40" cy="30" r="2.5" fill="#3a2a1e"/><path d="M14 42 q6 -2 10 0 M50 48 q6 -2 12 0" fill="none" stroke="#8a5432" stroke-width="2" stroke-linecap="round"/></svg>`;
const KORB = `<svg class="truhe-svg" viewBox="0 0 80 64"><path d="M14 26 C14 8 66 8 66 26" fill="none" stroke="#3a2a1e" stroke-width="7" stroke-linecap="round"/><path d="M14 26 C14 8 66 8 66 26" fill="none" stroke="#c9955f" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="40" cy="27" rx="30" ry="6" fill="#f2c14e" ${STRICH}/><circle cx="30" cy="25" r="4.5" fill="#f7d774" ${STRICH}/><circle cx="44" cy="24" r="4.5" fill="#f7d774" ${STRICH}/><path d="M8 28 H72 L64 58 C63 60 61 61 59 61 H21 C19 61 17 60 16 58 Z" fill="#c9955f" ${STRICH}/><path d="M12 38 H68 M15 48 H65 M28 29 L30 60 M40 29 V61 M52 29 L50 60" stroke="#8a5a32" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M8 28 H72" ${STRICH} fill="none"/></svg>`;
// Eisentruhe (ab 0.8.0-3): dunkles Holz mit Eisenbeschlägen und blauem Schimmer im Schloss
const TRUHE_EISEN = `<svg class="truhe-svg" viewBox="0 0 80 64"><path d="M8 28 C8 12 20 6 40 6 C60 6 72 12 72 28 Z" fill="#7d6a5c" ${STRICH}/><path d="M8 28 H72 V56 C72 58 70 60 68 60 H12 C10 60 8 58 8 56 Z" fill="#5f4d40" ${STRICH}/><path d="M8 28 C8 12 20 6 40 6 C60 6 72 12 72 28" fill="none" stroke="#9aa3ad" stroke-width="5"/><path d="M19 8 V60 M61 8 V60" stroke="#9aa3ad" stroke-width="7" fill="none"/><path d="M8 28 H72" stroke="#9aa3ad" stroke-width="5" fill="none"/><path d="M8 28 H72" ${STRICH} fill="none"/><rect x="32" y="21" width="16" height="18" rx="3" fill="#c8ced6" ${STRICH}/><path d="M40 26 L44 30 L40 34 L36 30 Z" fill="#6f8fe0" stroke="#3a2a1e" stroke-width="1.5"/><path d="M12 44 q6 -2 10 0 M52 50 q6 -2 12 0" fill="none" stroke="#4a3a2e" stroke-width="2" stroke-linecap="round"/></svg>`;
const TRUHE_ERSATZ = { holz: TRUHE_HOLZ, korb: KORB, eisen: TRUHE_EISEN, bronze: TRUHE_EISEN, silber: TRUHE_EISEN, gold: TRUHE_EISEN };

// Shop-Panels (ab 0.11.0-5): Farbe pro Truhe zeigt, wie wertvoll sie ist (Vorschlag Claude, Skizze von Lukas abgenommen).
//  panel = Grundfarbe, info = dunklere Fläche rechts, bild = heller Grund der Bildkarte
//  vorschau = „Chance auf:“ mit den seltenen Charakteren zeigen
export const SHOP_AUSSEHEN = {
  korb: { panel: '#8fc46a', info: '#5f8f43', bild: '#e5f0d2', vorschau: false },
  holz: { panel: '#e6a44e', info: '#8a5a2b', bild: '#f3e2c2', vorschau: false },
  eisen: { panel: '#8fb3d9', info: '#3f5f86', bild: '#d7e5f5', vorschau: true },
  bronze: { panel: '#d9a073', info: '#8a5230', bild: '#f6e3d2', vorschau: true }, // ab 0.20.0, bronzefarben (Vorschlag Claude)
  silber: { panel: '#b79ae0', info: '#5d3f8f', bild: '#ece2f8', vorschau: true }, // ab 0.15.0, violett (Vorschlag Claude)
  gold: { panel: '#f0c84a', info: '#8a5a10', bild: '#fbefc4', vorschau: true }, // ab 0.53.0, Goldtruhe (Vorschlag Claude)
  karten: { panel: '#6cbfb4', info: '#2f6f68', bild: '#d9f0ec', vorschau: false }, // Karten-Shop (ab 0.25.0), türkis (Vorschlag Claude)
};
// „Chance auf:“ im Shop (ab 0.15.1): höchstens so viele Mini-Porträts in einer Reihe (390 px); sind es mehr,
// werden eins weniger gezeigt und dahinter „…“
export const SHOP_CHANCE_MAX = 3;
const STANDARD_SHOP_AUSSEHEN = SHOP_AUSSEHEN.holz;
export function shopAussehen(id) { return SHOP_AUSSEHEN[id] || STANDARD_SHOP_AUSSEHEN; }

// kleines Karten-Symbol (zwei Karten übereinander) für den Shop, nur CSS
export const KARTEN_STAPEL = '<span class="karten-stapel" aria-hidden="true"><i></i><i></i></span>';

// Booster-Pack (ab 0.75.0): Pfad zum Bild (die Show teilt es per CSS in Lasche und Körper)
export function boosterBild(id) {
  return ASSETS.booster(id);
}

export function truheBild(id) {
  const ersatz = TRUHE_ERSATZ[id] || TRUHE_HOLZ;
  const vorl = ASSETS.truhenVorlaeufig[id]; // ab 0.20.0: Bronzetruhe vorerst mit dem Bild der Silbertruhe
  return bild(ASSETS.truhen(id), vorl ? bild(ASSETS.truhen(vorl), ersatz, 'truhe-asset') : ersatz, 'truhe-asset');
}

// Quest-Symbole (ab 0.19.0) je Quest-Art; Segen/Spenden wie oben in der Kopfzeile (Lukas: vorhandene nutzen)
export const QUEST_SYMBOLE = {
  stufen: bild(ASSETS.quest('stufen'), '🔨', 'quest-bild'),
  charakterLevel: bild(ASSETS.quest('charakterLevel'), '🧑', 'quest-bild'),
  ministryLevel: bild(ASSETS.quest('ministryLevel'), '⛪', 'quest-bild'),
  segen: bild(ASSETS.symbole.segen, '✨', 'quest-bild'),
  spenden: bild(ASSETS.symbole.spenden, '🪙', 'quest-bild'),
  truhen: bild(ASSETS.quest('truhen'), '🎁', 'quest-bild'),
  karren: bild(ASSETS.quest('karren'), '🛒', 'quest-bild'),
  // ab 0.68.0: vorhandene Bilder (keine neuen Grafiken)
  pfarrer: bild(ASSETS.szenen.passant('pfarrer'), '⛪', 'quest-bild'),
  voegel: bild(ASSETS.erfolge.symbol('voegel'), '🐦', 'quest-bild'),
  tempo: bild(ASSETS.symbole.tempoKnopf, '⏩', 'quest-bild'),
  kollekte: bild(ASSETS.truhen('korb'), '🧺', 'quest-bild'),
};
// Prüfungen und Gaben (ab 0.35.0): Symbol je Art (js/inhalte/pruefungen.js), nur vorhandene Bilder (keine neuen Grafiken)
export const PRUEFUNG_SYMBOLE = {
  spenden: bild(ASSETS.symbole.spenden, '🪙', 'quest-bild'),
  dauer: bild(ASSETS.symbole.tempoKnopf, '⏩', 'quest-bild'),
  geschwindigkeit: bild(ASSETS.symbole.tempoKnopf, '⏩', 'quest-bild'),
  offline: bild(ASSETS.symbole.uhr, '⏳', 'quest-bild'),
  quests: bild(ASSETS.quest('truhen'), '🎁', 'quest-bild'),
  abklingen: bild(ASSETS.symbole.uhr, '⏳', 'quest-bild'),
  kosten: bild(ASSETS.quest('stufen'), '🔨', 'quest-bild'),
  auto: bild(ASSETS.symbole.zuruecksetzen, '🔁', 'quest-bild'),
  karren: bild(ASSETS.quest('karren'), '🛒', 'quest-bild'),
  bonusKarten: bild(ASSETS.symbole.karte, '🃏', 'quest-bild'),
  pfarrer: bild(ASSETS.symbole.segen, '✨', 'quest-bild'),
  tempo: bild(ASSETS.symbole.tempoKnopf, '⏩', 'quest-bild'),
  prestigeKarten: bild(ASSETS.symbole.karte, '🃏', 'quest-bild'),
  bonusSegen: bild(ASSETS.symbole.segen, '✨', 'quest-bild'),
  juengerschaft: bild(ASSETS.symbole.spenden, '🪙', 'quest-bild'), // ab 1.12.0
  ernte: bild(ASSETS.symbole.spenden, '🪙', 'quest-bild'), // ab 1.32.1
  offlineStunden: bild(ASSETS.symbole.uhr, '⏳', 'quest-bild'),
  rueckenwind: bild(ASSETS.symbole.tempoKnopf, '⏩', 'quest-bild'),
};
export const QUEST_TRUHE_BILD = 'holz'; // Bild der Quest-Truhe (assets/truhen/holz.webp)

// Symbole für Oberfläche und Karte
// ab 0.31.0 (Android-Kompatibilität, Go Lukas): Zeichen, die es in Nunito/Lilita One nicht gibt (✕ ▲ ▼ ▸ ▾ ✓), sind gezeichnet –
// sonst malt sie jedes Handy mit seiner eigenen Schrift und sie sehen überall anders aus. Farbe = Schriftfarbe, Größe = Schriftgröße
// (.zeichen in design/elemente.css).
const zeichen = (pfad, strich = false) => `<svg class="zeichen${strich ? ' zeichen-strich' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${pfad}"/></svg>`;

// ab 0.58.0: Login-Serie – Flamme im Truhen-Stil (dunkle Kontur), bis ein Canva-Bild kommt (Vorschlag Claude)
const SERIE_FLAMME = `<svg class="serie-svg" viewBox="0 0 64 72" aria-hidden="true"><path d="M32 4 C36 18 52 24 54 42 C56 58 46 68 32 68 C18 68 8 58 10 44 C11 34 18 28 20 20 C24 28 26 30 28 30 C28 20 28 12 32 4 Z" fill="#f07a2a" ${STRICH}/><path d="M32 30 C35 40 44 44 44 54 C44 61 39 65 32 65 C25 65 20 61 20 54 C20 48 24 45 26 40 C28 44 30 45 31 45 C31 40 31 35 32 30 Z" fill="#ffd24a" stroke="#3a2a1e" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 40 q-2 6 0 10" fill="none" stroke="#ffc07a" stroke-width="3" stroke-linecap="round"/></svg>`;
// ab 0.97.0 (Wunsch Lukas „genretypisches Icon“, Entwurf A von Claude, abgesegnet 12.12.2026): zwei versetzte Brustbilder (Team)
const KOOP_FIGUREN = `<svg class="koop-svg" viewBox="0 0 64 64" aria-hidden="true"><path d="M24 56 C24 42 31 35 42 35 C53 35 60 42 60 56 Z" fill="#9c7fcf" ${STRICH}/><circle cx="42" cy="20" r="11" fill="#e9c9a6" ${STRICH}/><path d="M31 18 C32 9 38 6 44 7 C50 8 54 13 53 19 C49 15 42 13 31 18 Z" fill="#6b4a2e" ${STRICH}/><path d="M4 60 C4 46 12 39 24 39 C36 39 44 46 44 60 Z" fill="#5f9e5a" ${STRICH}/><circle cx="24" cy="24" r="12" fill="#f5d2ad" ${STRICH}/><path d="M12 22 C12 13 18 10 24 10 C31 10 36 14 36 21 C31 17 22 16 12 22 Z" fill="#e0a43a" ${STRICH}/><path d="M19 28 Q24 32 29 28" fill="none" stroke="#3a2a1e" stroke-width="2.2" stroke-linecap="round"/></svg>`;
export const SYMBOLE = {
  koop: KOOP_FIGUREN, // ab 0.88.0: Koop-Knopf links unter der Login-Serie
  // ab 1.0.0: Pfingstfeuer des Heiligen Geistes (Hinweis über ihm und Flamme auf dem Ministry), Vorschlag Claude
  flamme: '<svg class="symbol-flamme" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 1c1 6 8 9 8 17a8 8 0 0 1-16 0c0-5 3-7 4-11 1 3 2 4 3 4 0-4 0-7 1-10z" fill="#ff8a1f" stroke="#7a2e05" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 13c1 4 5 6 5 10a5 5 0 0 1-10 0c0-3 2-4 3-7 .6 2 1.4 2.6 2 2.6 0-2 0-4 0-5.6z" fill="#ffd34d"/><path d="M12 21c.6 2 2.4 3 2.4 5a2.4 2.4 0 0 1-4.8 0c0-1.4 1-2 1.6-3.4.3.8.6 1 .8 1z" fill="#fff6c8"/></svg>',
  funkeln: '✦', // ab 0.52.4: Funkeln neben dem Abzeichen auf der Profil-Karte
  flieger: bild(ASSETS.welt.flieger, '✈️', 'flieger-bild'), // Missionsflieger in der Luft (ab 1.32.1)
  karren: bild(ASSETS.welt.karren, '🛒', 'karren-bild'), // Bibel-Karren auf dem Weg (ab 0.15.0)
  spenden: bild(ASSETS.symbole.spenden, '🪙', 'symbol-spenden'), // ab 0.11.0-2 Bild (Münze mit Kreuz), sonst 🪙
  segen: bild(ASSETS.symbole.segen, '✨', 'symbol-segen'), // ab 0.10.0-5 Bild (goldener Tropfen), sonst ✨
  prestige: bild(ASSETS.symbole.prestige, '🕊️', 'symbol-prestige'), // ab 0.11.0-2 Bild (Krone mit Kreuz), sonst 🕊️
  rangliste: bild(ASSETS.symbole.rangliste, '🏅', 'symbol-rangliste'), // ab 0.14.0 Bild (Medaille), sonst 🏅
  konto: bild(ASSETS.symbole.konto, '👤', 'symbol-konto'), // ab 0.21.0 Konto-Bereich der Einstellungen
  zuruecksetzen: bild(ASSETS.symbole.zuruecksetzen, '🔄'), // ab 0.14.0 Bild
  bonus: bild(ASSETS.symbole.bonus, '🕊️'), // ab 0.40.0 Prestige-Fenster: Aktueller Bonus
  malus: bild(ASSETS.symbole.malus, '⛈️'), // ab 0.40.0 Prestige-Fenster: Aktueller Malus
  reroll: bild(ASSETS.symbole.reroll, '🎲', 'symbol-reroll'), // ab 0.33.0: Reroll-Knopf im Karten-Shop
  // ab 0.33.0: Hinweis-Pfeil zu Abholbarem (Canva, zeigt nach oben; „unten“ dreht CSS). Fehlt die Datei: gezeichneter Pfeil
  // ab 0.63.0: Vogelkunde-Buch – blättern
  blaetternZurueck: '‹', blaetternWeiter: '›',
  hinweisPfeil: bild(ASSETS.symbole.hinweisPfeil, zeichen('M12 3 L21 13 H15.5 V21 H8.5 V13 H3 Z'), 'hinweis-pfeil-bild'),
  tempoKnopf: bild(ASSETS.symbole.tempoKnopf, '⏩', 'symbol-tempo'), // ab 0.17.0: Tempo-Knopf (nicht verwechseln mit „tempo“ = Geschwindigkeit, ohne Symbol)
  // ab 0.20.0: ohne Platzhalter (leer) – fehlt die Datei, zeichnet CSS die Uhr bzw. die Plakette (elemente.css)
  gratis: bild(ASSETS.symbole.gratis, '', 'symbol-gratis'),
  feedback: bild(ASSETS.symbole.feedback, '💬', 'symbol-feedback'), // ab 0.23.0: Feedback-Button
  loginSerie: SERIE_FLAMME, // ab 0.58.0: Login-Serie links unter dem Feedback (noch ohne Canva-Bild)
  pass: bild(ASSETS.symbole.pass, '🎟️', 'symbol-pass'), // ab 0.23.0: Pass „Die gute Rase“
  passBanner: bild(ASSETS.passBanner, '', 'pass-banner-bild'), // ab 0.23.0: Banner hinter dem Pass-Titel
  truheBestaetigung: bild(ASSETS.truheBestaetigung, '', 'tf-hintergrund'), // ab 0.32.0: Tafel hinter dem Truhen-Bestätigungsfenster
  passFeld: bild(ASSETS.passFeld, '', 'pass-feld-bild'), // ab 0.26.0: Rahmen eines Belohnungsfelds im Pass
  passRaute: bild(ASSETS.passRaute, '', 'pass-raute-bild'), // ab 0.26.0: Raute mit der Stufen-Nummer auf der Pass-Schiene
  passSchloss: bild(ASSETS.passSchloss, '🔒', 'pass-schloss-bild'), // ab 0.26.0: Stufe noch nicht erreicht
  passHaken: bild(ASSETS.passHaken, '✅', 'pass-haken-bild'), // ab 0.26.0: Stufe abgeholt
  karten: bild(ASSETS.leiste.karten, '🃏'),
  // ab 0.21.0: zwei Knöpfe statt „Karten“; fehlt das eigene Bild, kommt erst leiste-karten.webp, dann das Emoji
  ministries: bild(ASSETS.leiste.ministries, bild(ASSETS.leiste.karten, '🃏')),
  charaktere: bild(ASSETS.leiste.charaktere, bild(ASSETS.leiste.karten, '🃏')),
  shop: bild(ASSETS.leiste.shop, '🛒'),
  erfolge: bild(ASSETS.leiste.erfolge, '🏆'),
  einstellungen: bild(ASSETS.leiste.einstellungen, '⚙️'),
  ertrag: '', // ab 0.14.0 ohne Symbol (Wunsch Lukas)
  level: bild(ASSETS.symbole.level, '⬆️'), // ab 0.14.0 Bild
  verbesserbar: bild(ASSETS.symbole.level, '⬆️'), // ab 0.14.0 Bild; Abzeichen in der Karten-Übersicht: genug Karten fürs nächste Level
  tempo: '', // ab 0.14.0 ohne Symbol (Wunsch Lukas)
  uhr: bild(ASSETS.symbole.uhr, '⏳'), // ab 0.14.0 Bild; Countdown über König David (ab 0.9.0-6) und Daniel (ab 0.10.0-4)
  karte: bild(ASSETS.symbole.karte, '🃏'), // ab 0.14.0 Bild; eine Karte: Blase über Daniel und fliegende Karte zum Karten-Knopf (ab 0.10.0-4)
  auto: '⚙️',
  zurueck: '‹',
  schliessen: zeichen('M6 6 L18 18 M18 6 L6 18', true), // Knopf oben rechts in Fenstern
  weiter: '›',     // Pfeil am Ministry-Schild der Charakter-Karte
  juenger: '🧑',   // ab 1.12.0: Ersatz, falls assets/ui/juenger.webp fehlt (Jünger-Rätsel)
  unendlich: '∞',  // Zahl zu groß zum Anzeigen
  sortierenAuf: zeichen('M12 5 L20 18 H4 Z'), // Sortier-Knopf in der Kartenübersicht (ab 0.10.0-8)
  sortierenAb: zeichen('M4 6 H20 L12 19 Z'),
  aufgeklappt: zeichen('M6 8 H18 L12 18 Z'), // Kategorie in der Kartenübersicht offen / zu (ab 0.10.0-8)
  zugeklappt: zeichen('M8 6 L18 12 L8 18 Z'),
  teilen: zeichen('M12 3 V15 M7 8 L12 3 L17 8 M5 12 V20 H19 V12', true), // ab 0.84.0: Knopf „Spiel teilen“
  fertig: zeichen('M4 13 L10 19 L20 6', true), // Erfolg: alle Stufen geschafft
  erfolgErreicht: '🎉', // Hinweis oben, wenn eine Erfolgs-Stufe geschafft ist
};

// Bewegung in der Spielwelt
// Trades (ab 0.32.0): Maße der Sprechblase und des Fensters in der Spielwelt (js/ansicht/trade.js), in px
// fensterMax: Opa und Kind stehen links; so bleibt rechts die Spalte mit Pass-/Event-/Tempo-Knopf frei (390 px)
// knopfUeber = so weit steht der Schließen-Knopf oben über das Fenster; zipfel = sichtbare Höhe des Zipfels unter/über dem Fenster, zipfelRand = Mindestabstand des Zipfels zur Fensterecke (px)
// ab 0.42.0 (Feedback Lukas, Werte Vorschlag Claude): Fenster nach unten ziehen (js/ansicht/karten/ziehen.js)
export const ZIEHEN = {
  startPx: 8,            // so weit muss der Finger sich bewegen, bevor entschieden wird (Ziehen oder Scrollen)
  schliessenAnteil: 0.3, // weiter als dieser Anteil der Fensterhöhe gezogen → Fenster geht zu
  wischMinPx: 40,        // schneller Wisch nach unten schließt auch, wenn er mindestens so weit geht …
  wischTempo: 0.6,       // … und schneller ist als so viele px pro ms
  rausMs: 200,           // so lange rutscht das Fenster beim Schließen nach unten (passt zu .blatt.raus im CSS)
};

// ab 0.44.0-3 (Feedback Lukas): Zipfel der kleinen Blase als eigenes Bild, zeigt je nach Lage auf den Kopf der Figur.
// blaseZipfel = Abstand Blase–Figur für den Zipfel (er ragt 11 px heraus und darf den leeren Bildrand der Figur etwas überdecken); blaseZipfelRand = Abstand der Zipfelmitte zum Blasenrand;
// blaseZipfelWinkel = so weit darf er sich höchstens zur Figur neigen (Grad); blaseZielOben/-Unten = Ziel auf der Figur (Anteil der Bildhöhe).
export const TRADE_MASSE = { blaseBreite: 150, blaseLuft: 6, blaseSeiteHoehe: 0.6, blaseZipfel: 7, blaseZipfelUeber: 4,
  blaseZipfelRand: 30, blaseZipfelWinkel: 55, blaseZielOben: 0.12, blaseZielUnten: 0.6, fensterMax: 312, rand: 8, zipfel: 15, zipfelRand: 38, knopfUeber: 10 };

export const ANIMATION = {
  geschenkSpringtMs: 900, // ab 1.24.0: Deckel fliegt weg, danach der Auftritt der Figuren (Die Heilige Nacht)
  updateKonfetti: 14, // ab 0.92.0: Konfetti-Stücke im Update-Fenster (einmal beim Öffnen)
  // ab 1.36.2/1.36.3: Silvester-Feuerwerk (js/ansicht/feuerwerk.js). farben = data-farbe 1..n in design/feuerwerk.css; zeigMs passt
  // zu den längsten CSS-Animationen (Goldregen); arten = Gewicht je Sorte; ruheMs = Prüfen außerhalb des Zeitraums.
  feuerwerk: {
    farben: 6, zeigMs: 4000, startMs: 1500, ruheMs: 60000, hoeheVh: [16, 42],
    arten: { kugel: 3, doppel: 2, ring: 1, herz: 1.2, stern: 1.2, kreuz: 1, spirale: 1, weide: 2, glitzer: 2 },
    festeFarbe: { herz: 2, weide: 1, kreuz: 1 }, // Herz rot, Goldregen und Kreuz gold
    funken: { kugel: [20, 28], doppel: [28, 36], ring: [26, 32], herz: [30, 36], stern: [35, 40], kreuz: [22, 26], spirale: [26, 32], weide: [22, 28], glitzer: [34, 44] },
    groesse: { kugel: [80, 140], doppel: [85, 130], ring: [90, 130], herz: [60, 85], stern: [65, 90], kreuz: [55, 75], spirale: [70, 100], weide: [80, 120], glitzer: [70, 110] },
    ringKippen: 0.4, sternInnen: 0.45, salveChance: 0.15, salveBreite: 18, salveAbstandMs: 250,
  },
  tageszeitPruefenMs: 60000, // ab 0.80.0: Tag-Nacht-Rhythmus der Welt jede Minute neu prüfen (js/ansicht/tageszeit.js)
  nachtAusrichtenMs: 2000, // ab 0.96.0: Fensterlichter nachts höchstens alle 2 s neu über die Gebäude legen (js/ansicht/welt/nacht.js)
  tageszeitNachholenMs: 3000, // ab 0.80.0: nach Start/Zurückkommen kommt die Server-Zeit kurz später → dann noch einmal prüfen
  anzeigeAbstandFensterMs: 250, // ab 0.40.3 (Performance-Check, Vorschlag Claude): bei offenem Fenster liegt die Welt verdeckt – nur 4× pro Sekunde
  hinweisPunkteAbstandMs: 250, // ab 0.40.3: rote Punkte an der Leiste (Erfolge/Level/Shop) höchstens 4× pro Sekunde neu berechnen
  sichernAbstandMs: 1000, // ab 1.17.0 (Performance-Update B6, Vorschlag Claude): Spielstand höchstens 1× pro Sekunde schreiben
  anzeigeAbstandMs: 33, // ab 0.36.0 (L3, Vorschlag Claude): Anzeige höchstens ~30× pro Sekunde neu zeichnen (Ringe bleiben flüssig)
  weitWegRand: '100%', // ab 1.16.1 (Hotfix iPhone-Abstürze, Go Lukas): Welt-Teile mehr als eine Bildschirmhöhe außerhalb werden gar nicht gezeichnet (spart Grafikspeicher)
  unterFensterNachMs: 260, // ab 1.16.1: erst wenn das Fenster ganz hochgefahren ist, werden die verdeckten Welt-Teile ausgeblendet
  weltVerdecktPx: 8, // ab 1.17.1 (Hotfix iPhone-Abstürze): Fenster-Oberkante höchstens so weit unter der Quest-Leiste → ganze Welt ausblenden
  ausSichtRandPx: 200, // ab 0.36.0 (L1, Vorschlag Claude): so weit über/unter der sichtbaren Welt laufen CSS-Animationen noch (js/ansicht/welt/sicht.js)
  tradeMeldungMs: 2600,
  kontoHinweisNachStartMs: 800, // ab 0.42.0 (weißes Feld beim Start): „Spielstand geladen“ erst nach dem Aufbau der Welt
  tradeBlaseLegenMs: 3000, // ab 0.42.0 (Feedback Lukas): so oft prüft die Trade-Blase, ob sie Knöpfe verdeckt, und sucht sich einen freien Platz
  // ab 0.32.0 (Trades): so lange steht die Antwort der Figur („Deal!“) nach Annehmen/Ablehnen
  haltenVerzoegerungMs: 400,  // ab 0.60.0: „+1“ gedrückt halten – erst nach so langem Halten wird wiederholt (js/ansicht/welt/halten.js)
  haltenStartAbstandMs: 180,  // erster Abstand zwischen zwei Käufen …
  haltenBeschleunigung: 0.85, // … wird jedes Mal so viel kürzer …
  haltenMinAbstandMs: 50,     // … bis höchstens 20 Käufe pro Sekunde
  haltenKlickSchluckenMs: 600, // Klick so lange nach dem Loslassen gilt als Teil des Haltens (kein Kauf extra)
  ladenBilderWartenMs: 2500, // ab 0.60.0: Ladebildschirm wartet höchstens so lange auf die sichtbaren Bilder (js/start.js)
  eventBelohnungNachStartMs: 1500, // ab 0.24.0: Rangliste-Belohnung prüfen, kurz nach dem Start/Zurückkommen (nach dem Konto-Abgleich)
  // Fliegende Zahlen (+Spenden) pro Ministry höchstens so oft; schnellere Auszahlungen werden zusammengezählt
  flugAbstandMs: 450,
  // Wie lange etwas zu sehen ist (in ms). Passt zu den Animationen in design/elemente.css.
  flammeFahrtMs: 260,        // Pfingstfeuer (ab 1.23.0): Kamerafahrt zur nächsten Flamme höchstens so lang …
  flammeFahrtAnteil: 0.15,   // … und höchstens dieser Anteil der Brenndauer
  flammeNachMs: 500,         // so lange fängt die erloschene Flamme noch zu späte Tipps ab
  flugMs: 1300,              // „+123“ über dem Gebäude (Animation „fliegen“)
  hinweisAusblendenMs: 2600, // Hinweis oben („Erfolg erreicht!“) fängt an zu verschwinden …
  hinweisWegMs: 3100,        // … und ist dann weg
  codeNachStartMs: 1200,     // ab 0.93.0: Bonus-Code aus dem Link erst kurz nach dem Start einlösen …
  codeVersuche: 6,           // … und so oft nachsehen, ob der Schalter 'qrcode' (Server) an ist
  werbenKarteNachStartMs: 6000, // ab 1.19.0: Freunde einladen – epische Karte des Freundes kurz nach dem Start prüfen
  namensBlaseMs: 1500,       // Sprechblase mit dem Namen unter einem Symbol oben (ab 0.16.0)
  segenFlugNachBonusMs: 350, // Segen startet kurz nach „Bonus!“ …
  archeZweigMs: 900, archeTextMs: 1300, archeKisteMs: 620, archePaarMs: 950, archeHinweisMs: 2600, // Arche-Quests (ab 1.25.0, js/ansicht/archequests.js)
  geschenkAufMs: 800,        // Event-Quest-Geschenk springt auf der Quest-Karte auf (Hotfix 0.26.1, Animation „geschenk-pop“) …
  geschenkFlugNachMs: 300,   // … die Sterne starten kurz danach und fliegen segenZumKontoMs lang zum Sterne-Zähler
  segenZumKontoMs: 900,      // … und fliegt so lange zum Segen-Konto oben (ab 0.9.0, Animation „zum-konto“)
  segenFlugNachPrestigeMs: 300, // „+n Segen“ nach dem Prestige, wenn die neue Welt steht
  karteFlugNachBonusMs: 700,    // „+1 Karte“ nach „+1 Segen“ (ab 0.8.0)
  ueberflugMs: 3600,            // Missionsflieger fliegt über die Karte (ab 1.32.1, Animation „ueberflug“)
  karrenWegMs: 1100,            // Bibel-Karren hüpft und fährt weg (ab 0.20.0, Animation „karren-weg“)
  prestigeMs: 2800,             // Prestige-Animation (ab 0.21.0, Wunsch Lukas, Animation „pa-…“)
  prestigeWechselMs: 1100,      // … so lange, bis der Bildschirm weiß/golden ist und der neue Lauf dahinter startet
  levelHochMs: 2400,            // „LEVEL x!“ auf der Karte beim Aufsteigen (ab 0.20.0, Animation „level-hoch“)
  // Truhen-Show (ab 0.41.0, Wunsch Lukas): Truhe 3× antippen, platzt auf, dann jede Karte einzeln aufdecken
  truheTipps: 3,                // so oft antippen, bis die Truhe aufgeht
  truheAufwertungMs: 1500,      // gekaufte Truhe wackelt, blitzt und wird zur besseren
  truheAufMs: 900,              // Truhe platzt auf (Strahlen, Funken), dann kommt der Kartenstapel
  karteDrehenMs: 420,           // Karte dreht sich um
  karteSpannungMs: [0, 250, 700, 1100, 1500, 2300], // Rückseite zittert vor dem Umdrehen, je Seltenheit (Steine 0–5; 5 = Legendär ab 0.53.0)
  // Booster-Pack-Show (ab 0.75.0, Vorschlag Claude)
  boosterTipps: 2,              // so oft auf die Kante tippen, bis das Pack aufreißt (Wischen reißt sofort)
  boosterWischPx: 50,           // so weit waagerecht über die obere Hälfte wischen = Aufreißen
  boosterReissMs: 650,          // Lasche fliegt weg, Funken, Blitz
  boosterRausMs: 160,           // Abstand, in dem die Karten aus dem Pack steigen
  boosterFaecherMs: 1300,       // Karten steigen raus + Pack fällt weg, dann liegt der Fächer
  boosterAlleMs: 220,           // „Alle aufdecken“: Abstand zwischen den Karten
  boosterGoldregen: 40,         // Goldstücke bei einer epischen Karte
  boosterRissProzent: 9,        // Riss-Linie in % der Pack-Höhe (unter der gezackten Siegelkante von assets/booster/danke.webp)
  boosterZacken: 14,            // Zacken der Riss-Linie
  truheShowWegMs: 220,         // Ausblenden am Ende
  truheAufwertungPauseMs: 500,  // nach der Aufwertung kurz nicht antippbar
  kartePauseMs: [250, 250, 250, 700, 700, 1400], // nach dem Aufdecken kurz nicht antippbar (je Seltenheit), damit man den Moment sieht
  ruhigMaxMs: 150,              // bei „Bewegung reduzieren“ höchstens so lange warten
  truheFunken: 22,              // Funken beim Aufplatzen
  karteFunken: 16,              // Funken bei seltenen Karten
  vibration: [0, 15, 30, 60, 120, 240], // Android: Vibration je Seltenheit beim Aufdecken (iPhone kann es in Web-Apps nicht)
  neueKarteNachBelohnungMs: 1500, // große neue Karte erscheint erst, wenn das Aufdecken in der Belohnung durch ist (ab 0.22.0)
  karteZurLeisteMs: 900,        // Karte von Daniel fliegt so lange zum Karten-Knopf unten (ab 0.10.0-4, Animation „zum-konto“)
};

// Aufteilung der Karte (in px)
export const KARTE_MASSE = {
  dekoRandLeer: 0.12,  // ab 0.26.0: so viel der Deko-Breite ist links/rechts meist leer (Prüfung „Deko auf dem Weg“)
  dekoFussAb: 0.6,     // ab 0.26.0: Stamm/Fuß des Deko-Bilds (von–bis als Anteil der Breite, gemessen von oben) darf nicht auf dem Weg stehen
  dekoFussBis: 1.1,
  dekoHoeheFaktor: 1.4, // ab 0.24.0: Deko-Bild ist höchstens so viel höher als breit (Event-Lauf: Deko nicht im Bereich unten)
  platzProMinistry: 200,  // senkrechter Abstand der Ministries (0.7.0: von 330 enger zusammen; ab 0.20.0 von 270, damit 3–4 sichtbar sind – Wunsch Lukas)
  obenFrei: 150,
  untenFrei: 30,         // ab 0.19.1 wieder 30 (Quest steht jetzt oben)
  randAbstand: 0.04,     // Abstand der Gebäude vom Rand (Anteil der Breite)
  halbeBreite: 96,       // Abstand der Block-Mitte vom Rand (px), Platz für drei Knöpfe (ab 0.20.0 von 100, näher am Rand)
  wegBreite: 59,          // ab 0.9.0-12: Innen 52 + Kontur 3,5 px je Seite (vorher 64)
  wegInnen: 52,
  wegKachel: 220,         // Größe einer Weg-Kachel (Textur) in px (ab 0.9.0-12 Cartoon-Kachel, vorher 160)
  grasAbstand: 0,         // Abstand der Grasbüschel am Wegrand; 0 = keine (ab 0.9.0-12, Cartoon-Stil; vorher 95)
  wegKrakelig: false,     // krakeliger Sketch-Rand am Weg (bis 0.9.0-11 an)
  // Ab 0.20.0 (Wunsch Lukas: 3–4 Ministries gleichzeitig sichtbar): Ministries stehen enger, der Weg schlängelt sich
  // in engeren Kurven abwechselnd neben den Gebäuden vorbei und zwischen den Blöcken hindurch (js/ansicht/welt.js).
  platzProMinistryEng: 250, // schmale Bildschirme (unter engUnter px): mehr Abstand, sonst stoßen die Blöcke aneinander
  engUnter: 350,
  reiheRand: 8,           // Ring + Ertrag stehen zum Bildschirmrand hin, so weit vom Rand (px) – lässt in der Mitte Platz für den Weg
  ringReiheBreite: 130,   // ungefähre Breite von Ring + Ertrag (px), für die Lücke, durch die der Weg läuft
  kaufBreite: 200,        // ungefähre Breite der drei Kauf-Knöpfe (px)
  wegSeite: 126,          // bis 0.26.0 gerader Auslauf des Wegs unten; ab 0.27.0 unbenutzt (Serpentine läuft bis unten durch)
  wegSeiteHoehe: 100,     // Bibel-Karren: Bezugshöhe unter der Block-Oberkante (px), dazu karrenVersatz
  wegStartUnter: 20,      // Weg beginnt so weit unter dem unteren Rand
  // ab 0.26.0 (Wunsch Lukas): Weg als gleichmäßige, symmetrische Serpentine (Sinus um die Bildmitte, welt.js → wegSchwung)
  wegScheitel: 180,       // Scheitel der Kurve so weit unter der Block-Oberkante (Höhe der Kauf-Knöpfe), gegenüber dem Gebäude
  wegSchwungMin: 44,      // kleinster Ausschlag nach links/rechts (px)
  knopfReiheUnten: 220,   // Unterkante der Kauf-Knöpfe unter der Block-Oberkante (px): steht der Ring darunter höher, begrenzt er den Ausschlag
  wegPunkteProBlock: 8,   // Stützpunkte der Kurve pro Block
  grasStart: 40,          // erstes Grasbüschel nach so vielen px Weg, letztes so weit vor dem Ende: grasEnde
  grasEnde: 20,
  falterUntenFrei: 60,    // Schmetterlinge nicht tiefer als so weit über dem unteren Rand
  // Fortschrittsring über dem Gebäude (SVG-Maße)
  ringGroesse: 58,
  ringRadius: 25,
  // Bibel-Karren auf dem Weg (ab 0.15.0)
  karrenBreite: 64,       // Breite des Karren-Bilds (px) (ab 0.20.0 von 74, passend zu den kleineren Gebäuden)
  karrenVersatz: 44,      // so weit unter dem Wegpunkt neben dem Gebäude (px), etwa auf Höhe des Sockels
  ringTorteRadius: 11,    // Torte in der Mitte: Radius 11 + halbe Strichbreite 11 = füllt bis an den Ring (ab 0.10.0)
};

// ab 0.33.0 (Wunsch Lukas): Hinweis-Pfeil zu Abholbarem (Charakter mit Belohnung, Bibel-Karren), js/ansicht/welt.js → hinweis…,
// Rechnung js/logik/hinweise.js, Aussehen elemente.css Block „0.33.0 Hinweis-Pfeil“. Werte Vorschlag Claude.
export const HINWEIS_PFEIL = {
  mitteAnteil: 0.5,   // „Mitte“ = mittlere Hälfte der freien Höhe der Spielwelt (unter den Quests bis zur Leiste)
  hysterese: 28,      // px: ist ein Ziel in der Mitte, bleibt es das, bis es so viel weiter draußen ist (kein Flackern)
  groesse: 58,        // Pfeil-Bild (px); Tippfläche mindestens --tipp-min
  abstand: 6,         // px unter den Quests bzw. über der Leiste
  // Mindestabstand der Pfeil-Mitte zum Bildschirmrand (px): oben stehen Feedback-/Pass-Knopf (je 54 px + 6 px Rand),
  // unten rechts der Tempo-Knopf (62 px + 10 px Rand) – der Pfeil steht über dem Ziel, rückt aber nie darauf
  randOben: 66 + 29,
  randUntenLinks: 12 + 29,
  randUntenRechts: 76 + 29,
  wippenMs: 1100,     // ein Wippen des Pfeils
  pulsMs: 1300,       // ein Größer-Kleiner des Ziels in der Mitte
  puls: 1.08,         // so viel größer wird das Ziel (Charakter); der Karren etwas weniger (pulsKarren)
  pulsKarren: 1.05,
  einblendenMs: 220,  // Pfeil weich ein-/ausblenden
  nachmessenMs: 300,  // Ziel hat noch keine Größe (Bild lädt): so bald noch einmal messen …
  nachmessenMax: 20,  // … höchstens so oft hintereinander
};
