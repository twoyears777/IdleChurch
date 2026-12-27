// Bremse für den Spielserver (Go Lukas 27.12.2026): Wie oft darf ein Anschluss je Minute Räume öffnen oder sich verbinden? Grenzen stehen in wrangler.jsonc („ratelimits“).
// Gezählt wird bei Cloudflare, nur kurz im Speicher. Wir schreiben keine Adressen auf.
// IPv6: Ein Anschluss hat Milliarden Adressen, gleich sind nur die ersten vier Blöcke. Also zählen die, sonst nimmt man einfach jedes Mal die nächste.
export function anschluss(ip) {
  const s = String(ip || ''); if (!s.includes(':')) return s || 'unbekannt';
  const v4 = s.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i); if (v4) return v4[1];
  const [vorn, hinten] = s.split('::').map((t) => (t ? t.split(':') : [])), alle = hinten ? [...vorn, ...Array(Math.max(0, 8 - vorn.length - hinten.length)).fill('0'), ...hinten] : vorn;
  return alle.slice(0, 4).map((b) => parseInt(b, 16).toString(16)).join(':');
}
// true = zu oft. Fehlt die Bremse oder klemmt sie, geht das Spiel vor
export async function zuOft(bremse, request) {
  if (!bremse) return false;
  try { return !(await bremse.limit({ key: anschluss(request.headers.get('CF-Connecting-IP')) })).success; } catch { return false; }
}
