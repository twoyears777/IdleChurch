// INHALT: Mini-Event „Die Dreieinigkeit“ (ab 1.0.0, Wunsch Lukas 14.12.2026). Startet, sobald der Schalter 'dreieinigkeit'
// an ist (Release), und endet am 31.12.2026 23:59 (Lukas). Wer in dieser Zeit alle drei Legendären besitzt, bekommt den
// Profil-Hintergrund und den Ladebildschirm „Dreieinigkeit“. Logik: js/logik/dreieinigkeit.js. Texte: TEXTE.dreieinigkeit.
export const DREIEINIGKEIT = {
  id: 'dreieinigkeit-2026', // steht nach dem Schaffen in dauerhaft.eventBelohnungen (schaltet den Profil-Hintergrund frei)
  ende: '2026-12-31T23:59:59+01:00',
  charaktere: ['jesus', 'jahwe', 'geist'], // Reihenfolge der Silhouetten (Jahwe, Jesus, Geist werden in der Ansicht sortiert)
  // Die sichere Legendäre (jede 10. Goldtruhe) ist immer eine, die man noch nicht hat (Vorschlag Claude, Go Lukas); ab 1.41.0 dauerhaft statt nur während der Aktion
  garantieFehlende: true,
  ladebildschirm: 'dreieinigkeit', // assets/ui/laden-dreieinigkeit.webp
};
