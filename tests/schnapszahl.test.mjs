// ab 0.46.0: „67“ auf dem Kontostand (js/logik/schnapszahl.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zahl } from '../js/ansicht/format.js';
import { REGELN } from '../js/inhalte/regeln.js';
import { anzeigeZiffern, zeigt67, auf67, segenGutschreiben } from '../js/logik/schnapszahl.js';

test('Schnapszahl: Ziffern wie in der Anzeige (zahl())', () => {
  for (let i = 0; i < 5000; i++) {
    const w = Math.pow(10, Math.random() * 40) * (Math.random() < 0.1 ? 1 : 1.0001);
    assert.equal(anzeigeZiffern(w), zahl(w).replace(/[^0-9]/g, ''), String(w));
  }
  assert.equal(zeigt67(1670000), true); // 1,67M
  assert.equal(zeigt67(1500000), false);
});

test('Schnapszahl: nur aufrunden, höchstens Aufschlag, sonst unverändert', () => {
  const max = REGELN.schnapszahlMaxAufschlag;
  assert.ok(max > 0 && max <= 0.1);
  let treffer = 0;
  for (let i = 0; i < 3000; i++) {
    const alt = Math.pow(10, 2 + Math.random() * 20);
    const betrag = alt * Math.random();
    const neu = auf67(alt, betrag);
    assert.ok(neu >= betrag && neu <= betrag * (1 + max) + 1e-6 * betrag);
    if (neu !== betrag) assert.equal(zeigt67(alt + neu), true);
    if (zeigt67(alt + neu)) treffer++;
  }
  assert.ok(treffer > 3000 * 0.15, `zu selten 67: ${treffer}`);
  assert.equal(auf67(1000, 0), 0);
  assert.equal(auf67(1000, 5, 0), 5);
});


test('Schnapszahl: Segen 1640 + 1000 → 2,67K statt 2,64K', () => {
  const z = { dauerhaft: { segen: 1640 } };
  const echt = segenGutschreiben(z, 1000);
  assert.equal(z.dauerhaft.segen, 1640 + echt);
  assert.equal(zahl(z.dauerhaft.segen), '2,67K');
  assert.equal(segenGutschreiben(z, 0), 0);
});
