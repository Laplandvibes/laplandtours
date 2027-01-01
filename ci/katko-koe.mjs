// Sanat, jotka katkeavat keskeltä (rivitysmittari ei näe näitä), ja kuvat, jotka eivät lataudu. Käyttö: node katko-koe.mjs <kielet pilkuin>
import { chromium } from 'playwright-core';
const U = 'https://uusi-ilme.laplandkids.pages.dev';
const S = ['', 'santa-claus/', 'activities/', 'destinations/', ...['rovaniemi', 'levi', 'ruka', 'kemi', 'oulu', 'tornio', 'haaparanta'].map((x) => `destinations/${x}/`), 'age-guide/', 'winter-activities/', 'summer-activities/', 'itineraries/', 'practical-info/', 'about/', 'ei-sivua/'];
const jono = process.argv[2].split(',').flatMap((k) => S.map((s) => `${U}/${k === 'en' ? '' : k + '/'}${s}`)); const n0 = jono.length;
const b = await chromium.launch({ channel: 'chrome' }); let viat = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  const c = await b.newContext({ viewport: { width: 360, height: 900 } }); const p = await c.newPage();
  while (jono.length) {
    const u = jono.shift(); const polku = u.slice(U.length);
    try {
      await p.setViewportSize({ width: 360, height: 900 }); await p.goto(u, { waitUntil: 'load' }); await p.waitForSelector('main h1'); await p.waitForTimeout(500);
      for (const w of [360, 390, 768, 1024, 1280]) {
        await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(200);
        const v = await p.evaluate(() => { const o = []; const t = document.createTreeWalker(document.querySelector('main'), 4); let n; while ((n = t.nextNode())) for (const m of n.data.matchAll(/[\p{L}\u2060]{6,}/gu)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const c = [...r.getClientRects()].filter((x) => x.width > 1); if (c.length > 1 && Math.abs(c[0].top - c.at(-1).top) > 6) o.push(`${m[0]} [${(n.parentElement.closest('[class]')?.className + '').slice(0, 50)}] ${getComputedStyle(n.parentElement).hyphens}`); } return o; });
        for (const x of v) { viat++; console.log('VIKA', w, polku, x); }
      }
      await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } }); await p.waitForTimeout(1500);
      const k = await p.evaluate(() => [...document.images].filter((i) => i.offsetWidth > 20 && !i.naturalWidth).map((i) => i.currentSrc || i.src));
      for (const x of k) { viat++; console.log('VIKA', 'kuva', polku, x); }
    } catch (e) { viat++; console.log('VIKA', polku, String(e).split('\n')[0]); }
  }
}));
await b.close(); console.log('koe', process.argv[2], n0, 'sivua,', viat, 'vikaa');
