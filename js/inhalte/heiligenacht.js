// INHALT: Weihnachtsaktion „Die Heilige Nacht“ (ab 1.24.0, Wunsch Lukas 24.12.2026: „Heiligabend-Geschenk … von heute bis übermorgen“).
// Nur Werte, keine Logik. Alle Zahlen Vorschlag Claude (docs/BALANCING-PRUEFEN.md).
export const HEILIGENACHT = {
  id: 'heilige-nacht-2026', // dauerhaft.eventBelohnungen[id] = true, sobald die Krippe komplett ist (Profil-Hintergrund)
  ende: '2026-12-27T00:00:00+01:00', // bis dahin lassen sich auch verpasste Tage nachholen
  // Geschenke: ab ihrem Tag offen. figuren = Ebenen der Szene (design/heiligenacht.js), auftritt = Bild beim Auspacken
  geschenke: [
    { id: 'heiligabend', tag: 24, ab: '2026-12-24T00:00:00+01:00', paket: 'rot', auftritt: 'familie', figuren: ['maria', 'josef', 'kind'], segen: 30 },
    { id: 'tag1', tag: 25, ab: '2026-12-25T00:00:00+01:00', paket: 'blau', auftritt: 'hirten', figuren: ['hirte', 'hirtenkind', 'schaf', 'schafmuetze'], segen: 20 },
    { id: 'tag2', tag: 26, ab: '2026-12-26T00:00:00+01:00', paket: 'gruen', auftritt: 'tiere', figuren: ['ochse', 'esel'], segen: 20 },
  ],
  tippsBisOffen: 3, // so oft antippen, bis das Paket aufspringt
  // Weg der Weisen: jede geöffnete Quest-Truhe = 1 Stern. Bei so vielen Sternen kommt der Weise an.
  // spendenMinuten = Minuten des aktuellen Ertrags
  weise: [
    { id: 'weiser1', sterne: 3, spendenMinuten: 30, segen: 0 },
    { id: 'weiser2', sterne: 6, spendenMinuten: 0, segen: 10 },
    { id: 'weiser3', sterne: 9, spendenMinuten: 0, segen: 10 },
  ],
};
