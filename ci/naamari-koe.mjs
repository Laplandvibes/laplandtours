// Naamarisivun kävijäkoe esikatselussa: lataus, ei kehotteita eikä mainoslinkkejä, lyhyt osoite, valikko, etusivun linkki, kuvat ja vieritys.
import { chromium } from 'playwright-core';
import { statSync, readFileSync } from 'node:fs';
const U = 'https://naamarit.laplandkids.pages.dev', osa = process.argv[2], W = Number(osa) || 390;
const b = await chromium.launch({ channel: 'chrome' }); let ok = 0, viat = 0;
const t = (nimi, ehto, lisa = '') => { ehto ? ok++ : viat++; console.log(ehto ? 'OK  ' : 'VIKA', osa, nimi, lisa); };
const c = await b.newContext({ viewport: { width: W, height: W < 500 ? 844 : W > 2000 ? 1270 : 800 }, acceptDownloads: true }); const p = await c.newPage();
// Ajastimet nopeutetaan, jotta uutiskirje (60 s) ja sovelluskortti (45 s) ehtisivät varmasti näkyä, jos ne olisivat sivulla.
await p.addInitScript(() => { if (!/animal-masks|age-guide/.test(location.pathname)) return; const o = setTimeout; window.setTimeout = (f, ms, ...a) => o(f, ms >= 20000 ? 1200 : ms, ...a); });
if (osa === 'kielet') {
  for (const k of ['', '/fi', '/sv', '/de', '/es', '/fr', '/it', '/nl', '/br', '/ja', '/kr', '/cn']) {
    const r = await p.goto(`${U}${k}/animal-masks/`, { waitUntil: 'load' }); await p.waitForSelector('.lk-naamarit li');
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } }); await p.waitForTimeout(700);
    const x = await p.evaluate(() => ({ h1: document.querySelectorAll('h1').length, t: document.title, k: document.querySelector('meta[name=description]')?.content.length, n: document.querySelectorAll('.lk-naamarit a[download]').length, rikki: [...document.querySelectorAll('main img')].filter((i) => !i.naturalWidth).length, yli: document.documentElement.scrollWidth - innerWidth, og: document.querySelector('meta[property="og:image"]')?.content, hl: document.querySelectorAll('link[hreflang]').length, can: document.querySelector('link[rel=canonical]')?.href }));
    t(`${k || '/en'}`, r.status() === 200 && x.h1 === 1 && x.n === 6 && !x.rikki && x.yli <= 0 && /animal-masks/.test(x.og ?? '') && x.can === `https://laplandkids.com${k}/animal-masks/`, JSON.stringify(x));
  }
} else {
  await p.goto(`${U}/fi/`, { waitUntil: 'load' }); const eva = p.getByRole('button', { name: /^Vain välttämättömät/i }).first(); await eva.waitFor({ timeout: 15000 }); await eva.click();
  await p.locator('.lk-naamariosio a').click(); await p.waitForURL('**/fi/animal-masks/**'); await p.waitForSelector('.lk-naamarisivu h1'); await p.waitForTimeout(400); const yl = await p.evaluate(() => scrollY); t('etusivun linkki', (await p.locator('h1').innerText()).replace(/\u00a0/g, ' ') === 'Tee oma naamari' && yl === 0, `ylhäällä ${yl}`);
  await p.getByRole('link', { name: 'Valitse naamari' }).click(); await p.waitForTimeout(900); const y = await p.evaluate(() => document.querySelector('#masks').getBoundingClientRect().top); t('nappi vie naamareihin', y > -60 && y < 220, `${Math.round(y)} px`);
  for (const n of ['Tuisku', 'Utu', 'Otso', 'Halla', 'Kaamos', 'Viima']) { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.getByRole('link', { name: `Lataa naamari, ${n}` }).click()]); const f = await d.path(); t(`lataus ${n}`, readFileSync(f).subarray(0, 4).toString() === '%PDF' && statSync(f).size > 5e5, `${d.suggestedFilename()} ${Math.round(statSync(f).size / 1024)} kt`); }
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(800); const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let i = 0; i < H / 300; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(90); } await p.waitForTimeout(6000); await p.mouse.move(200, 5); await p.waitForTimeout(3000);
  const x = await p.evaluate(() => ({ kortti: document.querySelectorAll('.lvn, .lvap').length, ikkuna: document.querySelectorAll('[role=dialog][aria-modal=true]').length, sahkoposti: document.querySelectorAll('input[type=email]').length, mainos: document.querySelectorAll('main a[rel*=sponsored], main a[href*="go.laplandvibes"]').length, ulos: [...document.querySelectorAll('main a')].filter((a) => new URL(a.href).origin !== location.origin).length, yli: document.documentElement.scrollWidth - innerWidth })); await p.screenshot({ path: `naamari-${osa}.png`, fullPage: true }); t('ei kehotteita, sähköpostia eikä mainoksia', Object.values(x).every((v) => v <= 0), JSON.stringify(x));
  const r = await p.goto(`${U}/fi/naamarit/`); t('lyhyt osoite', r.status() === 200 && p.url() === `${U}/fi/animal-masks/`, p.url()); await p.waitForSelector('h1');
  if (W < 1280) await p.getByRole('button', { name: 'Valikko' }).click(); else await p.getByRole('button', { name: 'Aktiviteetit' }).click(); t('valikossa', await p.locator('header a', { hasText: 'Eläinnaamarit' }).first().isVisible());
  await p.goto(`${U}/fi/age-guide/`, { waitUntil: 'load' }); await p.waitForSelector('h1'); for (let i = 0; i < 45; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(80); } await p.waitForTimeout(5000); t('muualla kehotteet toimivat yhä', await p.evaluate(() => document.querySelectorAll('.lvn, [role=dialog][aria-modal=true]').length) > 0);
}
await b.close(); console.log(`koe ${osa}: ${ok} kunnossa, ${viat} vikaa`);
