// Visitor test in a real browser: node koe.mjs <preview> <live> <width> <out>. Nothing is sent: form requests are answered here.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [P, LIVE, W, OUT] = process.argv.slice(2); const width = +W; mkdirSync(OUT, { recursive: true });
const rows = []; const ok = (n, v, x = '') => { rows.push({ n, ok: !!v, x: String(x).slice(0, 400) }); console.log(v ? 'OK  ' : 'VIKA', width, n, x ? `| ${String(x).slice(0, 260)}` : ''); };
const browser = await chromium.launch({ channel: 'chrome' });
const phone = width < 700;
async function uusi(vp = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 800, ...vp }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone, locale: 'fi-FI' });
  const page = await ctx.newPage(); const errs = []; const sent = [];
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
  await page.addInitScript(() => { try { localStorage.setItem('laplandbars_cookie_consent', JSON.stringify({ analytics: false, marketing: false })); localStorage.setItem('laplandbars_newsletter_popup', 'dismissed'); localStorage.setItem('lv_locale_choice', 'fi'); } catch { /* none */ } });
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
  await page.route('**/functions/v1/**', async (r) => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors }); sent.push({ u: r.request().url(), b: r.request().postData() }); return r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: '{"success":true}' }); });
  await page.route('https://go.laplandvibes.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'partner' }));
  return { ctx, page, errs, sent };
}
const piilota = (page) => page.addStyleTag({ content: '[class*="lv-cb"],.lvl-kyltti,.lvn,.lv-nl-root,[class*="nudge"]{display:none!important}' });
const auki = async (page, p) => { await page.goto(P + p, { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('h1', { timeout: 20000 }); await page.waitForTimeout(500); };

// 1. front page picker
{
  const { ctx, page, errs } = await uusi(); await auki(page, '/fi/'); await piilota(page);
  await page.waitForFunction(() => /°C/.test(document.querySelector('.lb-kylat')?.textContent || ''), null, { timeout: 15000 }).catch(() => {});
  ok('säätiedot näkyvät', /°C/.test(await page.locator('.lb-kylat').innerText()), (await page.locator('.lb-kylat').innerText()).replace(/\s+/g, ' '));
  const nav = await page.locator('header.yp').boundingBox(); const h1 = await page.locator('h1').boundingBox();
  ok('otsikko on yläpalkin alla', h1.y >= nav.y + nav.height, `h1 ${Math.round(h1.y)} palkki ${Math.round(nav.height)}`);
  const n = await page.locator('.lb-kylat button').count(); ok('yhdeksän paikkakuntaa', n === 9, n);
  for (let i = 0; i < n; i++) {
    const b = page.locator('.lb-kylat button').nth(i); const nimi = (await b.locator('span').first().innerText()).trim(); await b.click(); await page.waitForTimeout(700);
    const t = await page.evaluate(() => ({ nimi: document.querySelector('.lb-tulos-nimi')?.textContent, baarit: document.querySelector('.lb-tulos a.ev-nappi--teko')?.getAttribute('href'), bt: document.querySelector('.lb-tulos a.ev-nappi--teko')?.textContent, hotelli: document.querySelector('.lb-tulos a[rel*="sponsored"]')?.getAttribute('href'), ht: document.querySelector('.lb-tulos a[rel*="sponsored"]')?.textContent, painettu: document.querySelectorAll('.lb-kylat button[aria-pressed="true"]').length, kuva: (() => { const k = document.querySelector('.lb-etu-kuva.on img'); return k ? `${k.complete && k.naturalWidth > 0} ${(k.currentSrc || '').split('/').pop()}` : 'ei'; })(), leveys: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    ok(`valinta ${nimi}`, t.painettu === 1 && /\/fi\/city\//.test(t.baarit || '') && /sid=hero_city_/.test(t.hotelli || '') && t.kuva.startsWith('true') && t.leveys <= 0 && !/[()]/.test((t.bt || '') + (t.ht || '')), JSON.stringify(t));
    if (i === 1 || i === 4) await page.screenshot({ path: `${OUT}/valinta-${i}-${width}.jpg`, type: 'jpeg', quality: 80, scale: 'css' });
  }
  await page.locator('.lb-kylat button').nth(1).click(); await page.waitForTimeout(300);
  await page.locator('.lb-tulos a.ev-nappi--teko').click(); await page.waitForFunction(() => location.pathname.includes('/city/levi'), null, { timeout: 10000 }); await page.waitForTimeout(900);
  ok('pinkki nappi vie Levin sivulle', (await page.locator('h1').innerText()) === 'Levin baarit', await page.locator('h1').innerText()); ok('uusi sivu alkaa ylhäältä', (await page.evaluate(() => scrollY)) < 5);
  await page.goBack(); await page.waitForSelector('.lb-kylat', { timeout: 10000 }); await page.waitForTimeout(700);
  ok('takaisin: valinta säilyi', /Levillä/.test(await page.locator('.lb-tulos-nimi').innerText()), await page.locator('.lb-tulos-nimi').innerText());
  // back to the same scroll position
  await page.evaluate(() => document.querySelector('.lb-laatat').scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); const y0 = await page.evaluate(() => scrollY);
  await page.locator('.lb-laatat a').nth(5).click(); await page.waitForFunction(() => location.pathname.includes('/city/'), null, { timeout: 10000 }); await page.waitForTimeout(900);
  await page.goBack(); await page.waitForSelector('.lb-laatat', { timeout: 10000 }); await page.waitForTimeout(1500); const y1 = await page.evaluate(() => scrollY);
  ok('takaisin: sama kohta sivulla', Math.abs(y1 - y0) < 60, `${Math.round(y0)} -> ${Math.round(y1)}`);
  // show all (phone)
  if (phone) { const nk = page.locator('.lb-naytakaikki').first(); if (await nk.isVisible()) { await nk.click(); await page.waitForTimeout(300); ok('näytä kaikki avaa loput', (await page.locator('.lb-paikat--tiivis > article:visible').count()) === 8); } else ok('näytä kaikki -nappi näkyy', false); }
  const kys = page.locator('.lb-ukk details').first(); await kys.locator('summary').click(); await page.waitForTimeout(200); ok('kysymys aukeaa', await kys.evaluate((e) => e.open));
  // newsletter to the thank-you view, request answered here
  ok('ei koodivirheitä etusivulla', !errs.length, errs.join(' | ')); await ctx.close();
}
// 1b. low desktop screens: title and both buttons on the first screen
if (!phone) for (const [w, h] of [[1280, 720], [1366, 650], [1440, 900], [1920, 1000], [2560, 1270], [1024, 768]]) {
  const { ctx, page } = await uusi({ width: w, height: h }); await auki(page, '/fi/'); await piilota(page); await page.waitForTimeout(1200);
  const m = await page.evaluate(() => { const b = (s) => document.querySelector(s)?.getBoundingClientRect(); const n = b('header.yp'), h = b('h1'), a = b('.lb-tulos a.ev-nappi--teko'), c = b('.lb-tulos a.ev-nappi--toinen'); return { nav: n.bottom, h1: h.top, h1b: h.bottom, a: a.bottom, c: c.bottom, h: innerHeight, sw: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  ok(`ensimmäinen ruutu ${w}x${h}`, m.h1 >= m.nav && m.a <= m.h && m.c <= m.h && m.sw <= 0, JSON.stringify(m)); await page.screenshot({ path: `${OUT}/ruutu-${w}x${h}.jpg`, type: 'jpeg', quality: 82 }); await ctx.close();
}
// 2. newsletter
{
  const { ctx, page, sent } = await uusi(); await auki(page, '/fi/city/levi/'); await piilota(page); const k = page.locator('#newsletter'); await k.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  await k.locator('button[type="submit"]').click(); await page.waitForTimeout(300); ok('uutiskirje: tyhjä ei lähde', sent.length === 0);
  await k.locator('input[type="email"]').fill('e2e-smoke@laplandvibes.com'); await k.locator('input[type="checkbox"]').check(); await k.locator('button[type="submit"]').click(); await page.waitForTimeout(1200);
  const t = (await k.innerText()).replace(/\s+/g, ' '); ok('uutiskirje: kiitosnäkymä', sent.length === 1 && /Kiitos|kiitos|Tervetuloa/.test(t), `${sent.length} ${t.slice(0, 160)}`); ok('uutiskirje: lähde ja kieli', /"source":"laplandbars"/.test(sent[0]?.b || '') && /"language":"fi"/.test(sent[0]?.b || ''), sent[0]?.b?.slice(0, 200)); await page.screenshot({ path: `${OUT}/kiitos-${width}.jpg`, type: 'jpeg', quality: 80, scale: 'css' });
  await ctx.close();
}
// 3. directory
{
  const { ctx, page, errs } = await uusi(); await auki(page, '/fi/bars/'); await piilota(page);
  ok('luettelossa 86 baaria', (await page.locator('.lb-baarilista details').count()) === 86, await page.locator('.lb-baarilista details').count());
  await page.locator('.lb-ankkurit a', { hasText: 'Ruka' }).click(); await page.waitForTimeout(900); const y = await page.evaluate(() => document.querySelector('#ruka').getBoundingClientRect().top); ok('ankkuri Ruka osuu yläpalkin alle', y >= 60 && y < 200, y);
  let huono = []; for (const id of ['rovaniemi', 'levi', 'isosyte']) { const d = page.locator(`#${id} details`).first(); if (!(await d.count())) { huono.push(id + ' puuttuu'); continue; } await d.locator('summary').click(); await page.waitForTimeout(200); if (!(await d.locator('.lb-tiedot').isVisible())) huono.push(id); if (!(await d.locator('.lb-linkit a').count())) huono.push(id + ' ei linkkejä'); }
  ok('rivit aukeavat', !huono.length, huono.join(', ')); await page.screenshot({ path: `${OUT}/rivi-auki-${width}.jpg`, type: 'jpeg', quality: 80, scale: 'css' });
  await page.locator('#levi a.ev-nappi').first().click(); await page.waitForFunction(() => location.pathname.includes('/city/levi'), null, { timeout: 10000 }); await page.waitForTimeout(700); await page.goBack(); await page.waitForSelector('.lb-baarilista', { timeout: 10000 }); await page.waitForTimeout(1200);
  ok('takaisin: avatut rivit säilyivät', (await page.locator('#levi details[open]').count()) >= 1, await page.locator('details[open]').count()); ok('ei koodivirheitä luettelossa', !errs.length, errs.join(' | ')); await ctx.close();
}
// 4. menu, language, contact form, 404
{
  const { ctx, page, errs } = await uusi(); await auki(page, '/fi/city/ruka/'); await piilota(page);
  if (phone) { await page.locator('header.yp button.yp-nappi').last().click(); await page.waitForTimeout(300); ok('puhelimen valikossa kaikki sivut', (await page.locator('nav.yp-peite a').count()) === 16, await page.locator('nav.yp-peite a').count()); await page.screenshot({ path: `${OUT}/valikko-${width}.jpg`, type: 'jpeg', quality: 80, scale: 'css' }); await page.locator('nav.yp-peite a', { hasText: 'Cocktailit' }).click(); }
  else { await page.locator('header.yp nav button', { hasText: 'Paikkakunnat' }).click(); await page.waitForTimeout(300); ok('paikkakuntavalikko aukeaa', (await page.locator('header.yp nav a:visible').count()) >= 16, await page.locator('header.yp nav a:visible').count()); await page.screenshot({ path: `${OUT}/valikko-${width}.jpg`, type: 'jpeg', quality: 80, scale: 'css' }); await page.keyboard.press('Escape'); await page.locator('header.yp nav a', { hasText: 'Cocktailit' }).click(); }
  await page.waitForFunction(() => location.pathname.includes('cocktails'), null, { timeout: 10000 }); await page.waitForTimeout(600); ok('valikko vie cocktailsivulle', /cocktail/i.test(await page.locator('h1').innerText()));
  await page.locator('footer').scrollIntoViewIfNeeded(); const n = page.getByText('Huomasitko virheen?').first(); await n.click(); await page.waitForTimeout(500); const dlg = page.locator('[role="dialog"]').last(); ok('yhteydenotto aukeaa', await dlg.isVisible());
  const ta = dlg.locator('textarea'); if (await ta.count()) { await ta.fill('Testiviesti säilyy'); await page.keyboard.press('Escape'); await page.waitForTimeout(300); await n.click(); await page.waitForTimeout(400); ok('kesken jäänyt viesti säilyy', (await page.locator('[role="dialog"] textarea').last().inputValue()) === 'Testiviesti säilyy'); await page.keyboard.press('Escape'); }
  await auki(page, '/fi/ei-ole-olemassa/'); ok('404 näyttää sivun ja linkit', /Eksyksissä/.test(await page.locator('h1').innerText()) && (await page.locator('main a').count()) >= 3, await page.locator('h1').innerText()); ok('ei koodivirheitä', !errs.length, errs.join(' | ')); await ctx.close();
}
// 5. partner links: every placement tag of the live site is still on the preview (desktop only)
if (!phone) {
  const sivut = ['/', '/bars/', '/city/rovaniemi/', '/city/levi/', '/city/yllas/', '/city/saariselka/', '/city/ruka/', '/city/luosto/', '/city/pyha/', '/city/iso-syote/', '/city/salla/', '/ice-bars/', '/apres-ski/', '/cocktails/', '/craft-beer/', '/drinking-culture/', '/about/'];
  const { ctx, page } = await uusi(); await page.unroute('https://go.laplandvibes.com/**');
  const hae = async (o, p) => { await page.goto(o + '/fi' + p, { waitUntil: 'load', timeout: 45000 }); await page.waitForSelector('h1', { timeout: 20000 }); await page.waitForTimeout(1500); return page.evaluate(() => { const s = new Set(), u = new Set(); for (const a of document.querySelectorAll('a[href]')) { let x; try { x = new URL(a.href); } catch { continue; } const v = x.searchParams.get('sid'); if (v) s.add(v); const c = x.searchParams.get('utm_campaign'); if (c) u.add(`${c} ${x.hostname}`); } return { s: [...s], u: [...u], gyg: document.querySelectorAll('[data-gyg-widget]').length }; }); };
  for (const p of sivut) { const a = await hae(LIVE, p), b = await hae(P, p); const ps = a.s.filter((x) => !b.s.includes(x)), pu = a.u.filter((x) => !b.u.includes(x)); ok(`kumppanilinkit ${p}`, !ps.length && a.gyg === b.gyg, `elävä ${a.s.length}, uusi ${b.s.length}, puuttuu ${ps.join(' ') || '-'} | utm puuttuu ${pu.slice(0, 12).join(', ') || '-'}`); }
  await ctx.close();
}
await browser.close(); const v = rows.filter((r) => !r.ok); writeFileSync(`${OUT}/tulos-${width}.json`, JSON.stringify(rows, null, 1)); console.log(`${width}: ${rows.length - v.length}/${rows.length} läpi`);
