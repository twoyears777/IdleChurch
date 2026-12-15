// DESIGN: Event-Welt „dschungel“ (Bilder-Ordner assets/events/dschungel/), Teil von design/eventwelt.js → EVENT_WELT.
// Format der Felder: Kommentare in design/eventwelt/weihnachten.js (ab 0.66.0 je Bilder-Ordner eine Datei).
// ab 1.5.0 (Wunsch Lukas 15.12.2026: Dschungel-Event „richtig Dschungel-Vibes“): Urwald mit Palmen, Farnen, Lianen, Tieren
// und Fackeln (Canva 1.5.0, assets/deko/dschungel-*.webp). Plätze wie Eisdisco (6 Ministries, geprüfte Rechtecke).
// Bewegungen: Affe/Faultier/Lianen baumeln, Papagei/Tukan wackeln, Palmen/Farne schwingen, Fackeln flackern, Krokodil gleitet.
// Nachtrag 1.5.0 (Lukas: „mehr Wald als Wiese“): Bananenstauden, Bambus, Baumstämme, Monstera, Felsen, Pilze dazu,
// Dickicht an den Rändern, Blätterdach, Sonnenstrahlen (design/event-dschungel.css). Plätze und Auswahl Vorschlag Claude.
export default {
  teile: [],
  knopf: true, // eigener Event-Knopf (assets/events/dschungel/ui/event.webp, Canva 1.5.0)
  knopfErsatz: '🌴',
  deko: [
    // ganz oben: Lianen, Affe, Palme, Fackel, Farn
    { bild: 'dschungel-lianen.webp', block: 5, dy: -40, seite: 'rechts', rand: 10, breite: 70, anim: { art: 'baumeln', verz: 0 } },
    { bild: 'dschungel-affe.webp', block: 5, dy: -30, seite: 'rechts', rand: 70, breite: 34, anim: { art: 'baumeln', verz: -1.4 } },
    { bild: 'dschungel-fackel.webp', block: 5, dy: 70, seite: 'links', rand: 12, breite: 14, anim: { art: 'flackern', x: 0.5, y: 0.08, verz: 0 } },
    { bild: 'dschungel-palme.webp', block: 5, dy: 80, seite: 'links', rand: 40, breite: 52, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'dschungel-farn.webp', block: 5, dy: 150, seite: 'links', rand: 6, breite: 50, anim: { art: 'schwingen', verz: -2.6 } },
    { bild: 'dschungel-bambus.webp', block: 5, dy: 20, seite: 'links', rand: 70, breite: 34, anim: { art: 'schwingen', verz: -3.4 } },
    { bild: 'dschungel-pilze.webp', block: 5, dy: 120, seite: 'rechts', rand: 30, breite: 30 },
    { bild: 'dschungel-felsen.webp', block: 5, dy: 190, seite: 'rechts', rand: 6, breite: 46 },
    // links Tukan, rechts Palme und Riesenblume
    { bild: 'dschungel-palme.webp', block: 4, dy: 70, seite: 'rechts', rand: 50, breite: 56, anim: { art: 'schwingen', verz: -0.7 } },
    { bild: 'dschungel-tukan.webp', block: 4, dy: 92, seite: 'links', rand: 8, breite: 40, anim: { art: 'wackeln', verz: 0 } },
    { bild: 'dschungel-blume.webp', block: 4, dy: 160, seite: 'rechts', rand: 16, breite: 44 },
    { bild: 'dschungel-fackel.webp', block: 4, dy: 92, seite: 'rechts', rand: 4, breite: 14, anim: { art: 'flackern', x: 0.5, y: 0.08, verz: -1.1 } },
    { bild: 'dschungel-bananenstaude.webp', block: 4, dy: 30, seite: 'links', rand: 52, breite: 48, anim: { art: 'schwingen', verz: -2 } },
    { bild: 'dschungel-monstera.webp', block: 4, dy: 150, seite: 'links', rand: 14, breite: 34, anim: { art: 'schwingen', verz: -0.5 } },
    { bild: 'dschungel-baumstamm.webp', block: 4, dy: 210, seite: 'rechts', rand: 40, breite: 70 },
    // links: Tümpel mit Krokodil, Hängebrücke; rechts Fackel
    { bild: 'dschungel-krokodil.webp', block: 3, dy: 58, seite: 'links', rand: 6, breite: 72, anim: { art: 'gleiten', verz: -3 } },
    { bild: 'dschungel-fackel.webp', block: 3, dy: 90, seite: 'rechts', rand: 6, breite: 14, anim: { art: 'flackern', x: 0.5, y: 0.08, verz: -1.3 } },
    { bild: 'dschungel-bruecke.webp', block: 3, dy: 190, seite: 'links', rand: 8, breite: 72 },
    { bild: 'dschungel-farn.webp', block: 3, dy: 130, seite: 'links', rand: 52, breite: 48, anim: { art: 'schwingen', verz: -1.8 } },
    { bild: 'dschungel-bambus.webp', block: 3, dy: 40, seite: 'rechts', rand: 30, breite: 36, anim: { art: 'schwingen', verz: -1.2 } },
    { bild: 'dschungel-pilze.webp', block: 3, dy: 150, seite: 'rechts', rand: 10, breite: 30 },
    { bild: 'dschungel-monstera.webp', block: 3, dy: 230, seite: 'links', rand: 70, breite: 30, anim: { art: 'schwingen', verz: -2.9 } },
    // rechts: Faultier an Liane, Papagei, darunter Riesenblume
    { bild: 'dschungel-faultier.webp', block: 2, dy: 54, seite: 'rechts', rand: 6, breite: 52, anim: { art: 'baumeln', verz: -2.5 } },
    { bild: 'dschungel-papagei.webp', block: 2, dy: 80, seite: 'rechts', rand: 64, breite: 28, anim: { art: 'wackeln', verz: -1.2 } },
    { bild: 'dschungel-blume.webp', block: 2, dy: 150, seite: 'rechts', rand: 14, breite: 40 },
    { bild: 'dschungel-bananenstaude.webp', block: 2, dy: 60, seite: 'links', rand: 10, breite: 50, anim: { art: 'schwingen', verz: -1.7 } },
    { bild: 'dschungel-felsen.webp', block: 2, dy: 150, seite: 'links', rand: 40, breite: 44 },
    { bild: 'dschungel-farn.webp', block: 2, dy: 210, seite: 'rechts', rand: 60, breite: 40, anim: { art: 'schwingen', verz: -0.3 } },
    // links: Farn und Lianen, rechts Fackel
    { bild: 'dschungel-farn.webp', block: 1, dy: 65, seite: 'links', rand: 8, breite: 56, anim: { art: 'schwingen', verz: -3.2 } },
    { bild: 'dschungel-lianen.webp', block: 1, dy: 130, seite: 'links', rand: 10, breite: 56, anim: { art: 'baumeln', verz: -0.8 } },
    { bild: 'dschungel-fackel.webp', block: 1, dy: 82, seite: 'rechts', rand: 6, breite: 14, anim: { art: 'flackern', x: 0.5, y: 0.08, verz: -2.1 } },
    { bild: 'dschungel-bambus.webp', block: 1, dy: 30, seite: 'rechts', rand: 40, breite: 36, anim: { art: 'schwingen', verz: -2.3 } },
    { bild: 'dschungel-baumstamm.webp', block: 1, dy: 170, seite: 'rechts', rand: 10, breite: 64 },
    { bild: 'dschungel-pilze.webp', block: 1, dy: 200, seite: 'links', rand: 60, breite: 28 },
    // Startansicht: Palmen, Affe an Liane, Papagei, Krokodil im Tümpel, Faultier, Fackeln, Riesenblume
    { bild: 'dschungel-palme.webp', block: 0, dy: 70, seite: 'rechts', rand: 8, breite: 60, anim: { art: 'schwingen', verz: -4 } },
    { bild: 'dschungel-papagei.webp', block: 0, dy: 102, seite: 'rechts', rand: 66, breite: 26, anim: { art: 'wackeln', verz: -0.4 } },
    { bild: 'dschungel-fackel.webp', block: 0, dy: 165, seite: 'rechts', rand: 14, breite: 15, anim: { art: 'flackern', x: 0.5, y: 0.08, verz: -0.3 } },
    { bild: 'dschungel-lianen.webp', block: 0, dy: 220, seite: 'rechts', rand: 30, breite: 62, anim: { art: 'baumeln', verz: -2 } },
    { bild: 'dschungel-affe.webp', block: 0, dy: 250, seite: 'rechts', rand: 70, breite: 34, anim: { art: 'baumeln', verz: -0.9 } },
    { bild: 'dschungel-krokodil.webp', block: 0, dy: 340, seite: 'rechts', rand: 10, breite: 100, anim: { art: 'gleiten', verz: -5 } },
    { bild: 'dschungel-blume.webp', block: 0, dy: 530, seite: 'rechts', rand: 10, breite: 54 },
    { bild: 'dschungel-farn.webp', block: 0, dy: 590, seite: 'rechts', rand: 16, breite: 46, anim: { art: 'schwingen', verz: -1.6 } }, // unten rechts liegt der Tempo-Knopf
    { bild: 'dschungel-fackel.webp', block: 0, dy: 260, seite: 'links', rand: 16, breite: 15, anim: { art: 'flackern', x: 0.5, y: 0.08, verz: -0.6 } },
    { bild: 'dschungel-tukan.webp', block: 0, dy: 290, seite: 'links', rand: 40, breite: 40, anim: { art: 'wackeln', verz: -2.4 } },
    { bild: 'dschungel-palme.webp', block: 0, dy: 390, seite: 'links', rand: 10, breite: 58, anim: { art: 'schwingen', verz: -2.2 } },
    { bild: 'dschungel-bruecke.webp', block: 0, dy: 500, seite: 'links', rand: 8, breite: 90 },
    { bild: 'dschungel-faultier.webp', block: 0, dy: 560, seite: 'links', rand: 40, breite: 50, anim: { art: 'baumeln', verz: -1.5 } },
    { bild: 'dschungel-fackel.webp', block: 0, dy: 645, seite: 'links', rand: 30, breite: 15, anim: { art: 'flackern', x: 0.5, y: 0.08, verz: -3.1 } },
    { bild: 'dschungel-bananenstaude.webp', block: 0, dy: 140, seite: 'links', rand: 6, breite: 52, anim: { art: 'schwingen', verz: -3.6 } },
    { bild: 'dschungel-monstera.webp', block: 0, dy: 440, seite: 'rechts', rand: 50, breite: 32, anim: { art: 'schwingen', verz: -1 } },
    { bild: 'dschungel-felsen.webp', block: 0, dy: 610, seite: 'links', rand: 70, breite: 40 },
    { bild: 'dschungel-pilze.webp', block: 0, dy: 470, seite: 'links', rand: 60, breite: 26 },
    { bild: 'dschungel-bambus.webp', block: 0, dy: 20, seite: 'links', rand: 40, breite: 34, anim: { art: 'schwingen', verz: -0.9 } },
  ],
  startMitte: 127,
  // fallende Blätter (Schneefall-Mechanik, Form in design/event-dschungel.css), Grüntöne + ein paar Blüten
  schneeflocken: 26,
  flocke: { dauerSek: [10, 18], groesse: [5, 9], wehen: [-50, 50], farben: ['#6fbf4a', '#4f9a3a', '#8fd15a', '#3d7f34', '#e85a7a', '#ffcf4a'] },
};
