// INHALT: Schalter auf dem Server (ab 0.79.0, Wunsch Lukas 10.12.2026: Funktionen im Notfall in Sekunden abschalten, ohne GitHub).
// Voreinstellung je Schalter, falls der Server (Tabelle idlechurch_schalter) nichts sagt oder noch nie erreicht wurde (Lukas: 2a).
// Events haben automatisch je einen Schalter 'event:<id>' (Voreinstellung an) – siehe js/logik/schalter.js.
// Neue Funktion mit Schalter: hier eintragen, im Code schalterAn('<name>') abfragen, Zeile in der Server-Tabelle anlegen.
export const SCHALTER = {
  voreinstellung: {
    feuerwerk: true, // Silvester-Feuerwerk über der Map (ab 1.36.2, 31.12.–1.1. 23:59) – für alle an
    nachtvoegel: true, // Nachtaktive Vögel (ab 0.78.0)
    daemmerungsvoegel: true, // Dämmerungsaktive Vögel (ab 0.78.0)
    partyvoegel: true, // Party-Gäste auf der Map der Kurz-Events (ab 0.72.0)
    neuigkeiten: true, // großes Fenster „Neuigkeiten“ (TEXTE.neuigkeitenMeldung)
    passbonus: false, // Bonusstufen im Pass (ab 0.80.0) – neu: im Zweifel aus, erst 'tester', dann 'an'
    'event:kritzel-2026': false, // Kritzel-Kirche (ab 0.83.0, ab 0.90.0 Start 15.12. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    'event:dschungel-2026': false, // Dschungel-Kirche (ab 1.5.0, Start 18.12. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    'event:goldrausch-2026': false, // Goldrausch (ab 1.10.0, Start 21.12. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    'event:atlantis-2026': false, // Atlantis (ab 1.11.0, Start 24.12. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    'event:arche-2026': false, // Arche Noah (ab 1.25.0, Start 27.12. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    'event:babel-2026': false, // Turmbau zu Babel (ab 1.31.0, Start 30.12. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    'event:david-2027': false, // David gegen Goliath (ab 1.33.0, Start 2.1. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    'event:speisung-2027': false, // Die Speisung der 5000 (ab 1.33.0, Start 5.1. 18 Uhr)
    'event:jona-2027': false, // Jona und der große Fisch (ab 1.33.0, Start 8.1. 18 Uhr)
    'event:josef-2027': false, // Josef in Ägypten (ab 1.34.0, Start 11.1. 18 Uhr)
    'event:kana-2027': false, // Die Hochzeit zu Kana (ab 1.34.0, Start 14.1. 18 Uhr)
    'event:rotesmeer-2027': false, // Durchs Rote Meer (ab 1.34.0, Start 17.1. 18 Uhr)
    'event:block-2026': false, // Dirt-Kirche (ab 0.90.0, Start 12.12. 18 Uhr): Ankündigung erst, wenn Lukas den Schalter umlegt
    teilen: false, // Spiel teilen in den Einstellungen (ab 0.84.0) – erst 'tester', dann 'an'
    qrcode: false, // QR-Code scannen + Bonus-Codes per Link (ab 0.93.0) – erst 'tester', dann 'an'
    uebersicht: false, // Übersicht „Dein Durchlauf“ statt „Spenden pro Sekunde“ (ab 0.97.0) – erst 'tester', dann 'an'
    profilkarte: false, // Profil-Karte gestalten (ab 0.82.0) – erst 'tester', dann 'an'
    tagnacht: false, // Tag-Nacht-Rhythmus: Welt in Dämmerung/Nacht gefärbt (ab 0.80.0) – erst 'tester', dann 'an'
    charakterlevel30: false, // Charakter-Karten bis Lv. 30 (ab 0.86.0) – aus: höchstes Level 10 wie bisher; erst 'tester', dann 'an'
    gabenneu: false, // Gaben überarbeitet (ab 0.88.1, Notizen Lukas): Adam, Jona, Gideon, Lazarus, Maria, Josef, Mirjam, Ruth, Kain,
    // Gabriel, Abraham, Timotheus, Salomo, Josua (gabenNeu in js/inhalte/mitarbeiter/*.js), Hirte-Deckel 120 % – erst 'tester', dann 'an'
    multiplayer: false, // Koop-Multiplayer (ab 0.88.0) – erst 'tester', dann 'an'
    eventzeiten: false, // Event-Zeiten aus dem Admin-Panel übernehmen (ab 0.81.0, js/logik/eventzeiten.js)
    dreieinigkeit: false, // Jahwe, Heiliger Geist, Mini-Event Dreieinigkeit, Neuigkeiten 1.0, Nachtvögel auf Event-Maps (ab 1.0.0) – erst 'tester', dann 'an'
    serverevents: false, // Events + Belohnungen aus dem Admin-Kalender (ab 0.92.0, js/logik/serverevents.js) – erst 'tester', dann 'an'
    umzug: false, // Fenster „Idle Church zieht um“ auf der alten Adresse (ab 1.9.0, js/umzug.js) – erst 'tester', dann 'an'
    juengerschule: false, // Jüngerschaftsschule + Jünger-Rätsel (ab 1.12.0) – erst 'tester', dann 'an'
    neueministries: false, // Gemeindegarten, Livestream, Missionsflieger samt Gaben (ab 1.32.1) – erst 'tester', dann 'an'
    ichbin: false, // Rainbow-Karte „ICH BIN“ samt Lichtern, Finale und „Drei in eins“ (ab 1.41.0) – erst 'tester', dann 'an'
    spielidee: false, // Minispiel-Ideen einschicken, Knopf neben dem Feedback (ab 1.43.0) – erst 'tester', dann 'an'
    tempel: false, // Minispiel Salomos Tempel (ab 1.44.0), ersetzt auf der Startseite Himmelfahrt – erst 'tester', dann 'an'
    himmelfahrt: false, // Minispiel Himmelfahrt (ab 1.15.0) – erst 'tester', dann 'an'
    werben: false, // Freunde einladen (ab 1.19.0) – erst 'tester', dann 'an'
    // ab 1.35.0: Einstieg für neue Spieler (Anleitung, kein Umzugs-Fenster für Neue). Voreinstellung AN: neue Spieler sind nie
    // eingeloggt, also nie Tester – der Schalter ist die Notbremse (aus = alte Ansicht)
    einstieg: true,
    heiligenacht: false, // Weihnachtsaktion „Die Heilige Nacht“ (ab 1.24.0, 24.–26.12.) – erst 'tester', dann 'an'
    match: false, // Match-Spiel in der Wüste (ab 1.26.0, Testversion gegen Bots) – erst 'tester', dann 'an'
    matchdaten: false, // Match-Spiel: melden, wer mit wem gespielt hat, samt Hinweis (ab 1.28.0) – nur in der Testphase 'an'
    matchwartung: false, // DESERT: Wartung, es startet keine Runde mit Freunden mehr (ab 1.30.0). Das Spiel fragt ihn nicht ab, der Spielserver liest ihn selbst (server/match/wartung.mjs)
    umzugpflicht: false, // alte Adresse zeigt nur noch den Umzug (ab 1.9.0) – erst nach der Testphase 'an'
  },
  eventVoreinstellung: true,
  neuHolenMin: 1, // Abruf beim Start, jede Minute (Lukas) und beim Zurückkommen in die App
};
