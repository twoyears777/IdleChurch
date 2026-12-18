// INHALT: Bonus-Codes per QR-Code (ab 0.93.0, Wunsch Lukas 11.12.2026 – Aushang im Jugendkreis).
// Der QR-Code ist ein Link mit ?code=<id>. Einlösen: in der App unter Einstellungen „QR-Code scannen“
// oder durch Öffnen des Links (Kamera-App → Browser). Jeder Code einmal je Spielstand, nur bis `bis`.
// Logik: js/logik/codes.js. Texte: TEXTE.codes.
export const CODES = {
  link: 'https://idlechurch.de/', // ab 1.8.0: neue Adresse (vorher https://twoyears777.github.io/IdleChurch/)
  parameter: 'code',
  liste: [
    // Jugendkreis 11.12.2026: 100 Segen, gilt bis Mitternacht (Wunsch Lukas)
    { id: 'jugendkreis', segen: 100, bis: '2026-12-12T00:00:00+01:00' },
    // Jugendkreis 18.12.2026: derselbe QR-Code nochmal für alle, 100 Segen, heute bis Mitternacht (Wunsch Lukas, ab 1.9.1)
    { id: 'jugendkreis', runde: '2026-12-18', segen: 100, von: '2026-12-18T00:00:00+01:00', bis: '2026-12-19T00:00:00+01:00' },
  ],
  gemerktMax: 50, // so viele eingelöste Codes bleiben im Spielstand
};
