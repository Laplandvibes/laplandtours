// Kävijän kokeet laplandkidsin esikatselussa: ikävalitsin, osiolinkit, valikot, kieli, takaisin, uutiskirje ja yhteydenotto (lähetys siepattu), evästeet, 404, kumppanilinkit ennen ja nyt, hiiren reaktio.
import { chromium } from 'playwright-core';
const N = process.env.N || 'https://uusi-ilme.laplandkids.pages.dev', E = 'https://laplandkids.com', R = process.argv[2] || 'kaikki', on = (x) => R === 'kaikki' || R === x;
const b = await chromium.launch({ channel: 'chrome' }); const tulos = []; let vikoja = 0;
const ok = (nimi, ehto, lisa = '') => { tulos.push(`${ehto ? 'OK  ' : 'VIKA'} ${nimi}${lisa ? ' | ' + lisa : ''}`); if (!ehto) vikoja++; };
async function sivu(w, osoite, evasteet = true) {
  const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 800 }, isMobile: w < 700, hasTouch: w < 700, locale: 'fi-FI' });
  const p = await c.newPage(); p.virheet = []; p.on('pageerror', (e) => p.virheet.push(String(e).slice(0, 160)));
  await p.goto(osoite, { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(900);
  if (evasteet) await p.getByRole('button', { name: /^(Hylkää|Vain välttämättömät|Reject|Only necessary)/ }).first().click({ timeout: 2500 }).catch(() => {});
  return p;
}
const innerHeightFor = (w) => (w >= 2560 ? 1270 : w >= 1680 ? 1000 : 800);
const yla = (p, s) => p.locator(s).evaluate((e) => Math.round(e.getBoundingClientRect().top));
for (const w of [390, 1280].filter((x) => on(String(x)))) {
  try {
    const p = await sivu(w, N + '/fi/');
    const v = p.locator('.lk-valitsin'); const hinnat = async () => (await v.locator('dl').innerText()).replace(/\s+/g, ' ');
    ok(`${w} ikä 6: SantaPark 57 €, husky 128 €`, /57/.test(await hinnat()) && /128/.test(await hinnat()), await hinnat());
    await v.getByRole('button', { name: /^0[^4-9]*3/ }).click(); await p.waitForTimeout(250); const h2 = await hinnat(); ok(`${w} vauvan hinnat vaihtuvat, huskylle ei keksitä hintaa`, !/Bearhill/.test(h2) && /Ilmaiseksi/.test(h2), h2);
    await v.locator('input[type=range]').fill('15'); await p.waitForTimeout(250); const h3 = await hinnat(); ok(`${w} ikä 15: nuoren huskyhinta 167 €`, /167/.test(h3) && /Teini/.test(await v.locator('.lk-ikatulos h3').first().innerText()), h3);
    await v.locator('.lk-ikahinnat .ev-nappi').click(); await p.waitForURL('**/fi/age-guide/**'); await p.waitForTimeout(1800); const t = await yla(p, '#teenagers'); ok(`${w} opas avautuu teinien kohdasta`, t > 40 && t < 220, t + ' px');
    await p.goBack(); await p.waitForURL((u) => u.pathname === '/fi/'); await p.locator('.lk-valitsin').waitFor(); ok(`${w} takaisin etusivulle`, true);
    if (w === 390) {
      await p.evaluate(() => scrollTo(0, 0)); const nappi = p.getByRole('button', { name: /valikko/i }).last(); await nappi.click(); await p.waitForTimeout(300); const n = await p.locator('a:visible', { hasText: 'Kemi' }).count(); ok('390 valikko aukeaa ja kohteet näkyvät', n > 0, n + ''); await p.locator('a:visible', { hasText: 'Kemi' }).first().click();
    } else { await p.locator('header button, nav button').filter({ hasText: 'Kohteet' }).first().hover(); await p.locator('header button, nav button').filter({ hasText: 'Kohteet' }).first().click(); await p.waitForTimeout(300); await p.locator('header a:visible, nav a:visible').filter({ hasText: 'Kemi' }).first().click(); }
    await p.waitForURL('**/destinations/kemi/**'); await p.locator('h1', { hasText: 'Kemi' }).waitFor(); await p.waitForTimeout(500); ok(`${w} valikosta Kemin sivulle, alku ylhäältä`, (await p.evaluate(() => scrollY)) < 5);
    await p.goto(N + '/fi/activities/'); await p.locator('.lk-osiot a').nth(2).click(); await p.waitForTimeout(1500); const o = await yla(p, '#icebreaker'); ok(`${w} osiolinkki jäänmurtajaan`, o > 40 && o < 240, o + ' px');
    await p.goto(N + '/fi/practical-info/#budget'); await p.waitForTimeout(2200); const q = await yla(p, '#budget'); ok(`${w} suora linkki budjettiin`, q > 40 && q < 240, q + ' px');
    await p.goto(N + '/fi/'); await p.waitForSelector('.lvuk input[type=email]');
    const pyynnot = []; let tila = 201; await p.route(/supabase\.co|\/api\//, (r) => { pyynnot.push(r.request().method() + ' ' + new URL(r.request().url()).pathname); return r.fulfill({ status: r.request().method() === 'OPTIONS' ? 204 : tila, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: tila < 300 ? '[]' : '{"error":"koe"}' }); });
    const k = p.locator('.lvuk'); await k.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); const n0 = pyynnot.length;
    await k.locator('input[type=email]').fill('ei-osoite'); await k.locator('button[type=submit]').click(); await p.waitForTimeout(400); ok(`${w} uutiskirje: väärä osoite ei lähde`, pyynnot.length === n0);
    await k.locator('input[type=email]').fill('koe@example.com'); await k.locator('button[type=submit]').click(); await p.waitForTimeout(400); ok(`${w} uutiskirje: ilman suostumusta ei lähde`, pyynnot.length === n0);
    await k.locator('input[type=checkbox]').check(); await k.locator('button[type=submit]').click(); await p.waitForTimeout(1800); ok(`${w} uutiskirje: lähetys ja kiitos`, pyynnot.length > n0 && !(await k.locator('input[type=email]').isVisible().catch(() => false)), (await k.innerText()).replace(/\s+/g, ' ').slice(0, 140));
    tila = 500; await p.getByRole('button', { name: 'Yhteystiedot' }).first().click().catch(() => p.getByText('Yhteystiedot', { exact: true }).first().click()); await p.waitForTimeout(700); const d = p.locator('[role=dialog]').filter({ has: p.locator('textarea') }); await d.waitFor({ timeout: 6000 });
    await d.locator('textarea').fill('Koeviesti, ei lähetetä'); const kentat = d.locator('input:visible:not([type=checkbox])'); for (let i = 0; i < await kentat.count(); i++) await kentat.nth(i).fill((await kentat.nth(i).getAttribute('type')) === 'email' ? 'koe@example.com' : 'Koe'); for (const c of await d.locator('input[type=checkbox]').all()) await c.check().catch(() => {});
    await d.locator('button[type=submit]').click().catch(() => {}); await p.waitForTimeout(1500); ok(`${w} yhteydenotto: viesti säilyy, kun lähetys ei onnistu`, (await d.locator('textarea').inputValue().catch(() => '')) === 'Koeviesti, ei lähetetä', (await d.innerText()).replace(/\s+/g, ' ').slice(-220));
    const ruutu = await d.boundingBox(); ok(`${w} yhteydenoton ikkuna mahtuu ruutuun`, ruutu.width <= w, JSON.stringify(ruutu)); await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(`${w} Esc sulkee yhteydenoton`, !(await d.isVisible().catch(() => false)));
    if (w === 390) { const kys = p.locator('#root button[aria-expanded]', { hasText: /taaperoille|vauvoille/ }).first(); if (await kys.count()) { await kys.click(); ok('390 kysymys aukeaa', (await kys.getAttribute('aria-expanded')) === 'true'); } else { const s = p.locator('details summary', { hasText: /taaperoille/ }).first(); await s.click(); ok('390 kysymys aukeaa', await s.evaluate((e) => e.parentElement.open)); } }
    ok(`${w} ei koodivirheitä`, p.virheet.length === 0, p.virheet.join('; ')); await p.context().close();
    const e = await sivu(w, N + '/fi/destinations/levi/', false); await e.waitForTimeout(2500); const napit = e.locator('[class*="lv-cb"] button:visible, [class*="lvl-"] button:visible'); const m = await napit.count(); let ulkona = 0; for (let i = 0; i < m; i++) { const r = await napit.nth(i).boundingBox(); if (r && (r.x < 0 || r.y < 0 || r.x + r.width > w || r.y + r.height > (w < 700 ? 844 : 800))) ulkona++; } ok(`${w} evästeikkunan napit näkyvät kokonaan`, m >= 2 && ulkona === 0, `${m} nappia, ulkona ${ulkona}`); await e.screenshot({ path: `evaste-${w}.png` }).catch(() => {}); await e.context().close();
  } catch (e) { ok(`${w} kokeet loppuun`, false, String(e).replace(/\s+/g, ' ').slice(0, 700)); }
}
const P = ['/', '/santa-claus/', '/activities/', '/destinations/', '/destinations/rovaniemi/', '/destinations/levi/', '/destinations/ruka/', '/destinations/kemi/', '/destinations/oulu/', '/destinations/tornio/', '/destinations/haaparanta/', '/age-guide/', '/winter-activities/', '/summer-activities/', '/itineraries/', '/practical-info/', '/about/'];
if (on('linkit')) {
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-US' }); const p4 = await c.newPage(); const v = await p4.goto(N + '/fi/ei-ole-olemassa/'); await p4.waitForSelector('h1'); ok('404 vastaa oikein', v.status() === 404, String(v.status())); ok('404-sivulta pääsee eteenpäin', await p4.locator('a:visible').count() > 6);
  const linkit = async (o) => { const p = await c.newPage(); await p.goto(o, { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(1200); await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } }); await p.waitForTimeout(800); const h = await p.evaluate(() => [...document.querySelectorAll('a[rel*=sponsored],a[href*="go.laplandvibes.com"]')].map((a) => { const u = new URL(a.href); return u.hostname + u.pathname + ' ' + (u.searchParams.get('sid') || u.searchParams.get('cmp') || ''); })); await p.close(); return new Set(h); };
  for (const kieli of ['', '/fi']) await Promise.all([0, 1, 2].map(async (i) => { for (const x of P.filter((_, n) => n % 3 === i)) { const [e, n] = await Promise.all([linkit(E + kieli + x), linkit(N + kieli + x)]); const pois = [...e].filter((y) => !n.has(y)); const uusi = [...n].filter((y) => !e.has(y)); const pois2 = pois.filter((y) => !y.startsWith('laplandtransport.com')); ok(`kumppanilinkit ${kieli}${x}`, pois2.length === 0, `ennen ${e.size}, nyt ${n.size}${pois.length ? ', puuttuu ' + pois.join(' ; ') + ', uusia ' + uusi.join(' ; ') : ''}`); } }));
  await c.close();
}
if (on('linkit')) for (const w of [1024, 1280, 1680, 1920, 2560]) for (const k of ['/fi/', '/de/', '/ja/']) {
  const p = await sivu(w, N + k); await p.setViewportSize({ width: w, height: w >= 2560 ? 1270 : w >= 1680 ? 1000 : 800 }); await p.waitForTimeout(500);
  const r = await p.evaluate(() => ['main h1', 'main .ev-nappi--teko', 'main .lk-nappi-reuna', '#age h2'].map((s) => { const e = document.querySelector(s), b = e.getBoundingClientRect(), x = document.elementFromPoint(b.left + Math.min(40, b.width / 2), b.top + b.height / 2); return [s, Math.round(b.top), Math.round(b.bottom), !!x && (e === x || e.contains(x))]; }));
  ok(`yläosa ${w}${k}`, r.slice(0, 3).every((x) => x[3] && x[2] < innerHeightFor(w)) && (r[3][3] || r[3][1] > innerHeightFor(w)), JSON.stringify(r)); await p.context().close();
}
if (on('linkit')) { const p = await sivu(390, N + '/es/itineraries/'); const t = await p.evaluate(() => [...document.querySelectorAll('span')].filter((e) => /3\s*d/.test(e.textContent) && !e.children.length).map((e) => e.parentElement.className + ' | ' + e.textContent + ' | ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))); ok('es ohjelmat tieto', true, t.slice(0, 5).join(' ; ')); await p.context().close(); }
if (on('hiiri')) for (const x of ['/fi/', '/fi/activities/', '/fi/age-guide/', '/fi/destinations/kemi/', '/fi/destinations/haaparanta/', '/fi/practical-info/', '/fi/itineraries/']) {
  const p = await sivu(1280, N + x); await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' }); const l = p.locator('main a:visible, main button:not([aria-pressed=true]):visible, main summary:visible'); const m = Math.min(await l.count(), 90); const kuollut = [];
  const tyyli = (e) => [e, ...e.querySelectorAll('*')].slice(0, 12).map((z) => { const s = getComputedStyle(z); return [s.color, s.backgroundColor, s.borderColor, s.textDecorationLine, s.textDecorationColor, s.transform, s.boxShadow, s.filter, s.opacity].join('|'); }).join('#');
  for (let i = 0; i < m; i++) { const e = l.nth(i); await p.mouse.move(2, 400); const a = await e.evaluate(tyyli); await e.hover({ timeout: 1500 }).catch(() => {}); const z = await e.evaluate(tyyli); const k = await e.evaluate((q) => getComputedStyle(q).cursor); if (a === z || k !== 'pointer') kuollut.push((await e.innerText()).replace(/\s+/g, ' ').slice(0, 40) + (k !== 'pointer' ? ' [' + k + ']' : '')); }
  ok(`hiiri ${x}`, kuollut.length === 0, `${m} painettavaa, ilman reaktiota ${kuollut.length}: ${[...new Set(kuollut)].slice(0, 8).join(' ; ')}`); await p.context().close();
}
console.log('TULOS\n' + tulos.join('\n') + `\nkoe ${R}: ${tulos.filter((x) => x.startsWith('OK')).length} kunnossa, ${vikoja} vikaa`); await b.close();
