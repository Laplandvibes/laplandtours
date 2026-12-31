// Hääsivu kävijänä alusta loppuun. Jokainen lähetys siepataan, mitään ei lähde. node lomakekoe.mjs <osoite> <kansio>
import { chromium } from 'playwright-core'; import { mkdirSync } from 'node:fs';
const [B, OUT] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
const br = await chromium.launch({ channel: 'chrome' }); let huti = 0; const ok = (e, n, x = '') => { if (!e) huti++; console.log(e ? 'OK  ' : 'VIKA', n, x); };
const KIRJE = '.lv-nl-root,[class*="lv-cb"],.lvn:not(.lvn-kiintea),.lvl-kyltti{display:none!important}';
async function sivu(w, polku) {
  const c = await br.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700, locale: 'fi-FI' }); const p = await c.newPage(); p.lahetetyt = []; p.tila = 200; p.virheet = [];
  p.on('pageerror', (e) => p.virheet.push(String(e).slice(0, 150)));
  await c.route(/\/api\//, async (r) => { const q = r.request(); p.lahetetyt.push({ url: new URL(q.url()).pathname, data: q.postDataBuffer()?.toString('utf8') || '' }); await r.fulfill({ status: p.tila, contentType: 'application/json', body: JSON.stringify(p.tila === 200 ? { ok: true } : { ok: false, error: 'koe' }) }); });
  await c.route(/umami|googletagmanager|google-analytics|getyourguide/, (r) => r.abort());
  await p.goto(B + polku, { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.addStyleTag({ content: KIRJE }); return p;
}
async function kysely(w, polku, odotus) {
  const p = await sivu(w, polku), n = `${polku} ${w}`; const nappi = p.locator('form.wd-lomake button[type=submit]').last();
  for (const [k, v] of Object.entries(odotus)) ok(await p.locator(`form.wd-lomake [name="${k}"]`).inputValue() === v, `${n} esitäyttö ${k}`, await p.locator(`[name="${k}"]`).inputValue());
  await nappi.click(); ok(await p.locator('.wd-virhe').count() === 3 && p.lahetetyt.length === 0, `${n} tyhjä lomake: kolme virhettä, ei lähetystä`, (await p.locator('.wd-virhe').allInnerTexts()).join(' | '));
  ok(await p.evaluate(() => document.activeElement?.getAttribute('name')) === 'yourName', `${n} kohdistus ensimmäiseen virheeseen`);
  await p.fill('[name=yourName]', 'Koe Kävijä'); await p.fill('[name=partnerName]', 'Toinen Kävijä'); await p.fill('[name=email]', 'koe@'); await p.fill('[name=phone]', '+358 40 000 0000'); await p.fill('[name=guests]', '12'); await p.fill('[name=preferredDate]', 'helmikuu 2028');
  await p.selectOption('[name=budget]', 'budget2'); await p.selectOption('[name=weddingType]', 'snow-chapel'); await p.selectOption('[name=ceremonyType]', 'legal'); await p.fill('[name=message]', 'Tämä on koe, älkää vastatko.'); await p.check('[name=consent]');
  await nappi.click(); ok(await p.locator('.wd-virhe').count() === 1 && p.lahetetyt.length === 0, `${n} väärä sähköposti`, await p.locator('.wd-virhe').first().innerText()); await p.screenshot({ path: `${OUT}/kysely-virhe-${w}.jpg`, type: 'jpeg' });
  await p.fill('[name=email]', 'koe@example.com');
  await p.setInputFiles('input[type=file]', { name: 'liian-iso.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(6 * 1024 * 1024) }); ok(await p.locator('.wd-virhe').count() === 1, `${n} liian iso kuva`, await p.locator('.wd-virhe').first().innerText().catch(() => ''));
  await p.setInputFiles('input[type=file]', { name: 'kuva.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') }); ok(await p.locator('.wd-liitteet li').count() === 1, `${n} kuva liitetty`);
  const lupa = p.locator('[name=shareWithHotels]'), rasti = w < 700; ok(await lupa.count() === 1 && !(await lupa.isChecked()), `${n} hotellilupa ei valmiiksi rastitettu`); if (rasti) await lupa.check(); await p.locator('form.wd-lomake .wd-kentta:has([name=shareWithHotels])').screenshot({ path: `${OUT}/lupa-${w}.jpg`, type: 'jpeg' });
  p.tila = 500; await nappi.click(); await p.waitForSelector('.wd-virhe'); ok(await p.inputValue('[name=message]') === 'Tämä on koe, älkää vastatko.' && await p.locator('.wd-liitteet li').count() === 1, `${n} palvelin ei vastaa: kaikki säilyy`, await p.locator('.wd-virhe').last().innerText());
  p.tila = 200; await nappi.click(); await p.waitForSelector('.wd-kiitos'); await p.waitForTimeout(600); const l = p.lahetetyt.at(-1); ok(['Koe Kävijä', 'koe@example.com', 'snow-chapel', 'budget2', 'kuva.png', 'helmikuu 2028', 'name="lang"'].every((x) => l.data.includes(x)) && l.url === '/api/lead', `${n} lähtevät tiedot (siepattu)`);
  ok(l.data.includes('name="shareWithHotels"') === rasti, `${n} lupa lähtee vain rastitettuna`, String(rasti));
  const b = await p.locator('.wd-kiitos').boundingBox(); ok(b && b.y > 0 && b.y < 844, `${n} kiitos näkyvissä`, (await p.locator('.wd-kiitos').innerText()).replace(/\n+/g, ' | ')); await p.screenshot({ path: `${OUT}/kysely-kiitos-${w}.jpg`, type: 'jpeg' }); ok(!p.virheet.length, `${n} ei virheitä`, p.virheet.join()); await p.context().close();
}
async function lista(w) {
  const p = await sivu(w, '/fi/checklist/dvv-foreign-couples/'); const nappi = p.locator('form.wd-lomake button[type=submit]');
  await nappi.click(); ok(await p.locator('.wd-virhe').count() === 1 && !p.lahetetyt.length, `lista ${w} tyhjä`); await p.fill('[name=email]', 'koe@example.com'); ok(!(await p.isChecked('[name=newsletter]')), `lista ${w} uutiskirje ei valmiiksi valittu`);
  p.tila = 500; await nappi.click(); await p.waitForSelector('.wd-virhe'); ok(await p.inputValue('[name=email]') === 'koe@example.com', `lista ${w} virhe, osoite säilyy`, await p.locator('.wd-virhe').innerText());
  p.tila = 200; await nappi.click(); await p.waitForSelector('.wd-tuloste'); ok(p.lahetetyt.at(-1).data.includes('"newsletter":false'), `lista ${w} aukeaa ilman uutiskirjettä`, p.lahetetyt.at(-1).data); await p.screenshot({ path: `${OUT}/lista-auki-${w}.jpg`, type: 'jpeg', fullPage: true });
  await p.reload(); await p.waitForSelector('h1'); ok(await p.locator('.wd-tuloste').count() === 1, `lista ${w} pysyy auki`); if (w > 700) { await p.emulateMedia({ media: 'print' }); await p.pdf({ path: `${OUT}/lista.pdf`, format: 'A4' }).then(async () => {}, (e) => console.log('pdf', String(e).slice(0, 80))); } await p.context().close();
}
async function suodatus(w) {
  const p = await sivu(w, '/fi/venues/'); const kortit = () => p.locator('main .ev-kortit .ev-kortti').count(); const alku = await kortit(); const v = p.locator('main select'); const luku = [];
  for (let i = 0; i < await v.count(); i++) { const arvot = await v.nth(i).locator('option').evaluateAll((o) => o.map((x) => x.value)); for (const a of arvot.slice(1)) { await v.nth(i).selectOption(a); await p.waitForTimeout(60); luku.push(`${a}:${await kortit()}`); } await v.nth(i).selectOption(arvot[0]); }
  ok(alku === 19 && luku.every((x) => +x.split(':')[1] >= 1 && +x.split(':')[1] < 20), `hääpaikat ${w}: jokainen valinta antaa tuloksen`, luku.join(' '));
  const a = await v.nth(0).locator('option').evaluateAll((o) => o.map((x) => x.value)); await v.nth(0).selectOption(a[2]); await p.waitForTimeout(150); const ennen = await kortit(); await p.locator('main .ev-kortit .ev-kortti').first().click(); await p.waitForURL(/venues\/.+/); await p.goBack(); await p.waitForTimeout(700); ok(await v.nth(0).inputValue() === a[2] && await kortit() === ennen, `hääpaikat ${w}: takaisin-nappi säilyttää valinnan`, `${ennen} / ${await kortit()}`); await p.context().close();
}
async function polku(w) {
  const p = await sivu(w, '/fi/'); await p.locator('main a.ev-nappi').nth(1).click(); await p.waitForURL(/contact/); await p.waitForSelector('form.wd-lomake', { timeout: 8000 }).catch(() => {}); ok(await p.locator('form.wd-lomake').count() === 1, `etusivun kyselynappi ${w}`, p.url());
  for (const [u, s] of [['/fi/venues/apukka-resort/', 'a[href="#quote"]'], ['/fi/pricing/', 'main a.ev-nappi--teko']]) { await p.goto(B + u); await p.waitForSelector(s); await p.locator(s).first().click(); await p.waitForTimeout(1400); const b = await p.locator('form.wd-lomake').first().boundingBox(); ok(b && b.y > 60 && b.y < 700, `${u} ${w} nappi vie lomakkeeseen`, Math.round(b?.y)); } await p.context().close();
}
async function leveys() {
  for (const k of ['', 'fi/', 'fr/', 'de/', 'nl/', 'ja/', 'br/']) { const p = await sivu(390, '/' + k); const r = await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((q) => setTimeout(q, 40)); } const W = 390, o = []; for (const e of document.querySelectorAll('body *')) { const b = e.getBoundingClientRect(); if (b.width && b.right > W + 0.6 && !e.closest('[class*="overflow-x"],[data-rulla]')) o.push(`${e.tagName}.${String(e.className?.baseVal ?? e.className).slice(0, 40)} ${b.right.toFixed(1)} ${(e.textContent || '').trim().slice(0, 40)}`); } return { sw: document.documentElement.scrollWidth, o: o.slice(0, 8) }; }); ok(r.sw <= 390, `leveys /${k}`, JSON.stringify(r)); await p.context().close(); }
}
const tyot = [() => kysely(390, '/fi/contact/', {}), () => kysely(1280, '/fi/venues/apukka-resort/', { venue: 'Apukka Resort', location: 'rovaniemi' }), () => lista(390), () => lista(1280), () => suodatus(390), () => suodatus(1280), () => polku(390), () => polku(1280), leveys];
await Promise.all(tyot.map((t) => t().catch((e) => ok(false, 'KESKEN', String(e).slice(0, 400))))); await br.close(); console.log(huti ? `${huti} VIKAA` : 'KAIKKI LÄPI'); process.exit(huti ? 1 : 0);
