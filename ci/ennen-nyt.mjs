// Pictures before (live) and now (preview) side by side in time, with overflow and error checks.
// node ennen-nyt.mjs <plan.json> <width> <out>   plan: [{ name, before, now, focus?, locale?, nowClock? }]   focus = CSS selector of the changed part (second, close picture)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [PLAN, W, OUT] = process.argv.slice(2); const width = +W; mkdirSync(OUT, { recursive: true });
const plan = JSON.parse(readFileSync(PLAN, 'utf8')); const browser = await chromium.launch({ channel: 'chrome' }); const rows = []; let bad = 0;
const HIDE = '[class*="lv-cb"],.lvl-kyltti,.lvn:not(.lvn-kiintea),.lv-nl-root,[class*="nudge"],[data-lv-overlay]{display:none!important}.reveal{opacity:1!important;transform:none!important}';
// Oikeat Google-kuvat Heron katseltaviin kuviin: jokainen kuva haetaan kerran ajossa samalla tunnisteella kuin portti gate:kennelikuvat (päiväkatto 500).
const kennel = new Map(); const haeKuva = (u) => { const k = new URL(u).searchParams.get('kennel'); if (!kennel.has(k)) kennel.set(k, fetch('https://laplandhuskysafaris.com/api/kennel-photo?kennel=' + k + '&w=800', { headers: { 'user-agent': 'Mozilla/5.0 (compatible; LV-portti/kennelikuvat)' } }).then(async (r) => ({ status: r.status, contentType: r.headers.get('content-type') || '', body: Buffer.from(await r.arrayBuffer()) }))); return kennel.get(k); };
async function one(item, when) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : width >= 2560 ? 1270 : width >= 1920 ? 1000 : 800 }, deviceScaleFactor: width < 700 ? 2 : 1, isMobile: width < 700, hasTouch: width < 700, ...(item.locale ? { locale: item.locale } : {}) });
  const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 120)));
  if (item.kuvat) await page.route('**/api/kennel-photo*', async (r) => { try { await r.fulfill(await haeKuva(r.request().url())); } catch { await r.continue(); } });
  const id = `${item.name}-${width}-${when}`;
  if (when === 'nyt' && item.nowClock) await page.clock.setFixedTime(new Date(item.nowClock));   // how the same page looks on a later day
  try {
    await page.goto(item[when === 'ennen' ? 'before' : 'now'], { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('h1, main p', { timeout: 20000 }); await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: HIDE });
    const h = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 900) { await page.evaluate((q) => scrollTo(0, q), y); await page.waitForTimeout(40); }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(250);
    const m = await page.evaluate(() => { const w = document.documentElement.clientWidth; const over = []; for (const e of document.querySelectorAll('main *')) { const r = e.getBoundingClientRect(); if (r.width > 1 && r.right > w + 1 && !e.closest('[class*="overflow-x"],[class*="snap"],[data-rulla]') && getComputedStyle(e).position !== 'fixed' && e.childElementCount === 0 && e.textContent.trim()) over.push(e.textContent.trim().slice(0, 40)); } return { sw: document.documentElement.scrollWidth, w, h: document.documentElement.scrollHeight, over: over.slice(0, 4) }; });
    m.laatu = await page.evaluate(() => {
      const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const tausta = (e) => { for (let k = e; k; k = k.parentElement) { const c = getComputedStyle(k); if (c.backgroundImage !== 'none') return 'kuva'; const v = rgb(c.backgroundColor); if (v.length && (v[3] ?? 1) > .99) return v.slice(0, 3); } return [255, 255, 255]; };
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
      const rivit = (e) => { const g = document.createRange(); g.selectNodeContents(e); return new Set([...g.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 6))).size; };
      const viimeinen = (e) => { const n = e.firstChild; if (!n || n.nodeType !== 3) return ''; const g = document.createRange(); const t = n.data; let top = null, i = t.length; for (; i > 0; i--) { g.setStart(n, i - 1); g.setEnd(n, i); const q = g.getBoundingClientRect(); if (!q.width) continue; if (top === null) top = q.top; else if (Math.abs(q.top - top) > 6) break; } return t.slice(i).trim(); };
      const arv = [...document.querySelectorAll('.hs-arvosana')].filter(vis).map((e) => { const b = e.querySelector('b'), q = e.querySelector('.hs-arvosana-maara'), c = getComputedStyle(b); return { arvo: b.textContent, px: parseFloat(c.fontSize), paino: +c.fontWeight, tahti: !!e.querySelector('svg'), maara: q.textContent, mpx: parseFloat(getComputedStyle(q).fontSize), rivit: rivit(q), loppu: rivit(q) > 1 ? viimeinen(q) : '' }; });
      const kontrasti = {}; for (const sel of ['.hs-tekija', '.hs-kennel-paikka', '.hs-kennel-tieto', '.hs-arvosana-maara', '.hs-arvosana b', '.rk-kuka > span', '.hs-lisaretket small', '.hs-faktat small', '.hs-faktat span', '.rk-tiedot small', '.hs-ei', '.hs-huom', '.hs-pieni', '.hs-tahti'])
        for (const e of [...document.querySelectorAll(sel)].filter(vis)) { const bg = tausta(e), c = getComputedStyle(e); if (bg === 'kuva') { kontrasti[sel] ??= ['liukuväri', parseFloat(c.fontSize)]; continue; } const L = [lum(rgb(c.color)), lum(bg)].sort((x, y) => y - x), k = Math.round((L[0] + .05) / (L[1] + .05) * 100) / 100; if (!Array.isArray(kontrasti[sel]) || typeof kontrasti[sel][0] !== 'number' || k < kontrasti[sel][0]) kontrasti[sel] = [k, parseFloat(c.fontSize)]; }
      return { n: arv.length, huonot: arv.filter((x) => !x.tahti || x.px < 18 || x.paino < 700), taitot: [...new Set(arv.filter((x) => x.rivit > 1).map((x) => `${x.maara} [${x.rivit}: ${x.loppu}]`))], esim: arv.slice(0, 2), kontrasti };
    });
    await page.screenshot({ path: `${OUT}/${id}.jpg`, fullPage: true, type: 'jpeg', quality: 80, scale: 'css' });
    // The close picture can come out blank when a section far down is not painted yet: draw the whole page once more and retry. Never scroll here, it moves the sections and the menu bar
    if (item.focus) { const f = page.locator(item.focus).first(); if (await f.count()) for (let k = 0; k < 4; k++) {
      const b = await f.boundingBox(); if (!b) break;
      const kuva = await page.screenshot({ path: `${OUT}/${id}-kohta.png`, fullPage: true, clip: { x: 0, y: Math.max(0, b.y - 60), width, height: Math.min(b.height + 120, 2600) } });
      if (kuva.length > width * (width < 700 ? 20 : 6)) break; console.log('blank picture, again', id, k, kuva.length); if (k === 3) { bad++; console.log('VIKA', id, 'blank picture'); }
      await page.waitForTimeout(500); await page.screenshot({ fullPage: true, type: 'jpeg', quality: 30 }); } }
    const ok = when === 'ennen' || (m.sw <= m.w && !errors.length); if (!ok) bad++; rows.push({ id, ok, ...m, errors }); console.log(ok ? 'OK  ' : 'VIKA', id, JSON.stringify({ ...m, laatu: undefined, errors }));
  } catch (e) { bad++; console.log('VIKA', id, String(e).slice(0, 200)); } await ctx.close();
}
const jobs = plan.flatMap((i) => [[i, 'ennen'], [i, 'nyt']]).filter(([i, w]) => i[w === 'ennen' ? 'before' : 'now']);
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await one(...jobs.shift()); }));
await browser.close(); writeFileSync(`${OUT}/mitat-${width}.json`, JSON.stringify(rows, null, 1)); console.log(`${width}: ${rows.length - bad}/${rows.length} läpi`); process.exit(bad ? 1 : 0);
