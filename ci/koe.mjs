// Mikä leventää sivua 320 px:llä: node koe.mjs <-> <-> <leveys> <ulos>
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [, , W, OUT] = process.argv.slice(2); const w = +W; mkdirSync(OUT, { recursive: true });
const S = ['laplandstore.fi','laplandweddings.fi'];
const b = await chromium.launch({ channel: 'chrome' }); const jobs = S.flatMap((s) => ['fi', 'br', 'fr', 'de', 'it'].map((k) => [s, k])); let n = 0, bad = 0;
async function one([s, k]) {
  const c = await b.newContext({ viewport: { width: w, height: 640 }, isMobile: true, hasTouch: true, locale: 'fi-FI' }); const p = await c.newPage();
  try {
    const r = await p.goto(`https://${s}/${k}/`, { waitUntil: 'load', timeout: 40000 }); await p.waitForSelector('h1', { timeout: 15000 }); await p.waitForTimeout(1200);
    const m = await p.evaluate(() => { const L = document.documentElement.clientWidth; const e = [...document.querySelectorAll('body *')].filter((x) => { const q = x.getBoundingClientRect(); if (q.width < 3 || q.right <= L + 1) return false; for (let a = x.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return false; } return getComputedStyle(x).position !== 'fixed'; });
      const alin = e.filter((x) => !e.some((y) => y !== x && x.contains(y))).slice(0, 3); return { yli: document.documentElement.scrollWidth - L, syy: alin.map((x) => `${x.tagName}.${String(x.className?.baseVal ?? x.className).slice(0, 70)} < ${String(x.parentElement.className).slice(0, 50)} +${Math.round(x.getBoundingClientRect().right - L)} "${x.textContent.trim().slice(0, 40)}"`) }; });
    n++; if (m.yli > 0) bad++; console.log(m.yli > 0 ? 'VIKA' : 'OK  ', w, s, k, r.status(), JSON.stringify(m));
  } catch (e) { n++; bad++; console.log('VIKA', w, s, k, String(e).slice(0, 120)); }
  await c.close();
}
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await one(jobs.shift()); })); await b.close(); console.log(`${w}: ${n - bad}/${n} läpi`);
