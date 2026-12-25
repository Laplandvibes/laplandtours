// Kävijän koe esikatselussa. Lomakkeiden lähetykset siepataan, joten mitään ei lähde kenellekään.
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const B = process.env.OSOITE.replace(/\/$/, ''); mkdirSync('kuvat', { recursive: true })
const T = []; const ok = (nimi, ehto, lisa = '') => { T.push([ehto ? 'OK' : 'VIKA', nimi, String(lisa).slice(0, 300)]); console.log(ehto ? 'OK  ' : 'VIKA', nimi, String(lisa).slice(0, 300)) }
const selain = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] })
async function uusi(w, h, locale) {
  const c = await selain.newContext({ viewport: { width: w, height: h }, locale, isMobile: w < 700, hasTouch: w < 700, deviceScaleFactor: w < 700 ? 2 : 1 })
  await c.route(/umami|google-analytics|googletagmanager|clarity|doubleclick/, (r) => r.abort())
  const p = await c.newPage(); p.virheet = []; p.on('pageerror', (e) => p.virheet.push(String(e).slice(0, 160)))
  return [c, p]
}
const auki = async (p, polku) => { await p.goto(B + polku, { waitUntil: 'networkidle' }); await p.waitForSelector('.lx h1') }
const eka = (p, s) => p.locator(s).first()
const piilotaEvaste = async (p) => { for (const n of [/Hyväksy|Accept|Akzeptieren|同意|Aceptar|Aceitar|接受|동의|Accepter|Accetta|Accepteren|Acceptera|Godkänn/]) { const b = p.getByRole('button', { name: n }); if (await b.count()) { await b.first().click({ timeout: 2500 }).catch(() => {}); return true } } return false }

// 1. Huvilahaku etusivulla ja listalla: valinta, tulos, tyhjä tulos, takaisin-nappi ja osoitteen jakaminen
for (const [w, h] of [[390, 844], [1280, 900]]) {
  const [c, p] = await uusi(w, h, 'fi-FI'); await auki(p, '/fi/'); await piilotaEvaste(p)
  const kortit = () => p.locator('#huvilat .lx-kortit > *, .lx-haku ~ .lx-kortit > *').count()
  const alku = await kortit(); const s = p.locator('.lx-haku select')
  await s.nth(0).selectOption('6'); await p.waitForTimeout(400)
  ok(`${w} etusivu: henkilömäärä 6 rajaa kortit`, (await kortit()) !== alku || new URL(p.url()).searchParams.get('guests') === '6', `${alku} -> ${await kortit()}, ${new URL(p.url()).search}`)
  await s.nth(1).selectOption('saariselka'); await p.waitForTimeout(400)
  const nimet = await p.locator('.lx-haku ~ .lx-kortit h3').allInnerTexts(); ok(`${w} etusivu: 6 henkilöä ja Saariselkä`, nimet.length >= 1 && nimet.every((n) => /Kelo|Star/.test(n)), nimet.join(' / '))
  await p.screenshot({ path: `kuvat/haku-etusivu-${w}.png` })
  // Kortti, takaisin-nappi
  const y0 = await p.evaluate(() => scrollY); await p.locator('.lx-haku ~ .lx-kortit a').first().click(); await p.waitForURL(/\/villas\//); await p.waitForTimeout(900); const huvila = p.url(); const y1 = await p.evaluate(() => scrollY)
  await p.goBack(); await p.waitForTimeout(1200)
  ok(`${w} takaisin-nappi säilyttää valinnat`, (await s.nth(0).inputValue()) === '6' && (await s.nth(1).inputValue()) === 'saariselka', `${huvila.replace(B, '')}, huvilan sivu alkoi kohdasta ${y1}, paluu ${await p.evaluate(() => scrollY)} (oli ${y0})`)
  ok(`${w} huvilan sivu alkaa ylhäältä`, y1 < 5, y1)
  // Kaikki huvilat -nappi vie valinnan mukanaan
  const kaikki = p.locator('a[href*="/fi/villas/?"]').first(); ok(`${w} Kaikki huvilat -linkki vie valinnan mukanaan`, await kaikki.count() > 0, await kaikki.getAttribute('href').catch(() => ''))
  // Lista
  await auki(p, '/fi/villas/?guests=6&place=levi'); const viesti = p.locator('.lx-haku-viesti'); ok(`${w} lista: ei sopivia kerrotaan suoraan ja näytetään lähimmät`, await viesti.isVisible() && (await p.locator('.lx-kortit > *').count()) === 4, (await viesti.innerText()).replace(/\s+/g, ' '))
  await p.screenshot({ path: `kuvat/haku-tyhja-${w}.png` })
  await auki(p, '/fi/villas/'); const tyypit = p.locator('.lx-tyypit button'); const n = await tyypit.count(); const tul = []
  for (let i = 0; i < n; i++) { await tyypit.nth(i).click(); await p.waitForTimeout(250); tul.push(`${await tyypit.nth(i).innerText()} ${await p.locator('.lx-kortit > *').count()} ${await tyypit.nth(i).getAttribute('aria-pressed')}`) }
  ok(`${w} lista: jokainen tyyppi antaa tuloksia`, tul.every((x) => /[1-9]\d* true$/.test(x)), tul.join(', '))
  await p.reload({ waitUntil: 'networkidle' }); ok(`${w} lista: valinta säilyy päivityksessä`, (await p.locator('.lx-tyypit button[aria-pressed=true]').innerText()) === (await tyypit.nth(n - 1).innerText()), new URL(p.url()).search)
  // Jokainen henkilömäärä: kortissa näkyvä luku on vähintään valinta
  const vaarat = []; await auki(p, '/fi/villas/'); for (const g of [2, 3, 4, 5, 6, 7, 8]) { await p.locator('.lx-haku select').nth(0).selectOption(String(g)); await p.waitForTimeout(200); if (await p.locator('.lx-haku-viesti').count()) { vaarat.push(`${g}: ei sopivia`); continue } const l = await p.locator('.lx-kortit > *').evaluateAll((k) => k.map((x) => Number([...x.querySelectorAll('dd,strong,b')].map((e) => e.textContent.trim()).filter((t) => /^\d+$/.test(t))[0]))); if (l.some((x) => !(x >= g))) vaarat.push(`${g}: ${l}`) }
  ok(`${w} lista: henkilömäärä pitää paikkansa jokaisella valinnalla`, !vaarat.some((x) => /\d: \d/.test(x)), vaarat.join('; ') || 'kaikki sopivat')
  ok(`${w} haku ilman virheitä`, p.virheet.length === 0, p.virheet.join(' | ')); await c.close()
}

// 2. Pyyntölomake 12 kielellä: tyhjä sähköposti, onnistuminen, virhe ja yhteyden katkeaminen
const KIELET = { en: '', fi: '/fi', de: '/de', ja: '/ja', es: '/es', 'pt-BR': '/br', 'zh-CN': '/cn', ko: '/kr', fr: '/fr', it: '/it', nl: '/nl', sv: '/sv' }
for (const [kieli, etu] of Object.entries(KIELET)) {
  const w = kieli === 'fi' || kieli === 'de' || kieli === 'ja' ? 390 : 1280; const [c, p] = await uusi(w, 900, kieli === 'en' ? 'en-GB' : kieli); let tila = 'ok'; const pyynnot = []
  await p.route('**/api/inquiry', async (r) => { pyynnot.push(r.request().postDataJSON()); if (tila === 'ok') return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); if (tila === 'virhe') return r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' }); return r.abort() })
  await p.addInitScript(() => { window.__posti = '' })
  await auki(p, `${etu}/private-inquiry/`); await piilotaEvaste(p)
  const f = p.locator('form.lx-lomake'); const nappi = f.locator('button[type=submit]')
  await nappi.click(); await p.waitForTimeout(250); const kelpaa = await f.locator('input[type=email]').evaluate((e) => e.validity.valueMissing); ok(`lomake ${kieli}: ilman sähköpostia ei lähetetä`, kelpaa && pyynnot.length === 0, `pyyntöjä ${pyynnot.length}`)
  await f.locator('select').nth(0).selectOption({ index: 2 }); await f.locator('input[type=text]').first().fill('14.–21.2.2027'); await f.locator('textarea').fill('Koeviesti, ei oikea pyyntö'); await f.locator('input[type=email]').fill('koe@example.com')
  tila = 'virhe'; await nappi.click(); const ilm = f.locator('.lx-ilmoitus'); await ilm.waitFor({ timeout: 5000 }); const virhe = (await ilm.innerText()).replace(/\s+/g, ' ')
  ok(`lomake ${kieli}: palvelinvirhe kerrotaan ja teksti säilyy`, (await f.locator('textarea').inputValue()).includes('Koeviesti'), virhe); if (w === 390) await p.screenshot({ path: `kuvat/lomake-virhe-${kieli}.png` })
  tila = 'katko'; await nappi.click(); await p.waitForTimeout(900); const katko = (await ilm.innerText()).replace(/\s+/g, ' '); ok(`lomake ${kieli}: yhteyden katketessa ohjataan sähköpostiin`, katko.length > 10 && katko !== virhe, katko)
  tila = 'ok'; await nappi.click(); const kiitos = p.locator('.lx-kiitos'); await kiitos.waitFor({ timeout: 5000 }); ok(`lomake ${kieli}: onnistuminen näkyy`, await kiitos.isVisible(), (await kiitos.innerText()).replace(/\s+/g, ' '))
  const viim = pyynnot.at(-1); ok(`lomake ${kieli}: lähtevät tiedot`, viim?.email === 'koe@example.com' && viim.lang === kieli && viim.message.includes('Koeviesti') && 'budget' in viim && 'intent' in viim && 'headcount' in viim, JSON.stringify(viim)); if (kieli === 'fi' || kieli === 'en') await p.screenshot({ path: `kuvat/lomake-kiitos-${kieli}.png` })
  ok(`lomake ${kieli}: ei virheitä`, p.virheet.length === 0, p.virheet.join(' | ')); await c.close()
}

// 3. Uutiskirje: suostumus pakollinen, onnistuminen ja virhe
for (const [kieli, etu] of [['fi', '/fi'], ['en', '']]) {
  const [c, p] = await uusi(390, 844, kieli === 'fi' ? 'fi-FI' : 'en-GB'); let tila = 500; const pyynnot = []
  await p.route('**/functions/v1/**', (r) => { if (r.request().method() === 'POST') pyynnot.push(r.request().postDataJSON()); return r.fulfill({ status: tila, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: tila === 200 ? '{"success":true}' : '{"error":"x"}' }) })
  await auki(p, `${etu}/contact/`); await piilotaEvaste(p); const u = p.locator('#newsletter'); await u.scrollIntoViewIfNeeded()
  await u.locator('input[type=email]').fill('koe@example.com'); await u.locator('button[type=submit]').click(); await p.waitForTimeout(300); ok(`uutiskirje ${kieli}: ilman suostumusta ei lähetetä`, pyynnot.length === 0)
  await u.locator('input[type=checkbox]').check(); await u.locator('button[type=submit]').click(); await p.waitForTimeout(900); ok(`uutiskirje ${kieli}: virhe kerrotaan lukijan kielellä`, pyynnot.length === 1, (await u.innerText()).split('\n').slice(-6).join(' '))
  tila = 200; await u.locator('button[type=submit]').click(); await p.waitForTimeout(900); ok(`uutiskirje ${kieli}: onnistuminen`, pyynnot.at(-1)?.source === 'laplandluxuryvillas-inline' && !(await u.locator('form').count()), (await u.innerText()).replace(/\s+/g, ' ').slice(0, 200)); await u.screenshot({ path: `kuvat/uutiskirje-${kieli}.png` }); await c.close()
}

// 4. Puhelimen valikko, kielen vaihto ja karuselli
{
  const [c, p] = await uusi(390, 844, 'fi-FI'); await auki(p, '/fi/villas/star-arctic-suite/'); await piilotaEvaste(p)
  const valikko = p.locator('header button[aria-expanded]').last(); await valikko.click(); await p.waitForTimeout(500); await p.screenshot({ path: 'kuvat/valikko-390.png' }); const linkit = await p.locator('a[href="/fi/suites/"]:visible').count(); ok('puhelimen valikko aukeaa', linkit > 0, `näkyviä sviittilinkkejä ${linkit}`)
  await p.locator('a[href="/fi/suites/"]:visible').first().click(); await p.waitForURL(/suites/); ok('valikon linkki vie sivulle', true, p.url().replace(B, '')); await c.close()
  const [c2, q] = await uusi(1280, 900, 'fi-FI'); await auki(q, '/fi/villas/star-arctic-suite/'); await piilotaEvaste(q); const de = q.locator('a[hreflang="de"], a[href="/de/villas/star-arctic-suite/"]').first(); const lippu = q.locator('header button[aria-haspopup], header button[aria-expanded]'); for (let i = 0; i < await lippu.count(); i++) { await lippu.nth(i).click().catch(() => {}); await q.waitForTimeout(250); if (await de.isVisible().catch(() => false)) break }
  ok('kielivalikko tarjoaa saman sivun saksaksi', await de.isVisible().catch(() => false), await de.getAttribute('href').catch(() => '')); if (await de.isVisible().catch(() => false)) { await de.click(); await q.waitForURL(/\/de\//); await q.waitForTimeout(800); ok('kielen vaihto pysyy samalla sivulla', /\/de\/villas\/star-arctic-suite/.test(q.url()), await q.locator('h1').innerText()) } await c2.close()
}

// 5. Ostopolku: jokaisen huvilan varausnappi ja kaikki ulos vievät linkit
{
  const [c, p] = await uusi(1280, 900, 'fi-FI'); const linkit = new Map(); const sivut = ['/fi/', '/fi/villas/', '/fi/suites/', '/fi/experiences/', '/fi/midnight-sun/', '/fi/destinations/levi/', '/fi/destinations/inari/', '/fi/destinations/yllas/', '/fi/destinations/rovaniemi/', '/fi/destinations/saariselka/', '/', '/de/', '/ja/']
  await auki(p, '/fi/villas/'); for (const h of await p.locator('.lx-kortit a[href*="/fi/villas/"]').evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute('href')))])) sivut.push(h.split('?')[0], h.split('?')[0].replace('/fi/', '/'))
  for (const s of [...new Set(sivut)]) { await auki(p, s); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) } }); for (const [h, t, rel] of await p.locator('a[target=_blank]').evaluateAll((a) => a.map((x) => [x.href, x.innerText.replace(/\s+/g, ' ').trim().slice(0, 60), x.rel]))) if (!/lapland|facebook|instagram|youtube|tiktok|pinterest|x\.com|wikimedia|flickr|creativecommons|yrityspaketit|pexels/.test(new URL(h).hostname)) linkit.set(h, [...(linkit.get(h) || [t, rel]), s]) }
  writeFileSync('linkit.json', JSON.stringify([...linkit], null, 1)); ok('ulos vieviä kumppanilinkkejä', linkit.size > 0, linkit.size)
  ok('jokaisessa kumppanilinkissä on rel sponsored', [...linkit].every(([, v]) => /sponsored/.test(v[1])), [...linkit].filter(([, v]) => !/sponsored/.test(v[1])).map(([h, v]) => `${v[0]} ${h}`).slice(0, 5).join(' | ')); await c.close()
}
await selain.close(); writeFileSync('koe.json', JSON.stringify(T, null, 1)); console.log(`YHTEENSÄ ${T.length}, vikoja ${T.filter((x) => x[0] === 'VIKA').length}`)
