// Paikkakuntakorttien lukurivi: node koe.mjs <esikatselu> <-> <leveys> <ulos>
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [S, , W, OUT] = process.argv.slice(2); const w = +W; mkdirSync(OUT, { recursive: true });
const KIELET = process.env.KIELET ? process.env.KIELET.split(',') : ['', 'fi', 'de', 'ja', 'es', 'br', 'cn', 'kr', 'fr', 'it', 'nl', 'sv'];
const b = await chromium.launch({ channel: 'chrome' }); let bad = 0, n = 0;
const jobs = KIELET.flatMap((k) => [`${k && '/' + k}/`, `${k && '/' + k}/cities/`].map((p) => ({ k: k || 'en', p })));
async function one({ k, p }) {
  const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700, deviceScaleFactor: w < 700 ? 2 : 1, locale: k === 'en' ? 'en-US' : 'fi-FI' });
  const page = await c.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
  await page.clock.setFixedTime(new Date('2026-12-29T13:00:00Z'));
  const nimi = `${k}-${p.includes('cities') ? 'cities' : 'etusivu'}-${w}`;
  try {
    const r = await page.goto(S + p, { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('.ld-paikkarivi strong', { timeout: 20000 });
    await page.addStyleTag({ content: '[class*="lv-cb"],.lvl-kyltti,.lvn:not(.lvn-kiintea),.lv-nl-root,.yp,[class*="nudge"]{display:none!important}' });
    const osio = page.locator('.ld-laatat, .ld-paikkakortit').first(); await osio.scrollIntoViewIfNeeded(); await page.evaluate(async () => { for (const i of document.querySelectorAll('.ev-kortti img')) { i.loading = 'eager'; await i.decode().catch(() => {}); } }); await page.waitForTimeout(900);
    const mittaa = () => page.evaluate(() => {
      const rivit = [...document.querySelectorAll('.ld-paikkarivi')].filter((e) => e.getBoundingClientRect().height > 0);
      const w350 = innerWidth >= 350; const viat = []; let vara = 999; const h = new Set();
      for (const e of rivit) {
        const q = document.createRange(); q.selectNodeContents(e); const t = q.getBoundingClientRect(); const st = getComputedStyle(e); const box = e.getBoundingClientRect();
        const kortti = e.closest('.ev-kortti'); const sis = kortti.getBoundingClientRect(); const lh = parseFloat(st.lineHeight);
        vara = Math.min(vara, Math.round((box.right - t.right) * 10) / 10); h.add(Math.round(box.height));
        if (w350 && t.height > lh * 1.5) viat.push('katkeaa: ' + e.textContent); if (t.right > box.right + .5) viat.push('yli: ' + e.textContent); if (parseFloat(st.fontSize) < 14) viat.push('pieni ' + st.fontSize);
        if (sis.width === 0) viat.push('piilossa');
      }
      const rivikorkeus = {}; for (const e of rivit) { const x = e.closest('.ev-kortti').getBoundingClientRect(); (rivikorkeus[Math.round(x.top)] ??= new Set()).add(Math.round(x.height)); }
      const s1 = rivit[0], g = s1.querySelector('strong') ?? document.querySelector('.ld-paikkarivi strong');
      return { n: rivit.length, vara, viat, h: [...h], kortit: [...new Set(Object.values(rivikorkeus).flatMap((x) => [...x]))], koko: getComputedStyle(s1).fontSize, vari: getComputedStyle(g).color, merkit: document.querySelectorAll('.ld-laatat .ld-merkki, .ld-paikkakortit .ld-merkki').length, ilman: rivit.filter((e) => !e.querySelector('strong')).length, esim: rivit.slice(0, 2).map((e) => e.textContent), yli: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    const m = await mittaa();
    if (['fi', 'de', 'ja'].includes(k) || w === 390) await osio.screenshot({ path: `${OUT}/${nimi}.jpg`, type: 'jpeg', quality: 88 });
    // Pahin tapaus: kaikki ravintolat auki yhtä aikaa.
    await page.evaluate(() => { for (const e of document.querySelectorAll('.ld-paikkarivi')) { const s = e.querySelector('strong'); const q = e.textContent.match(/\d+/)?.[0]; if (s && q) s.textContent = s.textContent.replace(/\d+/, q); } });
    const p2 = await mittaa();
    const ok = r.status() === 200 && m.n >= 8 && !m.viat.length && !p2.viat.length && m.h.length === 1 && !m.merkit && m.yli <= 0 && !errs.length; n++; if (!ok) bad++;
    console.log(ok ? 'OK  ' : 'VIKA', nimi, JSON.stringify({ ...m, pahin: { vara: p2.vara, viat: p2.viat }, errs }));
  } catch (e) { n++; bad++; console.log('VIKA', nimi, String(e).slice(0, 200)); }
  await c.close();
}
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await one(jobs.shift()); }));
await b.close(); console.log(`${w}: ${n - bad}/${n} läpi`); process.exit(bad ? 1 : 0);
