// Große Zahlen anzeigen: 1.234, 12.5K, 3.40M, 1.67aa …
// Intern reichen normale JavaScript-Zahlen (bis ca. 1e308).

const KURZ = ['', 'K', 'M', 'B', 'T'];

function buchstaben(index) {
  // index 0 -> "aa", 1 -> "ab", … 25 -> "az", 26 -> "ba" …
  const a = 'abcdefghijklmnopqrstuvwxyz';
  return a[Math.floor(index / 26) % 26] + a[index % 26];
}

export function kuerzel(stufe) {
  if (stufe < KURZ.length) return KURZ[stufe];
  return buchstaben(stufe - KURZ.length);
}

export function formatZahl(wert) {
  if (!Number.isFinite(wert)) return '∞';
  if (wert < 0) return '-' + formatZahl(-wert);
  if (wert < 1000) {
    if (wert < 10 && wert % 1 !== 0) return wert.toFixed(2).replace('.', ',');
    return String(Math.floor(wert));
  }
  let stufe = Math.floor(Math.log10(wert) / 3);
  let basis = wert / Math.pow(1000, stufe);
  // Rundung kann 999.995 -> 1000.00 machen
  if (basis >= 999.995) { stufe += 1; basis = wert / Math.pow(1000, stufe); }
  const stellen = basis >= 100 ? 1 : 2;
  return basis.toFixed(stellen).replace('.', ',') + kuerzel(stufe);
}

export function formatDauer(sek) {
  sek = Math.max(0, Math.round(sek));
  const h = Math.floor(sek / 3600);
  const m = Math.floor((sek % 3600) / 60);
  const s = sek % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
