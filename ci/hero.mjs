import { mkdirSync, readFileSync } from 'node:fs'; import { chromium } from 'playwright-core';
const w = +process.argv[2], OUT = process.argv[3]; mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ channel: 'chrome' }); let bad = 0;
const S = { kilpisjarvi: ['hero-talvi', 'hero-talvi2'], yllas: ['hero-kesa', 'hero-talvi'] };
const HIDE = '[class*="lv-cb"],.lvl-kyltti,.lvn:not(.lvn-kiintea),.lv-nl-root,[class*="nudge"],[data-lv-overlay]{display:none!important}';
await Promise.all(Object.entries(S).flatMap(([s, [from, to]]) => ['ennen', 'nyt'].map(async (when) => {
  const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : w >= 2560 ? 1270 : w >= 1920 ? 1000 : 800 }, deviceScaleFactor: w < 700 ? 2 : 1, isMobile: w < 700, hasTouch: w < 700, locale: 'fi-FI' });
  const p = await c.newPage(); const seen = [], swapped = []; p.on('request', (r) => { if (r.resourceType() === 'image' && r.url().includes('/' + s + '/hero')) seen.push(r.url().split('/').pop()); });
  if (when === 'nyt') await p.route(new RegExp(`/${s}/${from}-(d-2400|d|m)[^/]*$`), (r) => { const k = r.request().url().match(new RegExp(`${from}-(d-2400|d|m)`))[1]; swapped.push(k); return r.fulfill({ contentType: 'image/jpeg', body: readFileSync(`img/${s}-${to}-${k}.jpg`) }); });
  try { await p.goto(`https://laplandvibes.com/fi/destination/${s}/`, { waitUntil: 'load', timeout: 45000 }); await p.waitForSelector('h1'); await p.addStyleTag({ content: HIDE }); await p.waitForTimeout(2500);
    const o = await p.evaluate(() => { const i = [...document.querySelectorAll('img')].find((x) => /hero/.test(x.currentSrc)); const r = i?.getBoundingClientRect(); return { src: i?.currentSrc.split('/').pop(), ok: i?.naturalWidth, r: r && [r.x, r.y, r.width, r.height].map(Math.round), pos: i && getComputedStyle(i).objectPosition, sw: document.documentElement.scrollWidth }; });
    if (when === 'nyt' && !swapped.length) { bad++; console.log('VIKA not swapped', s, w, seen.join(',')); }
    await p.screenshot({ path: `${OUT}/${s}-${w}-${when}.jpg`, type: 'jpeg', quality: 85, scale: 'css' }); console.log('TULOS', s, w, when, swapped.join(','), JSON.stringify(o)); }
  catch (e) { bad++; console.log('VIKA', s, w, when, String(e).slice(0, 200)); } await c.close(); })));
await b.close(); process.exit(bad ? 1 : 0);
