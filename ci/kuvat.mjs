import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';
const W = +process.argv[2], L = JSON.parse(readFileSync('plan.json', 'utf8')); mkdirSync('../ulos', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }); let vikoja = 0;
const yksi = async (x) => {
  const c = await b.newContext({ viewport: { width: W, height: W < 700 ? 844 : W > 2000 ? 1270 : 800 }, deviceScaleFactor: W < 700 ? 2 : 1, isMobile: W < 700, hasTouch: W < 700, serviceWorkers: 'block' });
  await c.addInitScript(() => { const g = Storage.prototype.getItem; Storage.prototype.getItem = function (a) { if (/cookie_consent|evaste/.test(a)) return 'declined'; if (/newsletter_popup/.test(a)) return JSON.stringify({ dismissed: Date.now() }); if (/newsletter_shown|lv_app_promo_seen|lv_eco_hint_seen|lv_locale_choice/.test(a)) return '1'; return g.call(this, a); }; });
  await c.route('**/*', (r) => (/googletagmanager|google-analytics|clarity\.ms|umami|facebook|go\.laplandvibes\.com\/_ev/.test(r.request().url()) || !['GET', 'HEAD'].includes(r.request().method()) ? r.abort() : r.continue()));
  const p = await c.newPage(); await p.goto(x.now, { waitUntil: 'load', timeout: 40000 }); await p.waitForTimeout(900);
  await p.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); } scrollTo(0, 0); });
  const puuttuu = await p.evaluate(async () => { const nakyy = () => [...document.images].filter((i) => i.getBoundingClientRect().width > 8); for (let k = 0; k < 40 && nakyy().some((i) => !i.complete || !i.naturalWidth); k++) await new Promise((r) => setTimeout(r, 300)); return nakyy().filter((i) => !i.naturalWidth).map((i) => i.currentSrc || i.src); });
  const yli = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); await p.evaluate(() => Promise.all([...document.images].map((i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 4000))])))); await p.waitForTimeout(600);
  await p.screenshot({ path: `../ulos/${x.name}-${W}-${x.paate ?? 'nyt'}.jpg`, fullPage: true, type: 'jpeg', quality: 82 });
  if (puuttuu.length || yli > 1) { vikoja++; console.log('VIKA', x.name, W, 'kuvia puuttuu', puuttuu.join(' '), 'yli', yli); } await c.close();
};
for (let i = 0; i < L.length; i += 4) await Promise.all(L.slice(i, i + 4).map((x) => yksi(x).catch((e) => { vikoja++; console.log('VIKA', x.name, W, String(e).split('\n')[0]); })));
await b.close(); console.log('LOPPU', W, L.length, 'sivua,', vikoja, 'vikaa');
