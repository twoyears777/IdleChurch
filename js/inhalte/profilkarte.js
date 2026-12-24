// INHALT: Profil-Karte gestalten (ab 0.82.0, Wunsch Lukas 10.12.2026): Hintergrund, Lieblingskarten, Lieblingsvogel.
// Kein Rahmen, kein Spruch (Lukas). Hintergründe mit event: nur frei, wenn man bei diesem Event mitgespielt hat (Lukas: B1).
// Aussehen der Hintergründe: design/elemente-17h-profilkarte.css (data-hg), Namen: TEXTE.profil.hintergruende.
export const PROFILKARTE = {
  hintergruende: [
    { id: '' }, // Standard = Aussehen wie bisher
    { id: 'pergament' },
    { id: 'kirchenfenster' },
    { id: 'sternennacht' },
    { id: 'wiese' },
    { id: 'eisdisco', event: 'eisdisco-2026' },
    { id: 'rave', event: 'rave-2026' },
    { id: 'dreieinigkeit', event: 'dreieinigkeit-2026', schalter: 'dreieinigkeit' }, // ab 1.0.0: Mini-Event, alle drei Legendären bis 31.12.2026
    { id: 'heiligenacht', event: 'heilige-nacht-2026', schalter: 'heiligenacht' }, // ab 1.24.0: Krippe komplett (24.–26.12.2026)
  ],
  karten: 3, // so viele Lieblingskarten (= PROFIL_BESTE_KARTEN, Wunsch Lukas „top 3“)
};
