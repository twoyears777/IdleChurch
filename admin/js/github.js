// ADMIN – Versionsverlauf aus GitHub (Wunsch Lukas 17.12.2026): GitHub-Pages-Deployments (öffentlich, ohne Login) und die
// version.json je Stand. Gleiche Quelle wie die Live-Uhrzeit beim Release (docs/ARBEITSWEISE.md). Eine API-Anfrage je Öffnen
// (GitHub erlaubt 60/h ohne Login); version.json je Commit ändert sich nie → im Browser gemerkt.
import { versionenVerlauf } from './logik.js';
import { lokal, schreiben } from '../../js/logik/ablage.js';

const REPO = 'twoyears777/IdleChurch';
const MERKEN = 'idlechurch_admin_versionen'; // { sha: '1.7.0-2' }
const WARTEN = 10000;

function mitZeit(url) {
  const ab = new AbortController();
  const t = setTimeout(() => ab.abort(), WARTEN);
  return fetch(url, { signal: ab.signal, cache: 'no-store' }).finally(() => clearTimeout(t));
}

function gemerkt() { try { return JSON.parse(localStorage.getItem(MERKEN) || '{}') || {}; } catch { return {}; } }
function merken(m) { schreiben(lokal(), MERKEN, m); }

// Aktuelle Version direkt von der Seite (das Panel liegt auf derselben Pages-Seite) – klappt auch ohne GitHub
export async function aktuelleVersion() {
  const r = await mitZeit('../version.json');
  return (await r.json())?.version || null;
}

// Rückgabe: Liste aus versionenVerlauf (neueste zuerst). Wirft bei Netz-/GitHub-Fehlern.
export async function versionenLaden(anzahl = 3) {
  const r = await mitZeit(`https://api.github.com/repos/${REPO}/deployments?environment=github-pages&per_page=50`);
  if (!r.ok) throw new Error(`github ${r.status}`);
  const deployments = await r.json();
  const versionen = gemerkt();
  const gefunden = new Set();
  // Neueste zuerst lesen, bis eine Version mehr als nötig gefunden ist (dann steht „seit“ der ältesten angezeigten sicher fest)
  for (const d of deployments) {
    if (!d?.sha) continue;
    if (!versionen[d.sha]) {
      const v = await mitZeit(`https://raw.githubusercontent.com/${REPO}/${d.sha}/version.json`).then((x) => (x.ok ? x.json() : null)).catch(() => null);
      if (typeof v?.version === 'string') versionen[d.sha] = v.version;
    }
    if (versionen[d.sha]) gefunden.add(versionen[d.sha].split('-')[0]);
    if (gefunden.size > anzahl) break;
  }
  merken(versionen);
  return versionenVerlauf(deployments, versionen, Date.now(), anzahl);
}
