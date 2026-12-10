// INHALT: Koop-Multiplayer (ab 0.87.0, Wunsch Lukas 10.12.2026). Nur Werte, keine Logik.
// Server-Gegenstück: werkzeuge/sql/supabase-0.87.0-koop.sql – kostenFaktor, zielPlatz/zielStufe, wartezeitStunden und die
// Platz-Werte (js/inhalte/plaetze.js) stehen dort noch einmal; tests/koop.test.mjs vergleicht sie. Änderung = beide Stellen.
//  kostenFaktor       Bau- und Stufenpreise × diesen Wert (Vorschlag Claude: 1 = normale Preise → Sieg nach ca. 36 h ohne
//                     Charaktere, `npm run sim:koop`; 0,3 ≈ 10 h, 0,05 ≈ 1 h)
//  zielPlatz/zielStufe  Sieg: Ministry auf diesem Platz erreicht diese Stufe (Lukas: „7. Ministry auf Stufe 10“)
//  charaktereJeSpieler  so viele Charaktere bringt jeder mit (Lukas: 2; alle 4 wirken für beide)
//  wartezeitStunden   nach dem Ende einer Partie (Sieg/Aufgeben) bis zur nächsten (Lukas: 1 h)
//  belohnung          je Spieler beim Sieg (Lukas: 1 Pack + 50 Segen); booster = id aus js/inhalte/booster.js (Annahme Claude: „danke“)
//  abgleichSek        so oft fragt das Handy den gemeinsamen Stand ab (Vorschlag Claude)
//  maxKaufAnzahl      höchstens so viele Stufen auf einmal (Server-Grenze)
//  ranglisteAnzahl    Einträge der Koop-Rangliste
export const KOOP = {
  kostenFaktor: 1,
  zielPlatz: 7,
  zielStufe: 10,
  charaktereJeSpieler: 2,
  wartezeitStunden: 1,
  belohnung: { segen: 50, booster: 'danke' },
  abgleichSek: 15,
  maxKaufAnzahl: 1000,
  ranglisteAnzahl: 50,
};
