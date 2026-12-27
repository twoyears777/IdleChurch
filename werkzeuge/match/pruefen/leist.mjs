import fs from 'fs';
let q = fs.readFileSync(new URL('./schau.mjs', import.meta.url), 'utf8');
q = q.replace(/if \(art !== 'kirche'\) \{[\s\S]*?\n\}\n/, `
const cdp = await ctx.newCDPSession(s); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await s.locator('[data-los]').tap(); await s.evaluate(() => document.querySelector('[data-hilfelos]')?.click());
await s.evaluate(() => { window.b = []; let v = 0; (function f(t) { if (v) b.push(t - v); v = t; requestAnimationFrame(f); })(performance.now()); });
for (const [n, sek] of [[1, 14], [2, 22], [3, 14]]) { await s.waitForTimeout(sek * 1000); const r = await s.evaluate(() => { const a = b.splice(0).sort((x, y) => x - y); return { bilder: a.length, mitte: a[a.length >> 1], p95: a[Math.floor(a.length * .95)], max: a[a.length - 1] }; }); console.log('Abschnitt', n, JSON.stringify(r)); await s.screenshot({ path: S + 'leist' + n + '.png' }); await s.evaluate(() => { b.length = 0; }); }
const m = await cdp.send('Performance.enable').then(() => cdp.send('Performance.getMetrics')); console.log('Heap MB', (m.metrics.find((x) => x.name === 'JSHeapUsedSize').value / 1e6).toFixed(1));
`);
fs.writeFileSync(new URL('./leist-lauf.mjs', import.meta.url), '/* eslint-disable */\n' + q);
