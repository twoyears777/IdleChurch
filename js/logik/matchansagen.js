// LOGIK: Ansagen im Match-Spiel (ab 1.26.0) – es steht immer nur eine da. Eine wichtigere löst die laufende sofort ab,
// eine unwichtigere wartet kurz (höchstens eine, höchstens 2 s) und kommt danach. Anzeige: js/ansicht/matchmenue.js.
export const RANG = { ruhe: 0, hinweis: 1, ko: 2, sturm: 3, gefahr: 4, zahl: 5 };
const WARTEN_MS = 2000;

export function ansagenReihe() {
  let an = null, wartet = null; // { text, art, ms, rang, bis | spaet }
  return {
    // t = jetzt in Millisekunden
    dazu(a, t) {
      const laeuft = an && t < an.bis;
      if (laeuft && a.text !== an.text && a.rang < an.rang) { if (!wartet || t >= wartet.spaet || a.rang >= wartet.rang) wartet = { ...a, spaet: t + WARTEN_MS }; return; }
      if (laeuft && a.text === an.text) an.bis = Math.max(an.bis, t + a.ms); else an = { ...a, bis: t + a.ms };
    },
    jetzt(t) {
      if (an && t >= an.bis) { an = wartet && t < wartet.spaet ? { ...wartet, bis: t + wartet.ms } : null; wartet = null; }
      return an;
    },
    leeren() { an = null; wartet = null; },
  };
}
