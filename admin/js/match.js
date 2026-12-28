// ADMIN – Auswertung DESERT (ab 1.28.0, Wunsch Lukas 28.12.2026: „wer mit wem gespielt hat, gegen Bots, mit Freunden usw.“).
// Kein HTML, kein Netz (in tests/admin.test.mjs getestet). Eingabe: Runden aus der RPC idlechurch_admin_match, neueste zuerst.
export const MATCH_LAEUFT_MIN = 5; // ohne Ergebnis: so lange gilt eine Runde als „läuft“, danach als abgebrochen
export const MATCH_FIGUREN = ['mose', 'paulus', 'jakob', 'isaak'];

const wer = (p) => p.konto_id || `gast:${String(p.name || '').trim().toLowerCase()}`;
// Konto: Benutzername, dazu der Name im Match, wenn er anders ist. Gast: „Name (Gast)“
export function matchName(p) {
  if (!p.konto_id) return `${p.name || '?'} (Gast)`;
  const konto = p.konto || p.name || '?';
  return p.name && p.konto && p.name.toLowerCase() !== p.konto.toLowerCase() ? `${konto} („${p.name}“)` : konto;
}

export function matchAuswerten(runden, jetzt = Date.now()) {
  const spieler = new Map(), paare = new Map(), figuren = new Map(MATCH_FIGUREN.map((id) => [id, { id, gewaehlt: 0, gewonnen: 0 }]));
  const s = { runden: 0, freunde: 0, bots: 0, fertig: 0, abgebrochen: 0, laufen: 0, gaeste: 0, dauer: null };
  let sek = 0;
  const liste = [];
  for (const r of Array.isArray(runden) ? runden : []) {
    const plaetze = Array.isArray(r?.plaetze) ? r.plaetze : [], menschen = plaetze.filter((p) => !p.bot);
    if (!menschen.length) continue; // alle Konten gelöscht
    const freunde = menschen.length > 1, fertig = menschen.some((p) => p.platz);
    const stand = fertig ? 'fertig' : jetzt - Date.parse(r.zeit) < MATCH_LAEUFT_MIN * 60000 ? 'laeuft' : 'abgebrochen';
    s.runden++; s[freunde ? 'freunde' : 'bots']++; s[{ fertig: 'fertig', laeuft: 'laufen', abgebrochen: 'abgebrochen' }[stand]]++;
    if (fertig && r.sek) sek += r.sek;
    for (const p of menschen) {
      const id = wer(p), x = spieler.get(id) || { id, konto_id: p.konto_id || null, name: p.konto_id ? p.konto || p.name || '?' : matchName(p), runden: 0, freunde: 0, bots: 0, siege: 0, zuletzt: r.zeit };
      x.runden++; x[freunde ? 'freunde' : 'bots']++; if (p.platz === 1) x.siege++; if (r.zeit > x.zuletzt) x.zuletzt = r.zeit;
      spieler.set(id, x);
      const f = figuren.get(p.figur); if (f) { f.gewaehlt++; if (p.platz === 1) f.gewonnen++; }
    }
    const kennungen = [...new Set(menschen.map(wer))].sort();
    kennungen.forEach((a, i) => { for (const b of kennungen.slice(i + 1)) { const k = `${a}|${b}`, x = paare.get(k) || { wer: [a, b], runden: 0, zuletzt: r.zeit }; x.runden++; if (r.zeit > x.zuletzt) x.zuletzt = r.zeit; paare.set(k, x); } });
    // Sieger zuerst, Bots ohne Platz zuletzt
    liste.push({ id: r.id, zeit: r.zeit, version: r.version || '', sek: r.sek || null, freunde, stand, bots: plaetze.length - menschen.length,
      menschen: [...menschen].sort((a, b) => (a.platz || 9) - (b.platz || 9)).map((p) => ({ name: matchName(p), konto_id: p.konto_id || null, figur: p.figur, platz: p.platz || null, ko: p.ko || 0 })) });
  }
  const meiste = (a, b) => b.runden - a.runden || String(b.zuletzt).localeCompare(String(a.zuletzt));
  s.gaeste = [...spieler.values()].filter((x) => !x.konto_id).length;
  if (s.fertig) s.dauer = Math.round(sek / s.fertig);
  return { summe: { ...s, spieler: spieler.size }, liste, spieler: [...spieler.values()].sort(meiste),
    paare: [...paare.values()].map((p) => ({ ...p, namen: p.wer.map((id) => spieler.get(id).name) })).sort(meiste),
    figuren: [...figuren.values()].sort((a, b) => b.gewaehlt - a.gewaehlt) };
}

export const matchDauer = (sek) => (sek ? `${Math.floor(sek / 60)}:${String(Math.round(sek % 60)).padStart(2, '0')} min` : '–');
export const anteil = (teil, ganz) => (ganz ? `${Math.round((teil / ganz) * 100)} %` : '–');
