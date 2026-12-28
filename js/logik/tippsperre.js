// LOGIK: Sperre für Knöpfe, die plötzlich unter dem Finger auftauchen (ab 1.29.0): am Rundenende im Match-Spiel und in der Ankündigung.
// Erst nach erstMs zählt ein Tipp. Wer vorher weitertippt, muss kurz aufhören (ruheMs), höchstens aber hoechstensMs warten.
export function tippSperre({ erstMs, ruheMs, hoechstensMs }) {
  let bis = 0, spaetestens = 0;
  return {
    an(jetzt) { bis = jetzt + erstMs; spaetestens = jetzt + hoechstensMs; },
    aus() { bis = 0; },
    // Ein Tipp: → true = zählt nicht
    haelt(jetzt) { if (jetzt >= bis) return false; bis = Math.min(spaetestens, Math.max(bis, jetzt + ruheMs)); return true; },
  };
}
