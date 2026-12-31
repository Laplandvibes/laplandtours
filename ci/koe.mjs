// Live check in a real browser, scrolling like a visitor: node elava.mjs <site> <paths,comma> <width> <out>
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [S, PATHS, W, OUT] = process.argv.slice(2); const w = +W; mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' }); let bad = 0, n = 0; const jobs = PATHS.split(','); const kaikki = {};
async function one(q0) {
  const [p, tila] = q0.split('@'); // @arki = tavallinen arkipäivä, muuten oikea kello
  const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : w > 2000 ? 1270 : 800 }, deviceScaleFactor: 1, isMobile: w < 700, hasTouch: w < 700, locale: 'fi-FI' });
  const page = await ctx.newPage(); if (tila) await page.clock.setFixedTime(new Date({ arki: '2026-12-29T13:00:00Z', tammi1: '2027-01-01T13:00:00Z', tammi2: '2027-01-02T13:00:00Z' }[tila])); const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0, 120))); const huonot = [];
  page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(S)) huonot.push(r.status() + ' ' + r.url().slice(S.length, S.length + 90)); });
  try {
    const r = await page.goto(S + p, { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('h1', { timeout: 20000 });
    await page.addStyleTag({ content: '[class*="lv-cb"],.lvl-kyltti,.lvn:not(.lvn-kiintea),.lv-nl-root,[class*="nudge"]{display:none!important}' });
    const h = await page.evaluate(() => document.documentElement.scrollHeight); const step = w > 2000 ? 700 : 450;
    for (let y = 0; y < h; y += step) { await page.evaluate((q) => scrollTo(0, q), y); await page.waitForTimeout(110); }
    await page.waitForTimeout(900);
    const m = await page.evaluate(() => {
      const nak = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
      const im = [...document.images].filter(nak); const tyhja = im.filter((i) => !i.complete || !i.naturalWidth).map((i) => (i.currentSrc || i.src).split('/').pop().slice(0, 60));
      const a = [...document.querySelectorAll('main a[href]')]; const ulos = a.filter((x) => /^https?:/.test(x.href) && x.host !== location.host);
      const kump = ulos.filter((x) => /go\.laplandvibes\.com|getyourguide|trip\.com|sembo|discovercars/.test(x.href)); const ilman = kump.filter((x) => !/[?&](sid|cmp|partner_id|utm_campaign|SID)=/i.test(x.href)).map((x) => x.href.slice(0, 120));
      const T = document.querySelector('main')?.innerText ?? document.body.innerText; return { juhla: (T.match(/Juhlapyhä, tarkista aukiolo/g) || []).length, auki: (T.match(/Auki nyt/g) || []).length, h1: document.querySelector('h1').innerText.slice(0, 60), kuvia: im.length, tyhja, yli: document.documentElement.scrollWidth - document.documentElement.clientWidth, ulos: ulos.length, kump: kump.length, ilman, linkit: ulos.map((x) => x.href) };
    });
    kaikki[q0] = m.linkit; delete m.linkit; const ok = r.status() === 200 && !m.tyhja.length && m.yli <= 0 && !errs.length && !huonot.length && !m.ilman.length; n++; if (!ok) bad++;
    console.log(ok ? 'OK  ' : 'VIKA', w, q0, JSON.stringify({ ...m, errs, huonot }));
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200); await page.screenshot({ path: `${OUT}/${p.replace(/\W+/g, '_') || 'en'}${tila ?? ''}-${w}.jpg`, fullPage: true, type: 'jpeg', quality: 78 });
  } catch (e) { n++; bad++; console.log('VIKA', w, p, String(e).slice(0, 200)); }
  await ctx.close();
}
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await one(jobs.shift()); }));
writeFileSync(`${OUT}/linkit-${w}.json`, JSON.stringify(kaikki, null, 1)); await b.close(); console.log(`${w}: ${n - bad}/${n} läpi`); process.exit(bad ? 1 : 0);
