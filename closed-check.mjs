// Checks the closed version of this site. Every published address must answer 410 with one sentence and one plain link, without a redirect.
// node closed-check.mjs <worker.js> <sitemap.xml> [origin of a preview]   With a preview origin the same check runs over the network.
import { readFileSync } from 'node:fs';
const [WORKER, SITEMAP, PREVIEW] = process.argv.slice(2);
const addresses = [...new Set([...readFileSync(SITEMAP, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))];
const origin = new URL(addresses[0]).origin;
for (const p of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/images/x.webp', '/og.jpg', '/og/x.jpg', '/fi', '/fi/not-found/', '/index.html', '/privacy-policy/?a=1', '/%E3%81%82']) addresses.push(origin + p);
const PREFIXES = ['fi', 'de', 'ja', 'es', 'br', 'cn', 'kr', 'fr', 'it', 'nl', 'sv'];
const worker = PREVIEW ? null : await import('data:text/javascript;base64,' + Buffer.from(readFileSync(WORKER, 'utf8')).toString('base64'));
const env = { ASSETS: { fetch: async () => new Response('file', { status: 200 }) } };
const get = (u, method = 'GET') => (PREVIEW ? fetch(PREVIEW + u.slice(origin.length), { method, redirect: 'manual' }) : worker.default.fetch(new Request(u, { method }), env));
const targets = new Map(); let bad = 0;
const fail = (u, why) => { bad++; if (bad <= 10) console.log('FAIL', u, why); };
async function check(u) {
  const head = await get(u, 'HEAD'); if (head.status !== 410) fail(u, `HEAD ${head.status}`);
  const r = await get(u); if (r.status !== 410) return fail(u, r.status); if (r.headers.get('location')) fail(u, 'redirect');
  const t = await r.text(); const links = [...t.matchAll(/<a href="([^"]+)">/g)].map((m) => m[1]);
  if (links.length !== 1) return fail(u, `${links.length} links`);
  if ([...t.matchAll(/<p>.*?<\/p>/g)].length !== 1 || /\{link\}|undefined/.test(t)) fail(u, 'sentence');
  const first = new URL(u).pathname.split('/')[1]; const prefix = PREFIXES.includes(first) ? `/${first}/` : ''; const path = new URL(links[0]).pathname;
  if (prefix ? !path.startsWith(prefix) : PREFIXES.some((p) => path.startsWith(`/${p}/`))) fail(u, `language ${links[0]}`);
  targets.set(links[0], (targets.get(links[0]) || 0) + 1);
}
const queue = [...addresses]; await Promise.all(Array.from({ length: 12 }, async () => { while (queue.length) await check(queue.shift()).catch((e) => fail('network', e)); }));
for (const f of ['schibsted-grotesk-latin.woff2', 'laplandvibes.svg']) { const r = await get(`${origin}/_closed/${f}`); if (r.status !== 200) fail(f, r.status); }
if (process.env.LIST) console.log([...targets.keys()].sort().join('\n')); else for (const [k, n] of [...targets].sort()) if (!PREFIXES.slice(1).some((p) => k.includes(`/${p}/`))) console.log(String(n).padStart(4), k);
console.log(`${origin}: ${addresses.length} addresses, ${bad} failures`); process.exit(bad ? 1 : 0);
