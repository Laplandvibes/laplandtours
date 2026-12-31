// Kävijän kokeet esikatselussa: valikot, vuodenajat, reseptit, turvallisuus, retket, uutiskirje (lähetys siepattu), 404, kumppanilinkit ennen ja nyt.
import { chromium } from 'playwright-core';
const N = 'https://uusi-ilme.laplandfood.pages.dev', E = 'https://laplandfood.com';
const R = process.argv[3] || 'kaikki', on = (x) => R === 'kaikki' || R === x; // ryhmät: 390 1280 linkit fi ja de
const b = await chromium.launch({ channel: 'chrome' }); const tulos = []; let vikoja = 0;
const ok = (nimi, ehto, lisa = '') => { tulos.push(`${ehto ? 'OK  ' : 'VIKA'} ${nimi}${lisa ? ' | ' + lisa : ''}`); if (!ehto) vikoja++; };
async function sivu(w, osoite, asetus = {}) {
  const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 800 }, isMobile: w < 700, hasTouch: w < 700, locale: 'fi-FI', ...asetus });
  const p = await c.newPage(); p.virheet = []; p.on('pageerror', (e) => p.virheet.push(String(e).slice(0, 160)));
  await p.goto(osoite, { waitUntil: 'load' }); await p.waitForSelector('main h1'); await p.waitForTimeout(700);
  await p.getByRole('button', { name: /^(Hylkää|Vain välttämättömät|Reject|Only necessary)/ }).first().click({ timeout: 2500 }).catch(() => {});
  return p;
}
for (const w of [390, 1280].filter((x) => on(String(x)))) {
  try {
    const p = await sivu(w, N + '/fi/');
    // vuodenajat
    const nyt = await p.locator('.fd-vuosi-valitsin [aria-selected="true"]').innerText();
    ok(`${w} vuodenaika avautuu nykyhetkeen`, /Talvi/.test(nyt), nyt.replace(/\n/g, ' '));
    await p.locator('.fd-vuosi-valitsin button').nth(4).click(); await p.waitForTimeout(400);
    const naky = await p.locator('.fd-vuosi-paneeli:not([hidden]) h3').innerText(); ok(`${w} kesän napautus vaihtaa tekstin ja kuvan`, naky === 'Kesä' && await p.locator('.fd-vuosi-paneeli:not([hidden]) img').evaluate((i) => new Promise((r) => i.complete ? r(i.naturalWidth > 0) : (i.onload = () => r(true), i.onerror = () => r(false)))), naky);
    await p.keyboard.press('ArrowRight'); ok(`${w} nuolinäppäin vaihtaa vuodenaikaa`, (await p.locator('.fd-vuosi-paneeli:not([hidden]) h3').innerText()).startsWith('Syys'));
    // valikko
    if (w === 390) {
      await p.getByRole('button', { name: 'Avaa valikko' }).click(); const n = await p.locator('nav.yp-peite a').count(); ok('390 valikko aukeaa', n >= 14, n + ' linkkiä');
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('390 Esc sulkee valikon', await p.locator('nav.yp-peite').count() === 0);
      await p.getByRole('button', { name: 'Avaa valikko' }).click(); await p.locator('nav.yp-peite a', { hasText: 'Hilla' }).click();
    } else {
      await p.locator('header nav button', { hasText: 'Marjat' }).click(); await p.locator('header nav a:visible', { hasText: 'Hilla' }).click();
    }
    await p.waitForURL('**/fi/cloudberry/'); await p.locator('main h1', { hasText: 'Hilla' }).waitFor({ timeout: 8000 }).catch(() => {}); ok(`${w} valikosta hillasivulle`, (await p.locator('main h1').innerText()).includes('Hilla'));
    // takaisin
    await p.goBack(); await p.waitForURL('**/fi/'); await p.locator('.lvuk input[type=email]').waitFor({ timeout: 8000 }); ok(`${w} takaisin etusivulle`, true);
    // uutiskirje
    const pyynnot = []; await p.route(/supabase\.co|\/api\/.*(news|subscribe)/, (r) => { pyynnot.push(r.request().method() + ' ' + new URL(r.request().url()).pathname); return r.fulfill({ status: r.request().method() === 'OPTIONS' ? 204 : 201, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '[]' }); });
    const k = p.locator('.lvuk'); await k.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    await k.locator('input[type=email]').fill('ei-osoite'); await k.locator('button[type=submit]').click(); await p.waitForTimeout(500);
    ok(`${w} uutiskirje: väärä osoite ei lähde`, pyynnot.length === 0);
    await k.locator('input[type=email]').fill('koe@example.com'); await k.locator('button[type=submit]').click(); await p.waitForTimeout(500);
    ok(`${w} uutiskirje: ilman suostumusta ei lähde`, pyynnot.length === 0);
    await k.locator('input[type=checkbox]').check(); await k.locator('button[type=submit]').click(); await p.waitForTimeout(1800);
    const teksti = (await k.innerText()).replace(/\s+/g, ' '); ok(`${w} uutiskirje: lähetys ja kiitos`, pyynnot.length > 0 && !(await k.locator('input[type=email]').isVisible().catch(() => false)), pyynnot.slice(0, 2).join(', ') + ' | ' + teksti.slice(0, 130));
    ok(`${w} etusivulla ei koodivirheitä`, p.virheet.length === 0, p.virheet.join('; ')); await p.context().close();
    // resepti
    const r = await sivu(w, N + '/fi/lohikeitto/#recipe-2'); await r.waitForTimeout(1500);
    ok(`${w} linkki reseptiin avaa sen`, await r.locator('#recipe-2').evaluate((d) => d.open)); const y = await r.locator('#recipe-2').evaluate((d) => d.getBoundingClientRect().top); ok(`${w} resepti on ruudun yläosassa`, y > 40 && y < 260, Math.round(y) + ' px');
    const cb = r.locator('#recipe-0 .fd-ainekset input').first(); await cb.scrollIntoViewIfNeeded(); await r.locator('#recipe-0 .fd-ainekset label').first().click(); ok(`${w} aines kuitataan`, await cb.isChecked());
    const nappi = r.locator('#recipe-0 .fd-naytto'); if (w === 390) { ok('390 näyttö päällä -nappi näkyy', await nappi.isVisible()); if (await nappi.isVisible()) { await nappi.click(); await r.waitForTimeout(500); tulos.push('     näyttölukko: ' + (await nappi.getAttribute('aria-pressed')) + ' ' + (await nappi.innerText())); } } else ok('1280 näyttönappia ei ole hiirilaitteella', !(await nappi.isVisible().catch(() => false)));
    const koko = await r.locator('#recipe-0 .fd-ohje li').first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize)); ok(`${w} vaiheiden teksti vähintään 18 px`, koko >= 18, koko + ' px'); ok(`${w} reseptisivulla ei virheitä`, r.virheet.length === 0, r.virheet.join('; ')); await r.context().close();
    // keräily: turvallisuus ensin
    const f = await sivu(w, N + '/fi/foraging-guide/'); const jarj = await f.evaluate(() => { const t = (s) => document.querySelector(s).getBoundingClientRect().top; return t('#safety') < t('#mushrooms') && t('#mushrooms') < t('#species'); });
    ok(`${w} turvallisuus on ensimmäinen osio`, jarj); const tel = await f.locator('a[href="tel:0800147111"]').count(); ok(`${w} numero on napautettava`, tel >= 3, tel + ' kohtaa'); ok(`${w} soittonappi vähintään 44 px`, (await f.locator('.fd-soita').boundingBox()).height >= 44); await f.context().close();
    // retket
    const q = await sivu(w, N + '/fi/food-tours/'); const kort = await q.locator('.fd-retki').evaluateAll((l) => l.map((x) => ({ n: x.querySelector('h3').textContent, t: [...x.querySelectorAll('dd')].map((d) => d.textContent), h: x.querySelector('.fd-retki-palkki a').href, k: x.querySelector('img').naturalWidth }))); ok(`${w} kolme retkikorttia: kesto, paikka, aika, linkki`, kort.length === 3 && kort.every((x) => x.t.length === 3 && x.t.every(Boolean) && /go\.laplandvibes\.com\/go\/activities\/.*-t\d+/.test(x.h)), kort.map((x) => x.n + ' ' + x.t.join('/')).join('; ')); await q.context().close();
  } catch (e) { ok(`${w} kokeet loppuun`, false, String(e).replace(/\s+/g, ' ').slice(0, 900)); }
}
// 404
if (on('linkit')) { const c = await b.newContext({ locale: 'fi-FI' }); const p = await c.newPage(); const v = await p.goto(N + '/fi/ei-ole-olemassa/'); await p.waitForSelector('h1'); ok('404 vastaa oikein', v.status() === 404, String(v.status())); ok('404-sivulla on kolme linkkiä', await p.locator('main a').count() >= 4); await c.close(); }
// kumppanilinkit: jokainen elävän sivun sid on myös uudessa
const P = ['/', '/local-ingredients/', '/cloudberry/', '/berries/', '/lingonberry/', '/bilberry/', '/sea-buckthorn/', '/traditional-recipes/', '/lohikeitto/', '/poronkaristys/', '/leipajuusto/', '/modern-lapland/', '/foraging-guide/', '/food-tours/', '/michelin-dining/', '/about/'];
const c = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
const linkit = async (o) => { const p = await c.newPage(); await p.goto(o, { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(500); await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } }); await p.waitForTimeout(500); const h = await p.evaluate(() => [...document.querySelectorAll('a[href*="go.laplandvibes.com"]')].map((a) => { const u = new URL(a.href); return (u.searchParams.get('sid') || '') + ' ' + u.pathname; })); const s = await p.evaluate(() => [...document.querySelectorAll('main a[href^="https://lapland"]')].map((a) => a.href)); await p.close(); return { h: new Set(h), s: new Set(s) }; };
for (const x of on('linkit') ? P : []) { const [e, n] = [await linkit(E + x), await linkit(N + x)]; const pois = [...e.h].filter((i) => i.split(' ')[0] !== 'tour_sami_culture' /* poistui myynnistä 31.12.2026 */ && ![...n.h].some((j) => j.split(' ')[0] === i.split(' ')[0])); const uusi = [...n.h].filter((i) => ![...e.h].some((j) => j.split(' ')[0] === i.split(' ')[0])); ok(`kumppanilinkit ${x}`, pois.length === 0, `elävä ${e.h.size}, uusi ${n.h.size}${pois.length ? ', PUUTTUU ' + pois.join(', ') : ''}${uusi.length ? ', lisää ' + uusi.map((i) => i.split(' ')[0]).join(', ') : ''}`); }
// kaikki sivut suomeksi, japaniksi ja saksaksi ilman koodivirheitä, yksi pääotsikko, ei sivuttaisvieritystä
for (const kieli of ['/fi', '/ja', '/de'].filter((k) => on(k.slice(1)))) for (const x of [...P, '/privacy/', '/terms/', '/cookie-policy/']) { const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await c2.newPage(); const vir = []; p.on('pageerror', (e) => vir.push(String(e).slice(0, 120))); await p.goto(N + kieli + x, { waitUntil: 'load' }); await p.waitForSelector('main h1'); await p.waitForTimeout(350); const m = await p.evaluate(() => ({ h1: [...document.querySelectorAll('h1')].filter((h) => h.getBoundingClientRect().height > 0).length, yli: document.documentElement.scrollWidth - innerWidth, avain: /\b(pages|common|nav)[:.][a-z]+\.[a-zA-Z.]+/.test(document.body.innerText), tyhjat: [...document.querySelectorAll('main img')].filter((i) => !i.getAttribute('src')).length })); if (vir.length || m.h1 !== 1 || m.yli > 0 || m.avain || m.tyhjat) ok(`sivu ${kieli}${x}`, false, JSON.stringify(m) + ' ' + vir.join('; ')); await c2.close(); }
if (['kaikki', 'fi', 'ja', 'de'].includes(R)) tulos.push(`sivut 390 px käyty (${R})`);
console.log(tulos.join('\n') + `\nkoe ${R}: ${tulos.filter((x) => x.startsWith('OK')).length} kunnossa, ${vikoja} vikaa`); await b.close(); process.exit(vikoja ? 1 : 0);
