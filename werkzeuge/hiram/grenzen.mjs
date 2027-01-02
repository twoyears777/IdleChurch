// WERKZEUG (ab 1.45.0): Was Hiram allein live stellen darf. Reine Logik, geprüft in tests/hiram.test.mjs.
// Erlaubt sind nur Ansicht, Design, Texte und Tests. Alles andere (Spielstand, Konten, Zahlen, Server, Regeln) macht Lukas.
const ERLAUBT = [/^js\/ansicht\//, /^design\//, /^js\/inhalte\/texte\//, /^tests\/[\w-]+\.test\.mjs$/, /^index\.html$/,
  /^docs\/HIRAM-LOG\.md$/, /^dateien\.json$/, /^version\.json$/];
const TABU = [/^js\/inhalte\/texte\/(rechtliches|neuigkeiten)\.js$/];
export const MAX_DATEIEN = 10, MAX_ZEILEN = 150;

// dateien: [{ pfad, plus, minus, art }] (art: git-Status A/M/D/R) → Liste der Gründe, leer = darf live
export function verstoesse(dateien, alt, neu) {
  const g = [];
  for (const d of dateien) {
    if (!ERLAUBT.some((r) => r.test(d.pfad)) || TABU.some((r) => r.test(d.pfad))) g.push(`nicht erlaubt: ${d.pfad}`);
    if (d.art !== 'M' && !(d.art === 'A' && /^(tests|docs)\//.test(d.pfad))) g.push(`nur ändern, nicht anlegen/löschen: ${d.pfad}`);
    if (/^tests\//.test(d.pfad) && d.minus > 0) g.push(`bestehende Tests bleiben, wie sie sind: ${d.pfad}`);
  }
  const code = dateien.filter((d) => !/^(tests|docs)\/|^dateien\.json$|^version\.json$/.test(d.pfad));
  if (!code.length) g.push('keine Änderung am Spiel');
  if (!dateien.some((d) => /^tests\//.test(d.pfad) && d.plus > 0)) g.push('Test für den Bug fehlt');
  if (code.length > MAX_DATEIEN) g.push(`zu viele Dateien (${code.length})`);
  const zeilen = code.reduce((s, d) => s + d.plus + d.minus, 0);
  if (!(zeilen <= MAX_ZEILEN)) g.push(`zu groß (${zeilen} Zeilen)`);
  if (neu !== naechsteVersion(alt)) g.push(`Version muss ${naechsteVersion(alt)} sein, ist ${neu}`);
  return g;
}

// 1.44.0-1 → 1.44.1-1 (Hotfix)
export function naechsteVersion(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)-\d+$/.exec(v);
  return m ? `${m[1]}.${m[2]}.${Number(m[3]) + 1}-1` : '';
}
