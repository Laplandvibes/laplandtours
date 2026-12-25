// Pictures before (live) and now (preview) of one changed part, with overflow and error checks. Does not send anything: every request except GET is stopped.
// node ennen-nyt.mjs <plan.json> <width> <out>   plan: [{ name, before?, now?, open?, focus, locale?, inject?: { focus, html, date? }, html?, mocks?: { path: json }, click? }]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [PLAN, W, OUT] = process.argv.slice(2); const width = +W; mkdirSync(OUT, { recursive: true });
const plan = JSON.parse(readFileSync(PLAN, 'utf8')).filter((i) => !i.widths || i.widths.includes(width)); const browser = await chromium.launch({ channel: 'chrome' }); let bad = 0, n = 0;
const HIDE = '[class*="lv-cb"],.lvl-kyltti,.lvn:not(.lvn-kiintea),.lv-nl-root,[class*="nudge"],[data-lv-overlay]{display:none!important}.reveal{opacity:1!important;transform:none!important}';
async function one(item, when) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : width >= 2560 ? 1270 : width >= 1920 ? 1000 : 800 }, deviceScaleFactor: width < 700 ? 2 : 1, isMobile: width < 700, hasTouch: width < 700, locale: item.locale || 'fi-FI' });
  await ctx.addInitScript(() => { try { localStorage.setItem('lv_locale_choice', 'x'); localStorage.setItem('lv_qa', '1'); } catch {} });
  if (item.cookie) await ctx.addInitScript((c) => { document.cookie = c + '; path=/'; }, item.cookie);
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 120))); const id = `${item.name}-${width}-${when}`; n++;
  await page.route('**/*', (r) => { const q = r.request(), p = new URL(q.url()).pathname; const m = item.mocks && Object.keys(item.mocks).find((k) => p === k); if (m) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(item.mocks[m]) }); return q.method() === 'GET' && !/umami|googletagmanager|clarity/.test(q.url()) ? r.continue() : r.abort(); });
  try {
    if (item.html) await page.setContent(item.html, { waitUntil: 'load' }); else { await page.goto(item[when === 'ennen' ? 'before' : 'now'], { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('h1', { timeout: 20000 }); }
    await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: HIDE }).catch(() => {});
    if (when === 'nyt' && item.sisus) await page.locator(item.sisus.sel).first().evaluate((e, x) => { const l = document.querySelector('a[href^="mailto:sales"]')?.outerHTML ?? 'sales@laplandvibes.com'; e.innerHTML = x.replaceAll('@@SALES@@', l); }, item.sisus.html);
    if (when === 'nyt' && item.inject) await page.evaluate((x) => { const o = [...document.querySelectorAll('section')].find((s) => s.querySelector('h2')?.textContent.trim().startsWith(x.nro)); o.lastElementChild.innerHTML = x.html; const p = document.querySelector('main h1 + p'); if (p && x.date) p.textContent = x.date; }, item.inject);
    for (const c of item.click || []) { await page.locator(c).first().click({ timeout: 8000 }); await page.waitForTimeout(500); }
    if (item.open) await page.locator(item.open[when] || item.open).first().evaluate((e) => { e.open = true; });
    await page.waitForTimeout(400); const f = page.locator(item.focus[when] || item.focus).first(); await f.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(700);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: document.documentElement.clientWidth })); const b = await f.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: 0, y: r.top + scrollY, h: r.height }; });
    await page.evaluate(() => { for (const x of document.querySelectorAll('body *')) if (/fixed|sticky/.test(getComputedStyle(x).position)) x.style.setProperty('visibility', 'hidden', 'important'); });
    await page.screenshot({ path: `${OUT}/${id}.jpg`, type: 'jpeg', quality: 86, fullPage: true, scale: 'css', clip: { x: 0, y: Math.max(0, b.y - 24), width, height: Math.min(b.h + 48, 2400) } });
    const ok = m.sw <= m.w && !errors.length; if (!ok && when === 'nyt') bad++; console.log(ok ? 'OK  ' : 'VIKA', id, JSON.stringify({ ...m, korkeus: Math.round(b.h), errors }));
  } catch (e) { bad++; console.log('VIKA', id, String(e).slice(0, 260)); } await ctx.close();
}
const jobs = plan.flatMap((i) => [[i, 'ennen'], [i, 'nyt']]).filter(([i, w]) => (i.html ? w === 'nyt' : i[w === 'ennen' ? 'before' : 'now']));
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await one(...jobs.shift()); }));
await browser.close(); console.log(`${width}: ${n - bad}/${n} läpi`); process.exit(bad ? 1 : 0);
