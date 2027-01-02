// ANSICHT: gemeinsamer Zustand der Karten-Fenster. Er liegt nur hier, damit er nie doppelt entsteht
// (die Module lesen und ändern ihn über das Objekt Z).
export const Z = {
  sortierenOffen: false, // Auswahl unter dem Sortier-Knopf der Kartenübersicht (ab 1.39.0)
  sammlungAnsicht: null, // Sortierung und Auf/Zu der Kartenübersicht (ab 0.10.0-8), beim ersten Öffnen geladen
  passBlaseOffen: false, // ab 0.23.0: Sprechblase „So bekommst du Pass-XP“ am Fortschrittsbalken
  neuigkeitenOffen: false, // ab 0.21.0: Neuigkeiten in den Einstellungen auf/zu (beim Öffnen des Fensters zu)
  buchSeite: 0, // ab 0.63.0: aufgeschlagene Seite im Vogelkunde-Buch (0 = Einband), beim Öffnen wieder 0
  buchFilter: 'alle', // ab 0.77.0: Inhaltsseite zeigt 'alle' | 'da' (gefunden) | 'fehlt'; bleibt, solange die App offen ist
  buchKapitelZu: [], // ab 0.77.0: zugeklappte Kapitel im Vogelbuch
  buchFremd: null, // ab 0.64.0: Vogelbuch eines anderen Spielers ({ name, voegel, voegelDatum }), sonst null
  letzterZustand: null, // damit Sortieren/Zuklappen sofort neu zeichnen kann
  offen: null, // { art: 'ministry'|'charakter'|'sammlung'|'spenden'|'prestige'|'erfolge'|'shop'|'belohnung', daten, verlauf, blatt, hg, html }
  // Woher die nächste Karte geöffnet wird (für den Zurück-Knopf). Wird nur gesetzt,
  // wenn man aus einem offenen Fenster heraus eine andere Karte öffnet.
  verlaufFuerNaechstes: [],
  blaetternFuerNaechstes: null, // ab 1.46.0: Kennungen der Sammlung in sichtbarer Reihenfolge, wenn die nächste Karte zum Durchwischen ist
  raetselFertig: null, // ab 1.12.0: gelöstes Jünger-Rätsel { raetsel, ergebnis }, bis „Nächstes Rätsel“
};
