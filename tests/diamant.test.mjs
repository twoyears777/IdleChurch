// Diamanttruhe (ab 0.61.0, Wunsch Lukas): Fake-Angebot – Meldung wörtlich, Bild und Aussehen vorhanden, keine echte Truhe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TEXTE } from '../js/inhalte/texte.js';
import { TRUHEN } from '../js/inhalte/truhen.js';
import { SHOP_AUSSEHEN } from '../design/aussehen.js';

test('Diamanttruhe: Meldung wörtlich von Lukas, Preis 4,99 €', () => {
  const T = TEXTE.shop.diamant;
  assert.equal(T.meldung, 'Oje. Sogar echtes Geld ist es dir wert besser zu sein als die anderen. Lass es doch lieber ein fairen Wettkampf sein!');
  assert.equal(T.preis, '4,99 €');
});

test('Diamanttruhe: Bild und Aussehen da, aber keine kaufbare Truhe', () => {
  assert.ok(existsSync(new URL('../assets/truhen/diamant.webp', import.meta.url)));
  assert.ok(SHOP_AUSSEHEN.diamant);
  assert.ok(!TRUHEN.some((t) => t.id === 'diamant'));
});
