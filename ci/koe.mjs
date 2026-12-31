// Vastausaikalupaukset: node koe.mjs <-> <-> <leveys> <ulos>
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [, , W, OUT] = process.argv.slice(2); const w = +W; mkdirSync(OUT, { recursive: true });
const T = process.argv[2]; const V = ['/', '/private-inquiry/', '/contact/']; const ST = ['/', '/about/', '/editorial-policy/']; const SIV = T === 'elava' ? { stays: ['https://laplandstays.com', 'https://laplandstays.com', ST] } : { stays: ['https://laplandstays.com', 'https://vastaus.laplandstays.pages.dev', ST], villas: ['https://laplandluxuryvillas.com', 'https://laplandluxuryvillas.com', V] };
const K = ['', 'fi', 'de', 'ja', 'es', 'br', 'cn', 'kr', 'fr', 'it', 'nl', 'sv'];
const VANHA = /reply the same day|within one working day|within a few days|yleensä samana päivänä|yhden työpäivän kuluessa|muutaman päivän sisällä|meist am selben Tag|eines Werktags|weniger Tage|oftast samma dag|en arbetsdag|inom några dagar|meestal dezelfde dag|één werkdag|enkele dagen|généralement le jour même|un jour ouvré|sous quelques jours|responder el mismo día|un día laborable|en unos días|in giornata\.|un giorno lavorativo|entro pochi giorni|responder no mesmo dia|um dia útil|em poucos dias|当日中にお返事|1営業日|数日以内に返信|당일에 답변|영업일|며칠 내로|通常當天回覆|一个工作日内|几天内回复|samana päivänä ja muut|1[–-]3 (päiv|days|Tag|dag|giorni|dias|días)|1 à 3 jours|1〜3日|1–3일|1–3天/;
const UUSI = /Vastaamme sähköpostilla|vastaamme sähköpostilla|Ehdotus sähköpostilla|Korjaamme virheet, kun huomaamme/;
const b = await chromium.launch({ channel: 'chrome' }); let n = 0, bad = 0; const jobs = [];
for (const [s, [e, u, ps]] of Object.entries(SIV)) for (const p of ps) for (const k of w === 390 || w === 1280 ? K : ['fi']) jobs.push([s, u, k, p, 'nyt'], ...(k === 'fi' && u !== e ? [[s, e, k, p, 'ennen']] : []));
async function one([s, base, k, p, tila]) {
  const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700, locale: k ? 'fi-FI' : 'en-US' }); const pg = await c.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(String(e).slice(0, 90)));
  const url = base + (k && '/' + k) + p;
  try {
    const r = await pg.goto(url, { waitUntil: 'load', timeout: 45000 }); await pg.waitForSelector('h1', { timeout: 20000 }); await pg.addStyleTag({ content: '[class*="lv-cb"],.lvl-kyltti,.lvn:not(.lvn-kiintea),.lv-nl-root,.yp,header.fixed,[class*="nudge"]{display:none!important}' });
    const h = await pg.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 800) { await pg.evaluate((q) => scrollTo(0, q), y); await pg.waitForTimeout(60); }
    const m = await pg.evaluate(() => ({ t: document.body.innerText + ' ' + (document.querySelector('meta[name=description]')?.content ?? ''), yli: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    const v = m.t.match(VANHA)?.[0] ?? null; const ok = tila === 'ennen' || (r.status() === 200 && !v && m.yli <= 0 && !errs.length); n++; if (!ok) bad++;
    console.log(ok ? 'OK  ' : 'VIKA', w, tila, s, (k || 'en') + p, r.status(), JSON.stringify({ vanha: v, yli: m.yli, errs }));
    if (k === 'fi') { const re = p === '/editorial-policy/' ? /Korjaamme (virheet, kun|väärän hinnan)/ : tila === 'ennen' ? VANHA : UUSI; const box = await pg.evaluate((src) => { const re = new RegExp(src); const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let x; while ((x = tw.nextNode())) if (re.test(x.data) && x.parentElement.getClientRects().length) { const q = x.parentElement; q.scrollIntoView({ block: 'center' }); return true; } return false; }, re.source); await pg.waitForTimeout(700); if (box) await pg.screenshot({ path: `${OUT}/${s}-${p.replace(/\W/g, '') || 'etusivu'}-${tila}-${w}.jpg`, type: 'jpeg', quality: 82 }); else console.log('koe ei lausetta', tila, s, p, w); }
  } catch (e) { n++; bad++; console.log('VIKA', w, tila, url, String(e).slice(0, 120)); }
  await c.close();
}
await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) await one(jobs.shift()); })); await b.close(); console.log(`${w}: ${n - bad}/${n} läpi`); process.exit(bad ? 1 : 0);
