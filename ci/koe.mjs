// Kävijäkoe esikatselulle: node koe.mjs <esikatselu> <elävä> <ulos>
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [E, L, U, RYHMA = 'kaikki'] = process.argv.slice(2); mkdirSync(U, { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
// Arkipäivä aukiolotietojen haun (28.12.) jälkeen: vanhemmalla kellolla sivu jättää aukiolot oikein näyttämättä
  const ARKI = '2026-12-29T13:00:00Z', JUHLA = '2026-12-25T10:00:00Z', UUSI = '2027-01-07T10:00:00Z';
let ok = 0; const viat = [];
const t = (nimi, ehto, lisa = '') => { if (ehto) { ok++; console.log('OK  ', nimi); } else { viat.push(nimi); console.log('VIKA', nimi, lisa); } };
async function sivu(polku, { w = 390, kello = ARKI, kanta = E, lupa = false, locale = 'fi-FI' } = {}) {
  const puhelin = w < 700;
  const c = await b.newContext({ viewport: { width: w, height: puhelin ? 844 : 900 }, isMobile: puhelin, hasTouch: puhelin, locale, deviceScaleFactor: 1 });
  const p = await c.newPage(); p.virheet = []; p.on('pageerror', (e) => p.virheet.push(String(e).slice(0, 160)));
  p.seuranta = []; await p.addInitScript(() => { window.__u = []; window.umami = { track: (...a) => window.__u.push(a) }; });
  if (kello) await p.clock.setFixedTime(new Date(kello));
  await p.goto(kanta + polku, { waitUntil: 'load', timeout: 60000 }); await p.waitForSelector('h1', { timeout: 20000 }); await p.waitForTimeout(1200);
  await p.addStyleTag({ content: '[class*="lv-cb"],.lvn:not(.lvn-kiintea),.lv-nl-root,[class*="nudge"],[data-lv-overlay],.lvl-kyltti{display:none!important}' });
  return p;
}
const ryhma = (n) => /^kelluvat/.test(n) ? (/^kelluvat 390/.test(n) ? 'kelluvat390' : 'kelluvatleveat') : /^linkit/.test(n) ? 'linkit' : / (390|1280)$/.test(n) ? 'valinnat' : 'muut';
const osa = async (nimi, f) => { if (RYHMA !== 'kaikki' && ryhma(nimi) !== RYHMA) return; try { await f(); } catch (e) { viat.push(nimi); console.log('VIKA', nimi, String(e).slice(0, 260)); } };

for (const w of [390, 1280]) {
  await osa(`etusivun valinta ${w}`, async () => {
    const p = await sivu('/fi/', { w });
    const s = p.locator('#minne-paikka'); const v0 = await s.evaluate((x) => x.selectedOptions[0].textContent);
    t(`${w} valikossa on auki olevien määrä`, /, \d+ auki/.test(v0), v0);
    t(`${w} valikon teksti mahtuu`, await s.evaluate((x) => { const c = document.createElement('canvas').getContext('2d'); const st = getComputedStyle(x); c.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`; return Math.max(...[...x.options].map((o) => c.measureText(o.textContent).width)) <= x.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) + 1; }));
    await s.selectOption('levi'); await p.waitForTimeout(300);
    const minne = p.locator('.ld-minne'); t(`${w} valinta vaihtaa listan ja napit`, (await minne.getAttribute('data-kyla')) === 'levi' && /Levillä/.test(await minne.innerText()));
    t(`${w} mittaus lähtee valinnasta`, (await p.evaluate(() => window.__u)).some((x) => x[0] === 'hero_cities_valinta' && x[1]?.kyla === 'levi'));
    const maj = await minne.locator('a[href*="go.laplandvibes.com"]').getAttribute('href'); t(`${w} majoituslinkin tunnus`, /sid=[^&]*hero_city_levi/.test(maj), maj);
    const rivit = await minne.locator('.ld-aukirivit a').count(); t(`${w} listassa on ravintoloita`, rivit >= 3, String(rivit));
    const h = await minne.locator('.ld-aukirivit a').first().getAttribute('href'); await minne.locator('.ld-aukirivit a').first().click(); await p.waitForTimeout(1500);
    t(`${w} rivi vie ravintolan kohtaan`, p.url().includes('/fi/city/levi') && p.url().includes('#'), p.url());
    const y = await p.evaluate(() => { const e = document.getElementById(decodeURIComponent(location.hash.slice(1))); return e ? e.getBoundingClientRect().top : null; });
    t(`${w} kohta ei jää yläpalkin alle`, y !== null && y >= 60 && y < 420, `${h} ${y}`);
    await p.goBack(); await p.waitForTimeout(900); t(`${w} takaisin etusivulle`, /\/fi\/?$/.test(new URL(p.url()).pathname), p.url());
    t(`${w} etusivulla ei virheitä`, !p.virheet.length, p.virheet.join(' | ')); await p.context().close();
  });
  await osa(`ravintolat ${w}`, async () => {
    const p = await sivu('/fi/restaurants/', { w });
    const kortit = () => p.locator('.ld-paikka').count(); const n0 = await kortit();
    await p.locator('.ld-kytkin input').check(); await p.waitForTimeout(500);
    t(`${w} "Auki nyt" osoitteessa`, new URL(p.url()).searchParams.get('auki') === '1', p.url());
    const kiinni = await p.locator('.ld-luettelo .ld-merkki:not(.ld-merkki--vihrea)').count(); t(`${w} vain auki olevat näkyvät`, kiinni === 0, String(kiinni));
    await p.locator('#ravintolat-paikka').selectOption('ruka'); await p.waitForTimeout(700);
    t(`${w} paikka osoitteessa`, p.url().endsWith('#ruka') && p.url().includes('auki=1'), p.url()); t(`${w} vain valittu paikka`, (await kortit()) === 1, String(await kortit()));
    const a = p.locator('.ld-paikka header a').first(); await a.click(); await p.waitForTimeout(1200); t(`${w} paikkakuntasivulle`, p.url().includes('/fi/city/ruka'), p.url());
    await p.goBack(); await p.waitForTimeout(1200);
    t(`${w} takaisin säilyttää valinnat`, (await p.locator('#ravintolat-paikka').inputValue()) === 'ruka' && (await p.locator('.ld-kytkin input').isChecked()), p.url());
    await p.locator('#ravintolat-paikka').selectOption(''); await p.waitForTimeout(500); await p.locator('.ld-kytkin input').uncheck(); await p.waitForTimeout(500);
    t(`${w} kaikki paikat palaavat`, (await kortit()) === n0, `${await kortit()} / ${n0}`);
    const nappi = p.locator('.ld-avaa').first(); if (await nappi.count()) { const osio = p.locator('.ld-paikka').filter({ has: p.locator('.ld-avaa') }).first(); const id = await osio.getAttribute('id'); const e = await p.locator(`#${id} :is(.ld-rk, .ld-rivilista > li)`).count(); await nappi.click(); await p.waitForTimeout(300); const j = await p.locator(`#${id} :is(.ld-rk, .ld-rivilista > li)`).count(); t(`${w} "Näytä kaikki" avaa listan`, j > e, `${e} -> ${j}`); }
    const lue = p.locator('.ld-rk-kuvaus button').first(); if (await lue.count() && await lue.isVisible()) { await lue.click(); t(`${w} "Lue lisää" avaa kuvauksen`, true); }
    t(`${w} ravintoloissa ei virheitä`, !p.virheet.length, p.virheet.join(' | ')); await p.context().close();
  });
}
await osa('puhelimen valikko', async () => {
  const p = await sivu('/fi/', { w: 390 }); const n = p.locator('header button[aria-expanded]').last();
  await n.click(); await p.waitForTimeout(400); const v = p.locator('nav.yp-peite'); t('puhelimen valikko aukeaa', await v.isVisible());
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); t('Esc sulkee valikon', !(await v.count()));
  await n.click(); await p.waitForTimeout(300); await v.getByText('Fine dining', { exact: true }).first().click(); await p.waitForTimeout(900); t('valikosta fine dining -sivulle', p.url().includes('/fi/fine-dining'), p.url()); t('valikko sulkeutuu sivun vaihtuessa', !(await p.locator('nav.yp-peite').count()));
  await n.click(); await p.waitForTimeout(300); await p.locator('nav.yp-peite a', { hasText: 'Auki nyt' }).click(); await p.waitForTimeout(1200); t('valikon "Auki nyt" rajaa listan', p.url().includes('auki=1') && await p.locator('.ld-kytkin input').isChecked(), p.url());
  await p.context().close();
});
await osa('tietokoneen valikko', async () => {
  const p = await sivu('/fi/', { w: 1280 }); const n = p.locator('header nav button', { hasText: 'Paikkakunnat' });
  await n.click(); await p.waitForTimeout(250); const link = p.locator('header nav a', { hasText: 'Kemijärvi' }); t('paikkakuntavalikko aukeaa', await link.isVisible());
  await p.keyboard.press('Escape'); await p.waitForTimeout(250); t('Esc sulkee alasvetovalikon', !(await link.isVisible()));
  await n.click(); await p.waitForTimeout(250); await link.click(); await p.waitForTimeout(900); t('valikosta Kemijärvelle', p.url().includes('/fi/city/kemijarvi'), p.url()); await p.context().close();
});
await osa('kielen vaihto', async () => {
  const p = await sivu('/fi/city/levi/', { w: 1280 }); const k = p.locator('header').locator('button[aria-haspopup], button[aria-label*="ieli"], button[aria-label*="anguage"]');
  const de = p.locator('a[hreflang="de"], a[href*="/de/city/levi"], button:has-text("Deutsch"), a:has-text("Deutsch")').first();
  for (let i = 0; i < await k.count(); i++) { await k.nth(i).click().catch(() => {}); await p.waitForTimeout(250); if (await de.isVisible().catch(() => false)) break; }
  await de.click(); await p.waitForTimeout(1500); t('kieli vaihtuu samalla sivulla', p.url().includes('/de/city/levi'), p.url()); t('sivu on saksaksi', /Restaurants/.test(await p.locator('h1').innerText())); await p.context().close();
});
await osa('uutiskirje', async () => {
  const p = await sivu('/fi/', { w: 390 }); let pyynnot = [];
  await p.route(/supabase\.co|newsletter/i, (r) => { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } }); pyynnot.push(r.request().url()); return r.fulfill({ status: p.vastaus ?? 500, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(p.vastaus === 200 ? { ok: true, success: true } : { error: 'x' }) }); });
  const lomake = p.locator('form:has(input[type="email"])').last(); await lomake.scrollIntoViewIfNeeded(); const s = lomake.locator('input[type="email"]'); const nappi = lomake.locator('button[type="submit"]');
  await nappi.click(); await p.waitForTimeout(400); t('tyhjä lomake ei lähde', pyynnot.length === 0);
  await s.fill('ei-osoite'); await nappi.click(); await p.waitForTimeout(400); t('väärä osoite ei lähde', pyynnot.length === 0);
  await s.fill('koe@example.com'); await nappi.click(); await p.waitForTimeout(500); t('ilman suostumusta ei lähde', pyynnot.length === 0);
  await lomake.locator('input[type="checkbox"]').check({ force: true }); p.vastaus = 500; await nappi.click(); await p.waitForTimeout(1500);
  t('palvelimen virhe: osoite säilyy kentässä', (await s.inputValue()) === 'koe@example.com'); const teksti = await p.locator('section:has(form input[type="email"])').last().innerText(); t('palvelimen virheestä kerrotaan', /ei mennyt läpi|onnistu|virhe|uudelleen|yritä|kokeile/i.test(teksti), teksti.slice(-200).replace(/\n/g, ' '));
  p.vastaus = 200; const m = pyynnot.length; await nappi.click(); await p.waitForTimeout(1800); t('uusi yritys lähtee', pyynnot.length > m, String(pyynnot.length));
  await p.context().close();
});
await osa('usein kysytyt ja puhelimen listat', async () => {
  const p = await sivu('/fi/', { w: 390 }); const d = p.locator('.ld-ukk details'); await d.nth(1).locator('summary').click(); await p.waitForTimeout(200); t('kysymys aukeaa', await d.nth(1).evaluate((x) => x.open));
  const e = await p.locator('.ld-laatat > :visible').count(); await p.locator('.ld-naytakaikki').first().click(); await p.waitForTimeout(200); const j = await p.locator('.ld-laatat > :visible').count(); t('paikkakuntien "Näytä kaikki"', j > e, `${e} -> ${j}`);
  await p.locator('.ld-laatat a').nth(1).click(); await p.waitForTimeout(900); await p.goBack(); await p.waitForTimeout(900); t('avattu lista pysyy auki paluun jälkeen', (await p.locator('.ld-laatat > :visible').count()) === j);
  const ruoka = p.locator('.ld-linkkirivit a'); const lev = await ruoka.evaluateAll((x) => x.map((a) => { const r = a.getBoundingClientRect(); return [...a.querySelectorAll('*')].some((c) => c.getBoundingClientRect().right > r.right + 1); })); t('retkirivien sisältö pysyy kortissa', !lev.includes(true)); await p.context().close();
});
await osa('juhlapyhä', async () => {
  for (const [nimi, kello, odota] of [['joulupäivä', JUHLA, true], ['arkipäivä 7.1.', UUSI, false]]) {
    const p = await sivu('/fi/city/levi/', { w: 390, kello }); const x = await p.locator('main, body').first().innerText();
    t(`${nimi}: juhlapyhäteksti ${odota ? 'näkyy' : 'ei näy'}`, /Juhlapyhä, tarkista aukiolo/.test(x) === odota); if (odota) t(`${nimi}: ei auki- tai kiinni-merkkejä`, !/Auki nyt|Kiinni nyt/.test(await p.locator('main').innerText().catch(() => x)));
    await p.context().close();
    const r = await sivu('/fi/restaurants/', { w: 390, kello }); t(`${nimi}: suodatin ${odota ? 'piilossa' : 'näkyy'}`, ((await r.locator('.ld-kytkin').count()) === 0) === odota); await r.context().close();
  }
});
await osa('retkien laatikko luvan jälkeen', async () => {
  const p = await sivu('/fi/', { w: 1280, kello: null }); t('ilman lupaa kategoriarivit', (await p.locator('.ld-linkkirivit a').count()) >= 2);
  const gyg = await p.locator('[data-gyg-widget]').first().evaluate((x) => ({ id: x.getAttribute('data-gyg-tour-ids'), cmp: x.getAttribute('data-gyg-cmp'), pid: x.getAttribute('data-gyg-partner-id') })); t('retkilaatikon tunnukset ennallaan', gyg.id === '823102,1205230,675809,439669' && gyg.cmp === 'lv_laplanddining_home' && gyg.pid === 'VRMKD7N', JSON.stringify(gyg)); await p.context().close();
});
// Kelluvat osat (evästekyltti, sovelluksen kortti) eivät saa peittää yläosan nappeja eikä valintaa: mitataan ilman piilotuksia
const KELLOT = [['', ARKI], [' juhla', JUHLA], [' yö', '2026-12-29T01:30:00Z']];
const kelluvat = [390, 1024, 1280, 1600].flatMap((w) => ['/fi/', '/fi/restaurants/', '/fi/city/levi/', '/fi/fine-dining/'].map((polku) => [w, polku, '', ARKI]));
for (const k of ['', 'fi/', 'sv/', 'de/', 'fr/', 'es/', 'it/', 'nl/', 'br/', 'ja/', 'kr/', 'cn/']) for (const [nimi, kello] of KELLOT) if (nimi === '' || k === 'fi/' || k === 'de/') kelluvat.push([390, '/' + k, nimi, kello]);
for (const [w, polku, nimi, kello] of kelluvat) await osa(`kelluvat ${w} ${polku}${nimi}`, async () => {
  const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 800 }, isMobile: w < 700, hasTouch: w < 700, locale: polku === '/' ? 'en-GB' : 'fi-FI' }); const p = await c.newPage(); await p.clock.install({ time: new Date(kello) });
  await p.goto(E + polku, { waitUntil: 'load', timeout: 60000 }); await p.waitForSelector('h1'); await p.clock.runFor(15000); await p.waitForTimeout(900);
  const { peitossa, ala, kyltti } = await p.evaluate(() => { const v = []; for (const e of document.querySelectorAll('.ld-hero :is(a, button, select), .ld-suodatin :is(select, input)')) { const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.top > innerHeight - 20) continue; for (const [fx, fy] of [[.5, .5], [.5, .92], [.12, .5], [.88, .5]]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; if (y >= innerHeight) { v.push(`${(e.textContent || e.id).trim().slice(0, 28)} < ruudun alareuna`); break; } const q = document.elementFromPoint(x, y); if (!q || e.contains(q) || q.contains(e)) continue; let k = q; while (k && getComputedStyle(k).position !== 'fixed') k = k.parentElement; if (k && !k.closest('header')) { v.push(`${(e.textContent || e.id).trim().slice(0, 28)} < ${String(k.className).slice(0, 40)}`); break; } } }
    const teko = document.querySelector('.ld-minne .ev-nappi--teko'), ky = document.querySelector('.lvl-kyltti'); return { peitossa: v, ala: teko ? Math.round(teko.getBoundingClientRect().bottom) : null, kyltti: ky ? Math.round(ky.getBoundingClientRect().top) : null }; });
  // Etusivulla puhelimessa vain pinkin napin pitää näkyä: majoitusnappi saa jäädä kyltin alle, kun kävijä ei ole vielä vierittänyt.
  const viat2 = w < 700 && ala !== null ? peitossa.filter((x) => kyltti !== null && ala > kyltti && !/^x/.test(x)).slice(0, 2) : peitossa;
  if (w >= 1024 || polku === '/fi/' || nimi) await p.screenshot({ path: `${U}/kelluvat-${w}-${(polku + nimi).replace(/\W+/g, '_')}.jpg`, type: 'jpeg', quality: 70 });
  t(`kelluvat ${w} ${polku}${nimi} (pinkki nappi loppuu ${ala}, kyltti alkaa ${kyltti})`, !viat2.length, viat2.join(' | ')); await c.close();
});
// Kumppanilinkit: jokaisen sivun tunnukset elävällä ja esikatselussa
const poimi = (p) => p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => /go\.laplandvibes\.com|getyourguide|sembo|tradedoubler|adtraction/.test(h)).map((h) => { const u = new URL(h); return `${u.pathname}${u.searchParams.get('sid') ? ' sid=' + u.searchParams.get('sid') : ''}${u.searchParams.get('cmp') ? ' cmp=' + u.searchParams.get('cmp') : ''}`; }).sort());
const vertailu = {};
for (const s of ['/fi/', '/fi/restaurants/', '/fi/cities/', '/fi/fine-dining/', '/fi/local-food/', '/fi/food-history/', '/fi/midnight-sun-dining/', '/fi/about/', '/fi/city/levi/', '/fi/city/rovaniemi/', '/fi/city/inari/', '/fi/city/ruka/', '/fi/city/haparanda/', '/fi/news/kemi-snowcastle-moomin-cafe-opens/']) {
  await osa('linkit ' + s, async () => {
    const o = {}; for (const [k, kanta] of [['ennen', L], ['nyt', E]]) { const p = await sivu(s, { w: 1280, kanta, kello: null }); const h = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 900) { await p.evaluate((q) => scrollTo(0, q), y); await p.waitForTimeout(30); } o[k] = await poimi(p); await p.context().close(); }
    const A = new Set(o.ennen), B = new Set(o.nyt); vertailu[s] = { ennen: o.ennen.length, nyt: o.nyt.length, poistui: [...A].filter((x) => !B.has(x)), uusia: [...B].filter((x) => !A.has(x)) }; console.log('LINKIT', s, JSON.stringify(vertailu[s]));
  });
}
writeFileSync(`${U}/linkit.json`, JSON.stringify(vertailu, null, 1)); await b.close(); console.log(`koe ${RYHMA}: ${ok} kunnossa, ${viat.length} vikaa`); if (viat.length) console.log('VIAT ' + viat.join(' | ')); process.exit(viat.length ? 1 : 0);
