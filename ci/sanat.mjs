// Katkeavat sanat ja vaakavuodot kaikilta sivuilta: node sanat.mjs <esikatselu> <ei käytössä> <ulos>. Latinalaiset kielet, 390 ja 360 px, kello arkipäivässä.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [E, , U] = process.argv.slice(2); mkdirSync(U, { recursive: true });
const kartta = await (await fetch(E + '/sitemap.xml')).text();
let polut = [...new Set([...kartta.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))];
const cjk = /^\/(ja|kr|cn)\//; const latina = polut.filter((p) => !cjk.test(p)); console.log('sivuja', polut.length, 'latinalaisia', latina.length);
const b = await chromium.launch({ channel: 'chrome' }); const viat = new Map(); let n = 0;
const jono = [390, 360].flatMap((w) => (w === 390 ? latina : latina.filter((_, i) => i % 3 === 0)).map((p) => [w, p]));
async function tyo() {
  while (jono.length) {
    const [w, polku] = jono.shift(); const c = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }); const p = await c.newPage();
    try {
      await p.clock.setFixedTime(new Date('2026-12-22T13:00:00Z')); await p.goto(E + polku, { waitUntil: 'load', timeout: 60000 }); await p.waitForSelector('h1', { timeout: 20000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
      const r = await p.evaluate(() => {
        const v = []; const k = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const s = document.createRange(); let t;
        while ((t = k.nextNode())) {
          const e = t.parentElement; if (!e || !e.getClientRects().length || /SCRIPT|STYLE|NOSCRIPT|OPTION/.test(e.tagName) || e.closest('header, footer, [class*="lv-cb"], .lvl-kyltti, [aria-hidden="true"]')) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden') continue;
          for (const m of t.data.matchAll(/[\p{L}\p{N}'’]{7,}/gu)) {
            s.setStart(t, m.index); s.setEnd(t, m.index + m[0].length); const y = [...new Set([...s.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top)))];
            if (y.length > 1 && cs.hyphens !== 'auto') v.push(`${m[0]} <${e.tagName.toLowerCase()} ${String(e.className).slice(0, 30)}>`);
          }
        }
        return { v: [...new Set(v)], yli: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      });
      n++; for (const x of r.v) { const a = viat.get(x) ?? []; a.push(`${w}${polku}`); viat.set(x, a); } if (r.yli) viat.set('VUOTO ' + w + polku, [polku]);
    } catch (e) { viat.set('VIRHE ' + w + polku + ' ' + String(e).slice(0, 90), [polku]); }
    await c.close();
  }
}
await Promise.all(Array.from({ length: 6 }, tyo)); await b.close();
for (const [x, a] of viat) console.log('VIKA', x, '|', a.length, '|', a.slice(0, 3).join(' '));
writeFileSync(`${U}/sanat.json`, JSON.stringify([...viat], null, 1)); console.log(`koe: ${n} näkymää, ${viat.size} vikaa`); process.exit(viat.size ? 1 : 0);
