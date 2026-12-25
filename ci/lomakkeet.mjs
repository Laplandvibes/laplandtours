// Lomakkeiden koe esikatselussa ilman lähetystä: uutiskirje, reseptikirja, yhteydenottoikkuna.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const BASE = process.argv[2] || 'https://uusi-ilme.laplandchristmas.pages.dev';
const out = [];
const ok = (name, pass, extra = '') => { out.push({ name, pass: !!pass, extra: String(extra).slice(0, 300) }); console.log((pass ? 'OK   ' : 'VIKA ') + name + (extra ? ' | ' + String(extra).slice(0, 220) : '')); };
const b = await chromium.launch({ channel: 'chrome' });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'fi-FI', deviceScaleFactor: 2 });
const sent = [];
await c.route('**/*', async (r) => {
  const u = r.request().url();
  if (/googletagmanager|google-analytics|clarity|umami|facebook|cloudflareinsights|challenges\.cloudflare\.com/i.test(u)) return r.abort();
  if (/functions\/v1\/send-welcome-email/.test(u)) {
    sent.push({ url: u, body: r.request().postDataJSON() });
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ success: true }) });
  }
  return r.continue();
});
const p = await c.newPage(); p.setDefaultTimeout(15000);
const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 150)));

// 1) Uutiskirjekortti etusivulla
await p.goto(BASE + '/fi/', { waitUntil: 'load', timeout: 45000 });
await p.waitForSelector('h1');
await p.evaluate(() => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); } });
await p.waitForSelector('#newsletter form.lvuk-oikea', { timeout: 10000 });
const nl = p.locator('#newsletter form.lvuk-oikea');
await nl.locator('button[type=submit]').click(); // tyhjä lomake: selain estää
await p.waitForTimeout(300);
ok('uutiskirje: tyhjä lomake ei lähde', (await p.locator('#newsletter .lvuk-valmis').count()) === 0 && sent.length === 0);
await nl.locator('input[type=email]').fill('koe@example.invalid');
await nl.locator('input[type=checkbox]').check();
await nl.locator('button[type=submit]').click();
await p.waitForSelector('#newsletter .lvuk-valmis', { timeout: 10000 });
const nlSent = sent.find(x => x.body && x.body.email === 'koe@example.invalid');
ok('uutiskirje: kiitosnäkymä ja lähdetunnus', !!nlSent && nlSent.body.source && nlSent.body.consent === true, nlSent ? JSON.stringify({ source: nlSent.body.source, lang: nlSent.body.language }) : 'ei pyyntöä');
ok('uutiskirje: kiitosnäkymä näkyy', (await p.locator('#newsletter .lvuk-valmis').innerText()).length > 5);

// 2) Reseptikirjan portti
sent.length = 0;
await p.goto(BASE + '/fi/recipes/', { waitUntil: 'load', timeout: 45000 });
await p.waitForSelector('#recipe-book form');
await p.locator('#recipe-book form input[type=email]').scrollIntoViewIfNeeded();
await p.locator('#recipe-book form input[type=email]').fill('resepti@example.invalid');
await p.locator('#recipe-book form input[type=checkbox]').check();
const dl = p.waitForEvent('download', { timeout: 8000 }).catch(() => null);
await p.locator('#recipe-book form button[type=submit]').click();
await p.waitForSelector('#recipe-book .lc-kiitos', { timeout: 10000 });
const rb = sent.find(x => x.body && x.body.email === 'resepti@example.invalid');
ok('reseptikirja: tilaus lähtee oikealla lähteellä', !!rb && rb.body.source === 'laplandchristmas_recipe_book', rb ? rb.body.source : 'ei pyyntöä');
const d = await dl;
ok('reseptikirja: PDF-lataus käynnistyy', !!d, d ? d.suggestedFilename() : 'ei latausta');
ok('reseptikirja: suora latauslinkki näkyy', (await p.locator('#recipe-book .lc-kiitos a[href$=".pdf"]').count()) > 0);

sent.length = 0;
// 3) Yhteydenottoikkuna footerista (Turnstileä ei voi läpäistä, joten kentät + virhe + säilyminen)
await p.goto(BASE + '/fi/', { waitUntil: 'load', timeout: 45000 });
await p.waitForSelector('footer');
await p.locator('footer .lvf-kortti').first().scrollIntoViewIfNeeded();
await p.locator('footer .lvf-kortti').first().click();
await p.waitForSelector('[role=dialog] form');
const dia = p.locator('[role=dialog]');
await dia.locator('#cf-name').fill('Koe Käyttäjä');
await dia.locator('#cf-message').fill('Testiviesti, ei lähetetä.');
// estä oikea verkkoyhteys contact-endpointtiin
await c.route('**/functions/v1/send-contact-email', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }));
await dia.locator('button[type=submit]').click(); // sähköposti puuttuu -> virhe, ei lähetystä
await p.waitForTimeout(400);
const nameAfter = await dia.locator('#cf-name').inputValue();
const msgAfter = await dia.locator('#cf-message').inputValue();
ok('yhteydenotto: kentät säilyvät', nameAfter === 'Koe Käyttäjä' && msgAfter === 'Testiviesti, ei lähetetä.', `nimi=${nameAfter}`);
const alert = await dia.locator('[role=alert]').count();
const alertText = alert ? await dia.locator('[role=alert]').first().innerText() : '';
ok('yhteydenotto: virheviesti näkyy', alert > 0 && alertText.length > 2, alertText);
ok('yhteydenotto: tyhjällä sähköpostilla ei lähetystä', sent.length === 0);
ok('ei sivun koodivirheitä', errs.length === 0, errs.join('; '));
writeFileSync('tulos.json', JSON.stringify({ koe: 'lomakkeet', aika: new Date().toISOString(), out }, null, 1));
await b.close();
const bad = out.filter(x => !x.pass).length;
console.log(bad ? `VIKOJA ${bad}` : 'KAIKKI LÄPI');
process.exit(bad ? 1 : 0);
