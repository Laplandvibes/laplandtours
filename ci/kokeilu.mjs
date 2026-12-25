// Visitor trial on the preview: real clicks, no real submissions (the newsletter request is intercepted).
// node kokeilu.mjs <base> <live base> <out dir> [only]
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [B, LIVE, OUT, ONLY = ''] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const selain = await chromium.launch({ channel: 'chrome' });
const tulos = [];
const kirjaa = (koe, ok, tieto = '') => { tulos.push({ koe, ok, tieto }); console.log(`${ok ? 'OK  ' : 'VIKA'} ${koe}${tieto ? ' | ' + String(tieto).slice(0, 420) : ''}`); };
const SIVUT = ['/', '/cities/', '/city/rovaniemi/', '/city/levi/', '/city/pyha-luosto/', '/city/oulu/', '/nightclubs/', '/aurora-bars/', '/events/', '/new-year/', '/photography/', '/summer-nights/', '/tips/', '/privacy/', '/terms/', '/cookie-policy/'];
const fi = (p) => B + '/fi' + (p === '/' ? '/' : p);
async function uusi(leveys = 390, lisa = {}) {
  const ctx = await selain.newContext({ viewport: { width: leveys, height: leveys < 700 ? 844 : 800 }, isMobile: leveys < 700, hasTouch: leveys < 700, deviceScaleFactor: leveys < 700 ? 2 : 1, locale: 'fi-FI', timezoneId: 'Europe/Helsinki', ...lisa });
  const s = await ctx.newPage(); s.virheet = []; s.on('pageerror', (e) => s.virheet.push(String(e).slice(0, 160)));
  s.epaonnistui = []; s.on('requestfailed', (r) => s.epaonnistui.push(r.url().slice(0, 140) + ' ' + (r.failure()?.errorText ?? '')));
  s.on('response', (r) => { if (r.status() >= 400) s.epaonnistui.push(r.status() + ' ' + r.url().slice(0, 140)); });
  return [ctx, s];
}
const valmis = async (s) => { await s.waitForSelector('h1', { timeout: 20000 }); await s.waitForTimeout(500); };
const PIILO = '[class*="lv-cb"],.lvn:not(.lvn-kiintea),[class*="nudge"],.lvl-kyltti,[data-lv-overlay]{display:none!important}';

const kokeet = {
  async kuvat() {
    // Scrolls like a person and checks that every picture in view really loads
    for (const w of [390, 1280]) for (const p of SIVUT) {
      const [ctx, s] = await uusi(w); await s.goto(fi(p), { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
      const h = await s.evaluate(() => document.documentElement.scrollHeight); const viat = new Map(); const nahty = new Set();
      for (let y = 0; y < h; y += 420) {
        await s.evaluate((q) => scrollTo(0, q), y); await s.waitForTimeout(120);
        const kesken = () => s.evaluate(() => [...document.querySelectorAll('main img, footer img')].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight; }).map((i) => ({ u: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0, alt: i.alt.slice(0, 40), l: i.loading })));
        let lista = []; for (let k = 0; k < 25; k++) { lista = await kesken(); if (lista.every((x) => x.ok)) break; await s.waitForTimeout(160); }
        for (const x of lista) { nahty.add(x.u); if (!x.ok) viat.set(x.u || x.alt, x); else viat.delete(x.u); }
      }
      kirjaa(`kuvat ${w} ${p}`, viat.size === 0 && !s.virheet.length, `${nahty.size} kuvaa${viat.size ? ', ei latautunut: ' + JSON.stringify([...viat.values()]) : ''}${s.virheet.length ? ' virheet ' + s.virheet.join('; ') : ''}${s.epaonnistui.filter((x) => x.includes(new URL(B).host)).length ? ' pyynnöt ' + s.epaonnistui.filter((x) => x.includes(new URL(B).host)).slice(0, 4).join('; ') : ''}`);
      await ctx.close();
    }
  },
  async ilta() {
    for (const w of [390, 1280]) {
      const [ctx, s] = await uusi(w); await s.goto(fi('/'), { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
      const napit = s.locator('.yo-paikat button'); const n = await napit.count(); const rivit = new Set(); const nimet = [];
      for (let i = 0; i < n; i++) {
        await napit.nth(i).click(); await s.waitForTimeout(120);
        const t = await s.evaluate(() => ({ paikka: document.querySelector('.yo-paikat [aria-pressed="true"]')?.textContent, rivit: [...document.querySelectorAll('.yo-rivit li')].map((l) => l.innerText.replace(/\s+/g, ' ').trim()), muut: document.querySelector('.yo-muut')?.innerText.replace(/\s+/g, ' ') ?? '', linkki: document.querySelector('.yo-ilta-ala a')?.getAttribute('href'), luku: document.querySelector('.yo-kello')?.innerText.replace(/\s+/g, ' ') }));
        nimet.push(t.paikka); rivit.add(JSON.stringify(t.rivit) + t.muut); if (w === 390) console.log('     ', JSON.stringify(t));
      }
      kirjaa(`iltakortti ${w}: jokainen paikkakunta antaa oman listan`, n >= 8 && rivit.size === n, `${n} paikkakuntaa: ${nimet.join(', ')}`);
      await s.locator('.yo-paikat button', { hasText: 'Oulu' }).first().click();
      const liuku = s.locator('.yo-liuku input'); const luku = () => s.evaluate(() => document.querySelector('.yo-kello')?.innerText.replace(/\s+/g, ' '));
      const arvot = []; for (const v of ['1080', '1320', '1560', '1680', '1800']) { await liuku.evaluate((e, a) => { const f = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; f.call(e, a); e.dispatchEvent(new Event('input', { bubbles: true })); }, v); await s.waitForTimeout(80); arvot.push(await luku()); }
      kirjaa(`iltakortti ${w}: liukusäädin muuttaa kelloa ja lukua`, new Set(arvot).size === 5, arvot.join(' / '));
      await liuku.focus(); const a = await luku(); await s.keyboard.press('ArrowLeft'); await s.waitForTimeout(80); const b = await luku(); kirjaa(`iltakortti ${w}: nuolinäppäin siirtää 15 minuuttia`, a !== b, `${a} -> ${b}`);
      const laatikko = await liuku.boundingBox(); await s.mouse.click(laatikko.x + laatikko.width * 0.5, laatikko.y + laatikko.height / 2); await s.waitForTimeout(100); kirjaa(`iltakortti ${w}: napautus janalla`, /^(23|0|24)/.test(await luku()), await luku());
      await s.screenshot({ path: `${OUT}/ilta-${w}.png` });
      // The chosen town survives a visit to a town page
      await s.locator('.yo-paikat button', { hasText: 'Levi' }).first().click(); await s.locator('.yo-ilta-ala a').click(); await s.waitForURL(/city\/levi/); await valmis(s);
      const h1 = await s.locator('h1').innerText(); await s.goBack(); await valmis(s); const palattu = await s.locator('.yo-paikat [aria-pressed="true"]').innerText();
      kirjaa(`iltakortti ${w}: linkki vie Levin sivulle ja paluu säilyttää valinnan`, /Levi/.test(h1) && palattu === 'Levi', `${h1} -> ${palattu}`);
      await ctx.close();
    }
    // Evening, night and holidays with a fixed clock
    for (const [nimi, aika] of [['pe 25.12. klo 21', '2026-12-25T21:00:00+02:00'], ['la 26.12. klo 01', '2026-12-26T01:00:00+02:00'], ['to 31.12. klo 23', '2026-12-31T23:00:00+02:00'], ['pe 1.1. klo 20', '2027-01-01T20:00:00+02:00'], ['la 2.1. klo 22', '2027-01-02T22:00:00+02:00'], ['ma 4.1. klo 12', '2027-01-04T12:00:00+02:00']]) {
      const [ctx, s] = await uusi(390); await s.clock.setFixedTime(new Date(aika)); await s.goto(fi('/'), { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
      const lue = () => s.evaluate(() => ({ pvm: document.querySelector('.yo-ilta-yla p')?.textContent, luku: document.querySelector('.yo-kello')?.innerText.replace(/\s+/g, ' '), rivit: [...document.querySelectorAll('.yo-rivit li')].map((l) => l.innerText.replace(/\s+/g, ' ').trim()) }));
      const ulos = []; for (const paikka of ['Rovaniemi', 'Levi', 'Oulu']) { const p = s.locator('.yo-paikat button', { hasText: paikka }).first(); if (await p.count()) { await p.click(); await s.waitForTimeout(80); ulos.push(paikka + ' ' + JSON.stringify(await lue())); } }
      const kaikki = ulos.join(' '); const pyha = /25\.12|1\.1\./.test(kaikki);
      kirjaa(`iltakortti, kello ${nimi}`, pyha ? /[Jj]uhlapyh/.test(kaikki) : !/[Jj]uhlapyh/.test(kaikki), kaikki); await s.locator('.yo-ilta').screenshot({ path: `${OUT}/ilta-kello-${aika.slice(0, 13)}.png` }); await ctx.close();
    }
  },
  async haku() {
    for (const w of [390, 1280]) {
      const [ctx, s] = await uusi(w); await s.addInitScript(() => { window.__avatut = []; window.open = (u) => { window.__avatut.push(u); return null; }; });
      await s.goto(fi('/'), { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
      const lomake = s.locator('form:has(.yo-haku-valilehdet)'); await lomake.scrollIntoViewIfNeeded();
      const viimeisin = () => s.evaluate(() => window.__avatut.at(-1));
      const kentat = () => lomake.evaluate((f) => [...f.querySelectorAll('input,select')].map((e) => `${f.querySelector(`label[for="${CSS.escape(e.id)}"]`)?.textContent}=${e.value}`));
      const alku = await kentat(); await lomake.locator('input:not([type=date])').first().fill('Rovaniemi'); await lomake.locator('select').first().selectOption('3');
      const pvm = lomake.locator('input[type=date]'); await pvm.nth(0).fill('2027-02-10'); await s.waitForTimeout(80); const jalkeen = await pvm.nth(1).inputValue();
      kirjaa(`haku ${w}: lähtöpäivä siirtyy tulopäivän jälkeen`, jalkeen > '2027-02-10', `tulo 2027-02-10, lähtö ${jalkeen}`);
      await pvm.nth(1).fill('2027-02-14'); await lomake.locator('button[type=submit]').click(); const h = await viimeisin();
      kirjaa(`haku ${w}: majoitus`, /Rovaniemi/.test(h ?? '') && /2027-02-10/.test(h) && /2027-02-14/.test(h) && /adults=3/.test(h), `${alku.join(', ')} -> ${h}`);
      await lomake.locator('.yo-haku-valilehdet button').nth(1).click(); const lento = await kentat(); await lomake.locator('button[type=submit]').click(); kirjaa(`haku ${w}: lennot`, /^https?:/.test((await viimeisin()) ?? ''), `${lento.join(', ')} -> ${await viimeisin()}`);
      await lomake.locator('.yo-haku-valilehdet button').nth(2).click(); const auto = await kentat(); await lomake.locator('button[type=submit]').click(); kirjaa(`haku ${w}: autot`, /RVN/.test((await viimeisin()) ?? ''), `${auto.join(', ')} -> ${await viimeisin()}`);
      await lomake.screenshot({ path: `${OUT}/haku-${w}.png` }); await ctx.close();
    }
  },
  async uutiskirje() {
    for (const [kieli, vaste, odotus] of [['fi', { ok: true }, 'kiitos'], ['de', { ok: true }, 'kiitos'], ['ja', { ok: true }, 'kiitos'], ['fi', { alreadySubscribed: true }, 'jo tilattu'], ['fi', null, 'virhe']]) {
      const [ctx, s] = await uusi(390); let lahetetty = null;
      await s.route('**/functions/v1/send-welcome-email', async (r) => { lahetetty = r.request().postDataJSON(); await r.fulfill(vaste ? { status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(vaste) } : { status: 500, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"error":"x"}' }); });
      await s.goto(`${B}/${kieli}/`, { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
      const k = s.locator('#newsletter'); await k.scrollIntoViewIfNeeded(); await k.locator('input[type=email]').fill('testi@example.com'); await k.locator('button[type=submit]').click(); await s.waitForTimeout(200); const ilman = lahetetty;
      await k.locator('input[type=checkbox]').check(); await k.locator('button[type=submit]').click(); await s.waitForTimeout(700);
      const t = await k.evaluate((e) => ({ tila: e.querySelector('[role=status]')?.innerText ?? '', virhe: e.querySelector('[role=alert]')?.innerText ?? '', osoite: e.querySelector('input[type=email]')?.value ?? '' }));
      const ok = ilman === null && lahetetty?.site === 'laplandnightlife' && (odotus === 'virhe' ? t.virhe && t.osoite === 'testi@example.com' : t.tila);
      kirjaa(`uutiskirje ${kieli} ${odotus}`, !!ok, JSON.stringify({ ...t, lahetetty: lahetetty && { site: lahetetty.site, source: lahetetty.source, language: lahetetty.language } })); await k.screenshot({ path: `${OUT}/uutiskirje-${kieli}-${odotus.replace(' ', '-')}.png` }); await ctx.close();
    }
  },
  async paluu() {
    for (const w of [390, 1280]) for (const [mista, valitsin] of [['/', 'a[href*="/city/muonio"]'], ['/cities/', 'main a[href*="/city/inari"]'], ['/city/levi/', 'main a[href*="/city/muonio"]'], ['/events/', 'a[href*="/new-year"]']]) {
      const [ctx, s] = await uusi(w); await s.goto(fi(mista), { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
      let l = s.locator(valitsin).locator('visible=true').first();
      if (!(await l.count())) { kirjaa(`takaisin ${w} ${mista}`, false, 'linkkiä ei löytynyt ' + valitsin); await ctx.close(); continue; }
      await l.scrollIntoViewIfNeeded(); await s.waitForTimeout(400); const y1 = await s.evaluate(() => scrollY); await l.click(); await s.waitForTimeout(900); const ylha = await s.evaluate(() => scrollY); const u2 = s.url();
      await s.goBack(); await s.waitForTimeout(1300); const y2 = await s.evaluate(() => scrollY); kirjaa(`takaisin ${w} ${mista}`, ylha < 5 && Math.abs(y1 - y2) < 60 && u2 !== fi(mista), `kohta ${y1} -> uusi sivu ${ylha} -> takaisin ${y2}`); await ctx.close();
    }
  },
  async valikot() {
    const [ctx, s] = await uusi(390); await s.goto(fi('/'), { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
    await s.locator('.yp-nappi[aria-expanded]').last().click(); await s.waitForTimeout(300); const nimet = await s.locator('nav.yp-peite a').allInnerTexts(); await s.screenshot({ path: `${OUT}/valikko-390.png` });
    kirjaa('puhelimen valikko aukeaa', nimet.length === 8, nimet.join(', ')); await s.locator('nav.yp-peite a', { hasText: 'Tapahtumat' }).click(); await s.waitForURL(/events/); await valmis(s); kirjaa('valikon linkki vie sivulle ja valikko sulkeutuu', (await s.locator('nav.yp-peite').count()) === 0, await s.locator('h1').innerText());
    await ctx.close();
    for (const w of [390, 1280]) {
      const [c2, q] = await uusi(w); await q.goto(fi('/city/levi/'), { waitUntil: 'load' }); await valmis(q); await q.addStyleTag({ content: PIILO });
      const kieli = q.locator('header button[aria-haspopup], header button[aria-expanded]').filter({ has: q.locator('svg, img') });
      const n = await kieli.count(); const nimia = []; for (let i = 0; i < n; i++) nimia.push(await kieli.nth(i).getAttribute('aria-label') ?? (await kieli.nth(i).innerText()).slice(0, 20)); console.log('      napit', w, JSON.stringify(nimia));
      let vaihtui = false; for (let i = 0; i < n && !vaihtui; i++) { if (!(await kieli.nth(i).isVisible())) continue; await kieli.nth(i).click(); await q.waitForTimeout(350); const de = q.locator('a[href*="/de/city/levi"], a[hreflang="de"], button:has-text("Deutsch"), a:has-text("Deutsch")').locator('visible=true').first(); if (await de.count()) { await q.screenshot({ path: `${OUT}/kielivalikko-${w}.png` }); await de.click(); await q.waitForTimeout(1500); vaihtui = true; } else { await q.screenshot({ path: `${OUT}/verkostovalikko-${w}.png` }); await q.keyboard.press('Escape'); await q.waitForTimeout(200); } }
      kirjaa(`kielen vaihto ${w}`, vaihtui && /\/de\/city\/levi/.test(q.url()) && (await q.evaluate(() => document.documentElement.lang)) === 'de', `${q.url()} ${await q.locator('h1').innerText()}`); await c2.close();
    }
  },
  async evasteet() {
    for (const w of [390, 1280]) {
      const [ctx, s] = await uusi(w); await s.goto(fi('/'), { waitUntil: 'load' }); await valmis(s); await s.waitForTimeout(2500);
      const lippu = s.locator('[class*="lv-cb"]').locator('visible=true').first(); const nakyy = await lippu.count(); await s.screenshot({ path: `${OUT}/evasteet-${w}.png` });
      if (!nakyy) { kirjaa(`evästelippu ${w}`, false, 'ei näkynyt'); await ctx.close(); continue; }
      const napit = await s.locator('[class*="lv-cb"] button').locator('visible=true').allInnerTexts(); await s.locator('[class*="lv-cb"] button').locator('visible=true').first().click(); await s.waitForTimeout(700);
      const pois = await s.locator('[class*="lv-cb"] button').locator('visible=true').count(); await s.reload({ waitUntil: 'load' }); await valmis(s); await s.waitForTimeout(2500); const uudestaan = await s.locator('[class*="lv-cb"] button').locator('visible=true').count();
      kirjaa(`evästelippu ${w}: valinta sulkee ja muistetaan`, uudestaan === 0, `napit ${napit.join(' | ')}, valinnan jälkeen näkyvissä ${pois}, uudelleenlatauksen jälkeen ${uudestaan}`); await ctx.close();
    }
  },
  async avattavat() {
    const [ctx, s] = await uusi(390); await s.goto(fi('/'), { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO });
    const k = s.locator('.sk-ukk details'); const n = await k.count(); let ok = n > 0; for (let i = 0; i < n; i++) { const e = k.nth(i); const auki = await e.evaluate((x) => x.open); await e.locator('summary').click(); await s.waitForTimeout(80); if ((await e.evaluate((x) => x.open)) === auki) ok = false; }
    kirjaa('kysymykset avautuvat ja sulkeutuvat', ok, `${n} kysymystä`); await ctx.close();
    const [c2, q] = await uusi(390); await q.goto(fi('/new-year/'), { waitUntil: 'load' }); await valmis(q); await q.addStyleTag({ content: PIILO });
    const d = q.locator('main details'); const m = await d.count(); let auki = 0; for (let i = 0; i < m; i++) { const e = d.nth(i); if (await e.evaluate((x) => x.open)) { auki++; continue; } await e.locator('summary').click(); await q.waitForTimeout(40); if (await e.evaluate((x) => x.open)) auki++; }
    kirjaa('uudenvuoden kortit avautuvat puhelimella', m > 15 && auki === m, `${auki}/${m}`); await q.screenshot({ path: `${OUT}/uusivuosi-kaikki-auki-390.jpg`, fullPage: true, type: 'jpeg', quality: 70, scale: 'css' }); await c2.close();
  },
  async tapahtumat() {
    const [ctx, s] = await uusi(1280); await s.goto(fi('/events/'), { waitUntil: 'load' }); await valmis(s);
    const t = await s.evaluate(() => ({ kuut: [...document.querySelectorAll('.yo-kuukausi h2')].map((h) => h.textContent), pvm: [...document.querySelectorAll('.yo-kuukausi .yo-pvm')].map((p) => p.textContent) }));
    const loppu = (x) => { const m = x.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/); return m ? new Date(+m[3], m[2] - 1, +m[1], 23, 59) : null; };
    const menneet = t.pvm.filter((x) => { const d = loppu(x); return !d || d < new Date(); }); kirjaa('kalenteri: ei menneitä tapahtumia, kuukaudet järjestyksessä', !menneet.length && t.kuut.length > 3, `${t.kuut.join(', ')} | ${t.pvm.length} tapahtumaa${menneet.length ? ' menneet ' + menneet : ''}`); await ctx.close();
    for (const [kello, nimi] of [['2027-03-28T12:00:00+03:00', 'maaliskuun lopussa'], ['2027-09-15T12:00:00+03:00', 'syyskuussa, kun kaikki on ohi']]) { const [c, q] = await uusi(390); await q.clock.setFixedTime(new Date(kello)); await q.goto(fi('/events/'), { waitUntil: 'load' }); await valmis(q); const k = await q.evaluate(() => ({ kuut: [...document.querySelectorAll('.yo-kuukausi h2')].map((h) => h.textContent), h1: document.querySelector('h1').innerText, pidetty: document.querySelectorAll('main details li').length })); kirjaa(`kalenteri ${nimi}`, !!k.h1, JSON.stringify(k)); await q.goto(fi('/'), { waitUntil: 'load' }); await valmis(q); kirjaa(`etusivu ${nimi}`, !q.virheet.length, JSON.stringify({ tapahtumakortteja: await q.locator('.yo-pvm').count(), virheet: q.virheet })); await c.close(); }
  },
  async virhesivu() {
    const [ctx, s] = await uusi(390); const r = await s.goto(fi('/ei-ole-tallaista/'), { waitUntil: 'load' }); await valmis(s); const h = await s.locator('h1').innerText(); await s.addStyleTag({ content: PIILO });
    const koti = s.locator('main a[href="/fi"], main a[href="/fi/"]').first(); const on = await koti.count(); if (on) { await koti.click(); await s.waitForTimeout(900); } kirjaa('virhesivu', r.status() === 404 && on > 0 && /yöelämä/i.test(await s.locator('h1').innerText()), `tila ${r.status()}, ${h} -> ${await s.locator('h1').innerText()}`); await ctx.close();
  },
  async kumppanit() {
    // Every partner link and ad place of the live page is still there (partner and sid)
    const keraa = async (osoite) => { const [ctx, s] = await uusi(1280); await s.goto(osoite, { waitUntil: 'load' }); await valmis(s); await s.addStyleTag({ content: PIILO }); const h = await s.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 700) { await s.evaluate((q) => scrollTo(0, q), y); await s.waitForTimeout(90); } await s.waitForTimeout(1200);
      const l = await s.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => ({ h: a.href, rel: a.rel, t: a.target, u: a.getAttribute('data-umami-event') })).filter((a) => /go\.laplandvibes\.com|getyourguide|trip\.com|ticketmaster|airalo|makia|expedia|booking\.com/i.test(a.h))); const maa = await s.evaluate(() => [...document.querySelectorAll('[data-ad-slot],[data-lv-ad],[data-partner],ins,iframe[src*="getyourguide"],[data-gyg-widget]')].map((e) => e.tagName + ' ' + (e.getAttribute('data-ad-slot') || e.getAttribute('data-lv-ad') || e.getAttribute('data-partner') || e.getAttribute('data-gyg-widget') || e.src || ''))); await ctx.close(); return { l, maa }; };
    const avain = (h) => { const u = new URL(h); return u.host.replace('www.', '') + u.pathname.replace(/\/$/, '') + ' ' + (u.searchParams.get('sid') ?? u.searchParams.get('cmp') ?? ''); };
    for (const p of SIVUT) { const [e, n] = [await keraa(LIVE + '/fi' + p), await keraa(fi(p))]; const E = new Set(e.l.map((x) => avain(x.h))), N = new Set(n.l.map((x) => avain(x.h)));
      const puuttuu = [...E].filter((x) => !N.has(x)), uudet = [...N].filter((x) => !E.has(x)); const rel = n.l.filter((x) => !/sponsored/.test(x.rel)).map((x) => avain(x.h)); const maaP = e.maa.filter((x) => !n.maa.includes(x));
      kirjaa(`kumppanilinkit ${p}`, puuttuu.length === 0 && rel.length === 0, JSON.stringify({ ennen: E.size, nyt: N.size, puuttuu, uudet, ilmanSponsored: rel, paikatEnnen: e.maa.length, paikatNyt: n.maa.length, paikkojaPuuttuu: maaP })); }
  },
  async linkit() {
    const osoitteet = new Map(); for (const k of ['fi', 'ja']) for (const p of SIVUT) { const [ctx, s] = await uusi(1280); await s.goto(`${B}/${k}${p}`, { waitUntil: 'load' }); await valmis(s); for (const h of await s.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href))) if (/^https?:/.test(h)) { const u = h.split('#')[0]; if (!osoitteet.has(u)) osoitteet.set(u, `${k}${p}`); } await ctx.close(); }
    const ctx = await selain.newContext({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' }); const jono = [...osoitteet].filter(([u]) => !/go\.laplandvibes|getyourguide|trip\.com|ticketmaster|google\.|instagram|facebook|tiktok|youtube|pinterest|x\.com|airalo/.test(u)); const viat = [];
    const tarkista = async ([u, mista]) => { for (let k = 0; k < 2; k++) { try { const r = await ctx.request.get(u, { maxRedirects: 5, timeout: 20000 }); if (r.status() < 400) return; if (k) viat.push(`${r.status()} ${u} (${mista})`); } catch (e) { if (k) viat.push(`virhe ${u} (${mista}) ${String(e).slice(0, 60)}`); } } };
    await Promise.all(Array.from({ length: 8 }, async () => { while (jono.length) await tarkista(jono.shift()); })); kirjaa('linkit vastaavat', viat.filter((x) => x.includes(new URL(B).host) || x.includes('lapland')).length === 0, `${osoitteet.size} osoitetta, viat: ${viat.join(' ; ') || 'ei'}`); writeFileSync(`${OUT}/linkit.json`, JSON.stringify({ viat, osoitteet: [...osoitteet.keys()] }, null, 1)); await ctx.close();
  },
};
const lista = ONLY ? ONLY.split(',') : Object.keys(kokeet);
for (const k of lista) { console.log('--- ' + k); try { await kokeet[k](); } catch (e) { kirjaa(k + ' keskeytyi', false, String(e).slice(0, 300)); } }
await selain.close(); writeFileSync(`${OUT}/kokeilu-${lista.join('-').slice(0, 60)}.json`, JSON.stringify(tulos, null, 1)); const v = tulos.filter((x) => !x.ok).length; console.log(`${tulos.length - v}/${tulos.length} läpi`); process.exit(v ? 1 : 0);
