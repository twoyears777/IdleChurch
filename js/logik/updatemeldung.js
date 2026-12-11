// LOGIK: Text einer Update-Meldung aufteilen (ab 0.91.0, Wunsch Lukas 10.12.2026: Release-Meldung wie eine echte Update-Meldung).
// Zeilen, die mit „-“, „•“ oder „*“ beginnen, werden Punkte einer Liste; alles andere bleibt Absatz. Leere Zeilen trennen Absätze.
// → [{ art: 'absatz', text } | { art: 'liste', punkte: [text] }]. Genutzt vom Spiel und von der Vorschau im Admin-Panel. Kein HTML.
export function updateTextTeilen(text) {
  const teile = [];
  for (const roh of String(text ?? '').split(/\r?\n/)) {
    const zeile = roh.trim();
    const punkt = /^[-•*]\s*(.+)$/.exec(zeile);
    const letztes = teile[teile.length - 1];
    if (punkt) {
      if (letztes?.art === 'liste') letztes.punkte.push(punkt[1]); else teile.push({ art: 'liste', punkte: [punkt[1]] });
    } else if (!zeile) {
      if (letztes) letztes.zu = true;
    } else if (letztes?.art === 'absatz' && !letztes.zu) letztes.text += ' ' + zeile;
    else teile.push({ art: 'absatz', text: zeile });
  }
  return teile.map(({ zu, ...t }) => t); // eslint-disable-line no-unused-vars
}
