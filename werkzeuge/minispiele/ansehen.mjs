// Browser-Ansicht der Map eines Events ab 1.33.0 (Nachbau von werkzeuge/babel/ansehen.mjs). Aufruf: node werkzeuge/minispiele/ansehen.mjs <zielordner> <event-id> [breite=390] [höhe=844]
import { join } from 'node:path';
import { starten } from './starten.mjs';

const [ziel, id, breite = 390, hoehe = 844] = process.argv.slice(2);
const B = id.split('-')[0];
const { s, fehler, zu } = await starten({ id, breite, hoehe });
const bild = (n) => s.screenshot({ path: join(ziel, `${B}-${breite}-${n}.png`) });
try {
  await s.waitForSelector('html[data-event] .gebaeude img', { timeout: 25000 });
  await s.waitForTimeout(4000); await bild('1-start');
  const offen = await s.evaluate(() => [...document.querySelectorAll('.blatt, .fenster')].filter((e) => e.offsetParent).map((e) => e.className + ' ' + (e.dataset.art || '')));
  console.log('offene Fenster:', offen.join(' | ') || 'keine');
  const w = s.locator('#welt');
  for (let i = 2; i <= 5; i++) {
    const rest = await w.evaluate((e) => { const a = e.scrollTop; e.scrollTop -= e.clientHeight * 0.72; return a !== e.scrollTop; });
    if (!rest) break;
    await s.waitForTimeout(900); await bild(i + '-weiter');
  }
  if (await s.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fehler.push('Überlauf zur Seite');
} catch (e) { fehler.push('Ablauf: ' + e.message.split('\n')[0]); await bild('fehler'); }
await zu();
console.log(fehler.length ? [...new Set(fehler)].join('\n') : 'keine Fehler');
process.exitCode = fehler.length ? 1 : 0;
