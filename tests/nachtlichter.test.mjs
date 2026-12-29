// Tests 1.30.1: Jedes Ministry leuchtet nachts, passend zum gezeigten Gebäude (Feedback #30: Jüngerschaftsschule blieb dunkel)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MINISTRIES } from '../js/inhalte/ministries/index.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { aussehenFuer } from '../design/aussehen.js';

const da = (pfad) => existsSync(fileURLToPath(new URL('../' + pfad, import.meta.url)));
const looks = [null, ...REGELN.ministryLook.map((l) => l.datei)];

test('jedes Ministry hat auf jeder Ausbaustufe ein Nachtlicht, dessen Bild es gibt', () => {
  for (const { id } of MINISTRIES) for (const look of looks) {
    const pfad = aussehenFuer(id).nachtBild?.(look);
    assert.ok(pfad, `${id} (${look || 'normal'}): kein Nachtlicht`);
    assert.ok(da(pfad), `${id} (${look || 'normal'}): ${pfad} fehlt`);
  }
});

test('das Nachtlicht gehört zum Gebäude, das gerade zu sehen ist', () => {
  for (const { id } of MINISTRIES) for (const look of looks) {
    const a = aussehenFuer(id);
    const ausgebaut = look && a.gebaeudeLook && da(a.gebaeudeLook(look)); // sonst zeigt gebaeudeSvg das normale Bild
    assert.equal(a.nachtBild(look), (ausgebaut ? a.gebaeudeLook(look) : a.gebaeudeBild).replace('gebaeude', 'nacht'), `${id} (${look || 'normal'})`);
  }
});
