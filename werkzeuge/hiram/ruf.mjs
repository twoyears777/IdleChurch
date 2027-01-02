// WERKZEUG (ab 1.45.0): Hirams Zugang zum Server. Den Schlüssel (x-hiram-key) hängt die Umgebung selbst an, er steht nirgends im Repo.
//   node werkzeuge/hiram/ruf.mjs start
//   node werkzeuge/hiram/ruf.mjs fertig '{"id":33,"stand":"gefixt","bericht":"…"}'
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

const quelle = readFileSync(new URL('../../js/system/rangliste.js', import.meta.url), 'utf8');
const URL_SERVER = quelle.match(/https:\/\/[a-z]+\.supabase\.co/)[0];
const OEFFENTLICH = quelle.match(/sb_publishable_[\w-]+/)[0];

export function ruf(aktion, daten = {}) {
  const aus = execFileSync('curl', ['-sS', '--max-time', '30', '-H', `apikey: ${OEFFENTLICH}`, '-H', 'Content-Type: application/json',
    '--data-binary', '@-', `${URL_SERVER}/rest/v1/rpc/idlechurch_hiram`], { input: JSON.stringify({ p_aktion: aktion, p_daten: daten }), encoding: 'utf8' });
  return JSON.parse(aus);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const r = ruf(process.argv[2] || 'start', JSON.parse(process.argv[3] || '{}'));
  console.log(JSON.stringify(r, null, 1));
  if (r?.fehler || r?.code) process.exit(1);
}
