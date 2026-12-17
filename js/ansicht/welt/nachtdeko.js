// ANSICHT: gemütliche Nacht-Deko (ab 0.97.0, Wunsch Lukas: „mehr Assets, die nachts coole cozy Stimmung verbreiten“).
// Liegt wie die Lichter in der Nacht-Ebene (js/ansicht/welt/nacht.js) bzw. der Himmels-Schicht #tageszeit und ist nur
// in Nacht/Dämmerung sichtbar (design/elemente-17m-nachtdeko.css). Keine Texte, keine Spielwerte; Plätze in design/nachtdeko.js.
import { NACHT_DEKO as N, KATZE_SVG, MOND_SVG } from '../../../design/nachtdeko.js';
import { ASSETS, bild } from '../../../design/assets.js';
import { el } from '../dom.js';

// fester Zufall (gleiche Plätze bei jedem Aufbau)
function zufall(saat) {
  let x = saat;
  return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
}

// dekoListe: [{ bild, d (Element), links, oben, breite }] aus weltBauen
export function nachtDekoBauen(nacht, dekoListe, breite, hoehe) {
  if (!nacht) return;
  const ebene = nacht.ebene;
  const finde = (name) => dekoListe.find((k) => k.bild === name);

  // 7 Bodennebel (unter allem anderen)
  for (const [i, y] of N.nebel.entries()) {
    const n = el('span', 'nd-nebel');
    n.style.top = Math.round(y * hoehe) + 'px';
    n.style.setProperty('--nr', i);
    ebene.appendChild(n);
  }
  // 1 Glühwürmchen
  const z = zufall(N.gluehwuermchen.saat);
  for (let i = 0; i < N.gluehwuermchen.anzahl; i++) {
    const g = el('span', 'nd-gluehwurm');
    g.style.left = Math.round(z() * breite) + 'px';
    g.style.top = Math.round(z() * hoehe) + 'px';
    g.style.setProperty('--dx', Math.round(z() * 50 - 25) + 'px');
    g.style.setProperty('--dy', Math.round(z() * 40 - 20) + 'px');
    g.style.setProperty('--dauer', (6 + z() * 6).toFixed(1) + 's');
    g.style.setProperty('--verz', (-z() * 12).toFixed(1) + 's');
    ebene.appendChild(g);
  }
  // 2 Mond: ab 1.7.0 (Wunsch Spieler #23: „klebt hässlich auf dem Bildschirm“) in der Welt oben am Himmel, scrollt mit
  const m = el('span', 'nd-mond', MOND_SVG);
  m.style.left = Math.round(N.mond.x * breite) + 'px';
  m.style.top = N.mond.oben + 'px';
  m.style.width = N.mond.groesse + 'px';
  ebene.appendChild(m);
  // 6 Häuschen: Fensterlicht + Rauch
  const haus = finde(N.haus.bild);
  if (haus) {
    const h = el('span', 'nd-haus', bild(ASSETS.deko(N.haus.nacht), ''));
    h.style.left = haus.links + 'px';
    h.style.top = haus.oben + 'px';
    h.style.width = haus.breite + 'px';
    const rauch = el('span', 'nd-rauch', '<i style="--nr:0"></i><i style="--nr:1"></i><i style="--nr:2"></i>');
    rauch.style.left = (N.haus.rauch.x * 100) + '%';
    rauch.style.top = (N.haus.rauch.y * 100) + '%';
    h.appendChild(rauch);
    ebene.appendChild(h);
  }
  // 8 Katze auf der Bank
  const bank = finde(N.katze.bild);
  if (bank) {
    const k = el('span', 'nd-katze', KATZE_SVG);
    k.style.left = Math.round(bank.links + bank.breite * N.katze.x - N.katze.breite / 2) + 'px';
    k.style.top = Math.round(bank.oben + bank.breite * N.katze.y) + 'px';
    k.style.width = N.katze.breite + 'px';
    ebene.appendChild(k);
  }
}

// 3 Sternschnuppen in der festen Himmels-Schicht (#tageszeit); der Mond liegt ab 1.7.0 in der Welt (s. o.)
export function himmelBauen(schicht) {
  for (const s of N.sternschnuppen) {
    const e = el('span', 'nd-schnuppe');
    e.style.left = (s.x * 100) + '%';
    e.style.top = (s.y * 100) + '%';
    e.style.setProperty('--verz', s.verz + 's');
    schicht.appendChild(e);
  }
}
