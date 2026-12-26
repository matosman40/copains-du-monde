// Essai en conditions réelles : vrai tunnel Cloudflare et vrais services de langue
const L = 'http://127.0.0.1:8105', W = ms => new Promise(r => setTimeout(r, ms)), J = async (u, o) => (await fetch(u, o)).json(); let bad = 0; const say = (ok, n, x = '') => { console.log(ok ? 'OK  ' : 'KO  ', n, x); if (!ok) bad++; };
import fs from 'node:fs';
let a; for (let i = 0; i < 40; i++) { a = await J(L + '/api/access'); if (a.tunnel) break; await W(3000); } say(!!a.tunnel, 'tunnel ouvert', a.tunnel?.replace(/k=.*/, 'k=…') || a.tunnelError);
if (a.tunnel) {
  const U = new URL(a.tunnel); let r; for (let i = 0; i < 30; i++) { try { r = await fetch(U.origin + '/api/health'); if (r.ok) break; } catch { } await W(5000); } say(r?.ok, 'joignable depuis Internet');
  r = await fetch(U.origin + '/'); say(r.status === 403, 'refusé sans la clé', r.status); r = await fetch(a.tunnel); const ck = r.headers.get('set-cookie')?.split(';')[0]; say(r.status === 200 && /Copains du Monde/.test(await r.text()), 'ouvert avec la clé', r.headers.get('content-security-policy')?.slice(0, 30));
  const h = { cookie: ck, 'content-type': 'application/json' }, wav = fs.readFileSync('mot.wav').toString('base64'); let t = Date.now(); const e = await J(U.origin + '/api/ecoute', { method: 'POST', headers: h, body: JSON.stringify({ l: 'fr', wav, word: 'le lapin', others: ['le chat'] }) }); say(e.q >= 2, 'voix analysée à travers le tunnel', JSON.stringify(e) + ' ' + (Date.now() - t) + ' ms');
  for (const f of ['/x/vision_wasm_internal.wasm', '/x/visage.task']) { t = Date.now(); r = await fetch(U.origin + f, { headers: { cookie: ck } }); say(r.ok, f, (await r.arrayBuffer()).byteLength + ' octets, ' + (Date.now() - t) + ' ms, ' + r.headers.get('content-type')); }
  r = await fetch(L + '/lien', { redirect: 'manual' }); say(r.status === 302 && r.headers.get('location') === a.tunnel, '/lien mène au tunnel');
}
const lg = b => J(L + '/api/langue', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
for (const b of [{ op: 'tr', q: 'On se voit demain au marché', l: 'fr', to: 'id' }, { op: 'tr', q: 'Aku mau makan nasi goreng', l: 'id', to: 'fr' }, { op: 'tr', q: 'Bonjour', l: 'fr', to: 'es' }, { op: 'ex', q: 'kucing', l: 'id', to: 'fr' }, { op: 'ex', q: 'maison', l: 'fr', to: 'en' }, { op: 'def', q: 'kucing', l: 'id' }, { op: 'def', q: 'maison', l: 'fr' }, { op: 'fix', q: 'Il manges une pomme.', l: 'fr' }]) { const r = await lg(b); say(!r.error && (r.t || r.l?.length || r.d?.length || r.m?.length), `${b.op} ${b.l} ${b.q}`, JSON.stringify(r).slice(0, 260)); }
process.exit(bad ? 1 : 0);
