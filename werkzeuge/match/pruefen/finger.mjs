import fs from 'fs';
let q = fs.readFileSync(new URL('./schau.mjs', import.meta.url), 'utf8');
q = q.replace(/if \(art !== 'kirche'\) \{[\s\S]*?\n\}\n/, `
await s.evaluate(() => { window.log = []; for (const t of ['pointerdown', 'pointerup', 'pointercancel']) addEventListener(t, (e) => log.push(t + e.pointerId + '@' + Math.round(e.clientX)), true); });
await s.locator('[data-los]').tap(); await s.evaluate(() => document.querySelector('[data-hilfelos]')?.click()); await s.waitForTimeout(8700); await s.evaluate(() => { log.length = 0; });
const cdp = await ctx.newCDPSession(s); const t = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
const L = { x: 120, y: 290, id: 1 }, L2 = { x: 160, y: 290, id: 1 }, R = { x: 734, y: 290, id: 2 };
await t('touchStart', [L]); await t('touchMove', [L2]); await s.waitForTimeout(300);
for (let i = 0; i < 3; i++) { await t('touchStart', [L2, R]); await s.waitForTimeout(80); await t('touchEnd', [R]); await s.waitForTimeout(120); await s.screenshot({ path: S + 'finger' + i + '.png' }); await s.waitForTimeout(400); }
await t('touchEnd', []); console.log(await s.evaluate(() => log.join(' ')));
`);
fs.writeFileSync(new URL('./finger-lauf.mjs', import.meta.url), '/* eslint-disable */\n' + q);
