// INHALT: Umzug auf idlechurch.de (ab 1.9.0, Wunsch Lukas 17.12.2026). Adressen und Regeln, keine Texte (TEXTE.umzug in
// js/inhalte/texte/umzug.js), kein Balancing. Ablauf: js/logik/umzug.js, js/system/umzug.js, js/ansicht/umzug.js.
// Schalter: 'umzug' (Fenster auf der alten Adresse), 'umzugpflicht' (alte Adresse nur noch Umzug).
export const UMZUG = {
  neueAdresse: 'https://idlechurch.de/',
  neueHosts: ['idlechurch.de', 'www.idlechurch.de'],
  alteHosts: ['twoyears777.github.io'],
  parameter: 'umzug', // ?umzug=CODE im Link zur neuen Adresse (bleibt auch im Start-Link der neuen Homebildschirm-App)
  codeLaenge: 8, // wie in werkzeuge/sql/supabase-1.9.0-umzug.sql
  codeZeichen: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', // ohne I, O, 0, 1
  maxZeichen: 4000000, // größer → Tagessicherungen und alte Kopien bleiben zurück (Server nimmt bis 5 Mio.)
  ohneWennZuGross: ['idlechurch_tage', 'idlechurch_kaputt', 'idlechurch_rettung_vorher', 'idlechurch_vor_wolke', 'idlechurch_sicherung'],
  nichtMitnehmen: ['idlechurch_umzug_alt', 'idlechurch_umzug_neu', 'idlechurch_laden'], // eigene Merker, Ladebildschirm
  spaeterStunden: 12, // „Später“ auf der alten Adresse: so lange nicht mehr fragen (Vorschlag Claude)
  // Neues App-Symbol (ab 1.9.0, Canva, Abendhimmel): nur auf der neuen Adresse, damit man altes und neues Symbol unterscheidet
  manifestNeu: 'manifest-neu.json',
  symbolApple: 'icons/neu-180.png',
  symbolKlein: 'icons/neu-192.png',
  symbolAlt: 'icons/icon-180.png',
  fensterParameter: 'aus', // ?aus=app: Link kam aus der alten Homebildschirm-App (öffnet im Fenster über der App, ab 1.9.2)
  dankSegen: 50, // ab 1.9.2 (Wunsch Lukas 18.12.2026): Dankeschön für den Umzug, einmal pro Spielstand
  statusWartenMs: 4000, // Nachfrage „schon abgeholt?“ beim Start der alten Seite höchstens so lange abwarten
};
