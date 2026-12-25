import { mkdirSync, writeFileSync } from 'node:fs'; import { chromium } from 'playwright-core'; import sharp from 'sharp';
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const L = { en: 'en-GB', fi: 'fi-FI', de: 'de-DE', ja: 'ja-JP', es: 'es-MX', 'zh-CN': 'zh-CN', ko: 'ko-KR', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', sv: 'sv-SE', 'pt-BR': 'pt-BR' };
const b = await chromium.launch({ channel: 'chrome' }); let bad = 0; const jobs = Object.entries(L);
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const [l, loc] = jobs.shift();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: loc, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0 Mobile Safari/537.36' });
  await c.addInitScript(([k, d]) => { try { Object.defineProperty(Notification, 'permission', { get: () => 'default' }); } catch {} try { localStorage.setItem('laplandvibes_app_lang', k); localStorage.setItem('laplandvibes_app_cookie_consent', 'declined'); localStorage.setItem('lv_whatyoucando_seen', '1'); localStorage.setItem('lv_install_prompt_dismissed', String(Date.now())); localStorage.setItem('lv_here', d); } catch {} }, [l, 'Levi']);
  const p = await c.newPage(); try { await p.goto('https://app.laplandvibes.com/?tab=outdoors&mode=trails', { waitUntil: 'networkidle', timeout: 45000 }); await p.waitForTimeout(2000);
    const lang = await p.evaluate(() => document.documentElement.lang); if (!lang.toLowerCase().startsWith(l.toLowerCase().slice(0, 2))) throw new Error('lang ' + lang);
    writeFileSync(`${OUT}/outdoors-${l}.webp`, await sharp(await p.screenshot()).resize(480, 1039).webp({ quality: 80, effort: 6 }).toBuffer()); console.log('TULOS', l, await p.evaluate(() => (document.querySelector('h1')?.textContent || '').trim().slice(0, 40))); }
  catch (e) { bad++; console.log('VIKA', l, String(e).slice(0, 160)); } await c.close(); } }));
await b.close(); process.exit(bad ? 1 : 0);
