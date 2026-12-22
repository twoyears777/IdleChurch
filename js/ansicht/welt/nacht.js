// ANSICHT: Lichter in der Nacht (ab 0.96.0, Wunsch Lukas: „Lichter nachts … sonst ists sehr dunkel“; Auswahl Lukas:
// leuchtende Fenster, Lichterketten am Marktplatz, Lichter gehen nacheinander an). Keine eigenen Texte, Farben oder Spielwerte.
//
// #welt ist position: fixed (eigene Ebene) – nichts darin kommt über die feste Tageszeit-Schicht (#tageszeit). Deshalb liegt
// die Abdunkelung der Nacht hier als eigene Ebene IN der Welt (scrollt mit), und die Lichter direkt darüber. Sichtbar nur,
// wenn html[data-tageszeit] gesetzt ist (js/ansicht/tageszeit.js) und kein Event läuft (design/elemente-17g-tageszeit.css).
import { MARKTPLATZ, lichterketteSvg } from '../../../design/marktplatz.js';
import { KARTE_MASSE as M, ANIMATION } from '../../../design/aussehen.js';
import { bild } from '../../../design/assets.js';
import { el, weltRuht } from '../dom.js';

// Ebene über der ganzen Welt: Dunkelheit, Fensterlichter (je Ministry), Marktplatz-Lichter. Gibt { ebene, fenster } zurück.
export function nachtBauen(container, breite, marktHoehe, mitMarkt) {
  const ebene = el('div', 'nacht-ebene');
  ebene.setAttribute('aria-hidden', 'true');
  if (mitMarkt) {
    const markt = el('div', 'nacht-markt', lichterketteSvg(breite, marktHoehe));
    markt.style.bottom = (M.untenFrei + MARKTPLATZ.abstandUnten) + 'px';
    markt.style.width = breite + 'px';
    markt.style.height = marktHoehe + 'px';
    const b = MARKTPLATZ.nacht.brunnen;
    const schein = el('span', 'nacht-brunnen');
    schein.style.left = (b.x * 100) + '%';
    schein.style.top = (b.y * 100) + '%';
    schein.style.width = (b.breite * 100) + '%';
    markt.appendChild(schein);
    ebene.appendChild(markt);
  }
  container.appendChild(ebene);
  return { ebene, fenster: new Map(), gemessen: 0 };
}

// Fensterlicht eines Ministrys anlegen (aus weltBauen); nr = Reihenfolge beim Einschalten (unten zuerst)
export function nachtFensterAnlegen(nacht, id, a, nr) {
  const f = el('span', 'nacht-fenster');
  f.style.setProperty('--nr', nr);
  f.hidden = true;
  nacht.ebene.appendChild(f);
  nacht.fenster.set(id, { el: f, bild: null, a });
}

// Bild wechseln, wenn das Gebäude gebaut/ausgebaut wird (aus weltAktualisieren); ungebaut = kein Licht
export function nachtFensterBild(nacht, id, gebaut, look) {
  const f = nacht?.fenster.get(id);
  if (!f) return;
  const { a } = f;
  const pfad = gebaut && a.aussehen.nachtBild ? a.aussehen.nachtBild(look) : null;
  if (pfad === f.bild) return;
  f.bild = pfad;
  f.el.innerHTML = pfad ? bild(pfad, '') : '';
  f.el.hidden = !pfad;
  nacht.gemessen = 0; // gleich neu ausrichten
  const img = a.gebaeude.querySelector('img.gebaeude-svg');
  if (img && !img.complete) img.addEventListener('load', () => nachtAusrichten(nacht, true), { once: true });
}

// Lichter genau über die Gebäudebilder legen. Nur wenn es Nacht/Dämmerung ist und höchstens alle paar Sekunden
// (Gebäude können sich durch Bilder, Figuren oder Stufen leicht verschieben).
export function nachtAusrichten(nacht, sofort = false) {
  if (!nacht || !document.documentElement.dataset.tageszeit) return;
  const jetzt = Date.now();
  if (!sofort && jetzt - nacht.gemessen < ANIMATION.nachtAusrichtenMs) return;
  // ab 1.21.0 (Leistungs-Check): bei offenem Fenster/im Hintergrund steht die Welt still (und ist meist versteckt) → nicht messen;
  // nacht.gemessen bleibt alt, also wird direkt nach dem Schließen wieder ausgerichtet
  if (!sofort && weltRuht()) return;
  nacht.gemessen = jetzt;
  const basis = nacht.ebene.getBoundingClientRect();
  // ab 1.21.0: erst alle Maße lesen, dann alle schreiben (vorher je Fensterlicht lesen + schreiben = bis zu 27 Layouts hintereinander)
  const masse = [];
  for (const f of nacht.fenster.values()) {
    if (!f.bild) continue;
    const img = f.a.gebaeude.querySelector('img.gebaeude-svg');
    if (!img) continue;
    const r = img.getBoundingClientRect();
    if (r.width) masse.push([f.el.style, r]);
  }
  for (const [s, r] of masse) {
    s.left = Math.round(r.left - basis.left) + 'px';
    s.top = Math.round(r.top - basis.top) + 'px';
    s.width = Math.round(r.width) + 'px';
    s.height = Math.round(r.height) + 'px';
  }
}
