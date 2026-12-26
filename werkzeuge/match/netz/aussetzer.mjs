// Handy setzt aus (JavaScript steht, Verbindung bleibt): wie lange kommen danach die Eingaben zu spät?
import { Raum } from './raum.mjs'; import { Gast } from './gast.mjs'; import { bot, NAMEN } from './kern.mjs';
for (const pause of [200, 600, 1500, 5000, 20000]) {
  const aus = []; for (let n = 0; n < 8; n++) {
    const raum = new Raum(n * 77 + 5, 0), arten = Array.from({ length: 8 }, (_, i) => NAMEN[i % 4]); let jetzt = 0; const hin = [], her = [], v = 40;
    const g = new Gast(0, arten, (b) => hin.push([jetzt + v, b])); const s = raum.rein({ v: 1, schluessel: 'a'.repeat(20), art: arten[0] }, { senden: (m) => { if (typeof m !== 'string') her.push([jetzt + v, m]); }, zu() {} }, 0);
    raum.los(0); let ok = null, folge = 0, vorSpaet = 0; const start = 4000 + n * 37, ende = start + pause;
    for (; jetzt < ende + 9000 && ok === null; jetzt++) {
      if (jetzt % 33 === 0) { if (!raum.takt(jetzt)) break; if (jetzt > ende) { folge = s.letzteTick === raum.z.t ? folge + 1 : 0; if (folge >= 10) ok = jetzt - ende - 330; } }
      while (hin.length && hin[0][0] <= jetzt) raum.nachricht(s, hin.shift()[1], jetzt);
      if (jetzt >= start && jetzt < ende) continue; // Handy steht
      while (her.length && her[0][0] <= jetzt) g.bild(her.shift()[1], jetzt); if (jetzt === ende) g.schritt(pause, (z, i) => bot(z, i, .6), jetzt); else if (jetzt % 16 === 0) g.schritt(16, (z, i) => bot(z, i, .6), jetzt);
    } aus.push(ok ?? 'nie/raus'); }
  console.log('Aussetzer', String(pause).padStart(5), 'ms → wieder steuerbar nach ms:', aus.join(' '));
}
