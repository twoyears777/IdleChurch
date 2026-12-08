// ab 0.64.0 (Wunsch Lukas): Vogelbuch anderer Spieler im Profil – Server-Daten werden geprüft übernommen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profilAufbereiten } from '../js/logik/spielerprofil.js';

const roh = (extra) => ({ name: 'Anna', prestige: 3, platz: 2, stufen: 10, ministries: {}, charaktere: {}, ...extra });

test('Profil: nur bekannte Vogelarten, jede einmal; Datum nur für entdeckte Arten', () => {
  const p = profilAufbereiten(roh({
    voegel: ['gimpel', 'gimpel', 'drache', 42, 'kleiber'],
    voegelDatum: { gimpel: 1765200000000, kleiber: 'gestern', uhu: 1765200000000, drache: 5 },
  }));
  assert.deepEqual(p.voegel, ['gimpel', 'kleiber']);
  assert.deepEqual(p.voegelDatum, { gimpel: 1765200000000 });
});

test('Profil: alter Server ohne Vogel-Felder → leeres Buch, kein Fehler', () => {
  const p = profilAufbereiten(roh({}));
  assert.deepEqual(p.voegel, []);
  assert.deepEqual(p.voegelDatum, {});
  assert.deepEqual(profilAufbereiten(roh({ voegel: 'gimpel', voegelDatum: [1] })).voegel, []);
});
