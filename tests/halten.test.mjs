// ab 0.60.0: „+1“ gedrückt halten = wiederholt kaufen (js/ansicht/welt/halten.js)
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { haltenWiederholen } from '../js/ansicht/welt/halten.js';
import { ANIMATION } from '../design/aussehen.js';

const warten = (ms) => { for (let t = 0; t < ms; t += 10) mock.timers.tick(10); }; // Folge-Timer laufen nur bei kleinen Schritten

function knopfBauen() {
  const k = new EventTarget();
  k.disabled = false; k.isConnected = true;
  let kaeufe = 0;
  haltenWiederholen(k, () => { kaeufe++; });
  k.addEventListener('click', () => { kaeufe++; }); // normaler Kauf-Listener (nach haltenWiederholen angemeldet)
  const ev = (art) => { const e = new Event(art); e.button = 0; k.dispatchEvent(e); };
  return { k, ev, kaeufe: () => kaeufe };
}

test('Halten: kurzes Antippen kauft genau einmal', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
  const { ev, kaeufe } = knopfBauen();
  ev('pointerdown'); warten(100); ev('pointerup'); ev('click');
  assert.equal(kaeufe(), 1);
  } finally { mock.timers.reset(); }
});

test('Halten: lang halten kauft wiederholt, immer schneller, Loslass-Klick zählt nicht extra', () => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try {
  const { ev, kaeufe } = knopfBauen();
  ev('pointerdown');
  warten(ANIMATION.haltenVerzoegerungMs);
  assert.equal(kaeufe(), 1);
  warten(2000);
  const nach2s = kaeufe();
  assert.ok(nach2s > 15, `nur ${nach2s} Käufe`);
  ev('pointerup'); ev('click');
  assert.equal(kaeufe(), nach2s); // Klick beim Loslassen geschluckt
  warten(1000);
  assert.equal(kaeufe(), nach2s); // nach dem Loslassen nichts mehr
  ev('click'); // nächstes normales Antippen zählt wieder
  assert.equal(kaeufe(), nach2s + 1);
  } finally { mock.timers.reset(); }
});

test('Halten: späterer Klick ohne Loslassen am Knopf (Tastatur/VoiceOver) wird nicht geschluckt', () => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try {
    const { ev, kaeufe } = knopfBauen();
    ev('pointerdown'); warten(ANIMATION.haltenVerzoegerungMs + 300);
    ev('pointerleave'); // Finger vom Knopf weggezogen → kein Klick
    const n = kaeufe();
    warten(2000); ev('click');
    assert.equal(kaeufe(), n + 1);
  } finally { mock.timers.reset(); }
});

test('Halten: stoppt, sobald der Knopf gesperrt ist oder der Browser scrollt', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
  const { k, ev, kaeufe } = knopfBauen();
  ev('pointerdown'); warten(ANIMATION.haltenVerzoegerungMs + 500);
  k.disabled = true; const n = kaeufe(); warten(1000);
  assert.equal(kaeufe(), n);
  k.disabled = false; ev('pointerdown'); ev('pointercancel'); warten(2000);
  assert.equal(kaeufe(), n);
  } finally { mock.timers.reset(); }
});
