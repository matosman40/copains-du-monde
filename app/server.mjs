// Les Copains du Monde — petit serveur sans dépendance : fichiers du jeu, progrès des enfants, dessins, accès
import http from 'node:http'; import https from 'node:https'; import fs from 'node:fs'; import fsp from 'node:fs/promises'; import path from 'node:path'; import { randomBytes, timingSafeEqual } from 'node:crypto'; import { execFileSync, fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), PUB = path.join(HERE, 'public'), DATA = process.env.DATA_DIR || '/data', PORT = +(process.env.PORT || 8105), TLS = +(process.env.HTTPS_PORT || 8106);
const OUT_HTTP = process.env.PUBLIC_HTTP || String(PORT), OUT_HTTPS = process.env.PUBLIC_HTTPS || '', METRICS = process.env.TUNNEL_METRICS || '', VERSION = process.env.BUILD_SHA?.slice(0, 12) || 'dev' + Date.now();
const DES = path.join(DATA, 'dessins'), FILE = path.join(DATA, 'copains.json'), VOX = path.join(DATA, 'voix'); fs.mkdirSync(DES, { recursive: true }); fs.mkdirSync(VOX, { recursive: true });
let S = { key: randomBytes(12).toString('hex'), profiles: {}, set: {}, deleted: [] };
try { S = { ...S, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch (e) { if (e.code !== 'ENOENT') { try { fs.copyFileSync(FILE, FILE + '.abime'); } catch { } console.error('Sauvegarde illisible, copie gardée :', e.message); } }
let wr = Promise.resolve(); const persist = () => wr = wr.then(async () => { await fsp.writeFile(FILE + '.tmp', JSON.stringify(S)); await fsp.rename(FILE + '.tmp', FILE); }).catch(e => console.error('Écriture impossible', e.message)); await persist();
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', wav: 'audio/wav', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const isObj = o => o && typeof o === 'object' && !Array.isArray(o), ID = /^p[a-z0-9]{6,40}$/;
/** deux tablettes peuvent jouer sur le même profil : on garde le meilleur de chaque côté */
export function merge(a, b) {
  if (!a) return b; const [o, n] = (a.t || 0) > (b.t || 0) ? [b, a] : [a, b], r = { ...o, ...n }; r.stars = Math.max(a.stars || 0, b.stars || 0); r.pets = [...new Set([...(o.pets || []), ...(n.pets || [])])];
  for (const k of ['words', 'glyphs', 'skills']) { r[k] = { ...(o[k] || {}) }; for (const [i, v] of Object.entries(n[k] || {})) if (!r[k][i] || (v.n || 0) >= (r[k][i].n || 0)) r[k][i] = v; }
  r.days = { ...(o.days || {}) }; for (const [d, v] of Object.entries(n.days || {})) r.days[d] = Math.max(v, r.days[d] || 0); r.garden = { ...(o.garden || {}), ...(n.garden || {}) }; return r;
}
const body = (q, max) => new Promise((ok, ko) => { let n = 0; const c = []; q.on('data', d => { n += d.length; if (n > max) { ko(Object.assign(Error('trop gros'), { code: 413 })); q.destroy(); } else c.push(d); }); q.on('end', () => { try { ok(JSON.parse(Buffer.concat(c).toString('utf8'))); } catch { ko(Object.assign(Error('JSON'), { code: 400 })); } }); q.on('error', ko); });
const json = (r, c, o) => { r.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); };
const same = k => { const a = Buffer.from(String(k || '')), b = Buffer.from(S.key); return a.length === b.length && timingSafeEqual(a, b); };
async function tunnel() {
  if (!METRICS) return {}; try { const h = (await (await fetch(METRICS + '/quicktunnel', { signal: AbortSignal.timeout(3000) })).json()).hostname; if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)) return { tunnel: `https://${h}/?k=${S.key}` }; return { tunnelError: 'Le lien sécurisé démarre : réessaie dans une minute.' }; } catch { return { tunnelError: 'Lien sécurisé indisponible : vérifie que le conteneur copains-tunnel tourne.' }; }
}
/* L'oreille tourne à part et s'arrête après dix minutes sans parole, pour libérer la mémoire */
const EAR = process.env.OREILLE_DIR || '/srv/oreille', hasEar = fs.existsSync(path.join(EAR, 'base-encoder.int8.onnx')); let ear = null, earT, seqE = 0; const wait = new Map();
function hearIt(m) {
  if (!ear) { ear = fork(path.join(HERE, 'oreille.mjs'), { stdio: ['ignore', 'ignore', 'ignore', 'ipc'], env: { ...process.env, OREILLE_DIR: EAR } }); ear.on('message', a => { wait.get(a.id)?.(a); wait.delete(a.id); }); ear.on('exit', () => { ear = null; for (const f of wait.values()) f({ error: 'arrêt' }); wait.clear(); }); }
  clearTimeout(earT); earT = setTimeout(() => ear?.kill(), 6e5); const id = ++seqE; return new Promise(ok => { const t = setTimeout(() => { wait.delete(id); ok({ error: 'trop long' }); }, 15000); wait.set(id, a => { clearTimeout(t); ok(a); }); ear.send({ ...m, id }); });
}
async function handle(q, r) {
  const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname), far = !!(q.headers['cf-connecting-ip'] || q.headers['cf-ray']);
  r.setHeader('x-content-type-options', 'nosniff'); r.setHeader('referrer-policy', 'no-referrer');
  if (p === '/api/health') return json(r, 200, { ok: true, version: VERSION });
  const cookie = /(?:^|;\s*)ck=([a-f0-9]+)/.exec(q.headers.cookie || '')?.[1];
  if (far && !same(cookie)) { // depuis Internet, il faut le lien de la famille
    if (same(u.searchParams.get('k'))) r.setHeader('set-cookie', `ck=${S.key}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`);
    else if (!/^\/icon-\d+\.png$/.test(p)) { r.writeHead(403, { 'content-type': MIME.html, 'cache-control': 'no-store' }); return r.end('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lien incomplet</title><body style="font:20px/1.5 system-ui;padding:12vmin;color:#23344d;background:#fffdf6"><h1>Ce lien n’est pas complet</h1><p>Ouvre le jeu à la maison, puis Coin des parents, Tablette et micro, et scanne le QR code.</p>'); }
  }
  if (p === '/manifest.webmanifest') { r.writeHead(200, { 'content-type': MIME.webmanifest, 'cache-control': 'no-store' }); return r.end(JSON.stringify({ name: 'Les Copains du Monde', short_name: 'Copains', lang: 'fr', start_url: far ? `/?k=${S.key}` : '/', scope: '/', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], background_color: '#1ba9c4', theme_color: '#1ba9c4', icons: [192, 512].map(s => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any maskable' })) })); }
  if (p.startsWith('/api/')) {
    if (q.method !== 'GET' && q.headers.origin && new URL(q.headers.origin).host !== q.headers.host) return json(r, 403, { error: 'origine' });
    if (p === '/api/state' && q.method === 'GET') return json(r, 200, { profiles: S.profiles, set: S.set, deleted: S.deleted });
    if (p === '/api/state' && q.method === 'PUT') { const b = await body(q, 4e6); if (isObj(b.profiles)) for (const [id, v] of Object.entries(b.profiles).slice(0, 30)) if (ID.test(id) && isObj(v) && !S.deleted.includes(id)) S.profiles[id] = merge(S.profiles[id], { ...v, id, name: String(v.name || '').slice(0, 14) }); if (isObj(b.set) && (b.set.t || 0) > (S.set.t || 0)) S.set = b.set; persist(); return json(r, 200, { ok: true }); }
    let m; if ((m = /^\/api\/profile\/(p[a-z0-9]+)$/.exec(p)) && q.method === 'DELETE') { delete S.profiles[m[1]]; S.deleted = [...new Set([...S.deleted, m[1]])].slice(-200); persist(); return json(r, 200, { ok: true }); }
    if (p === '/api/ecoute' && q.method === 'GET') return json(r, 200, { ok: hasEar });
    if (p === '/api/ecoute' && q.method === 'POST') { if (!hasEar) return json(r, 501, { error: 'oreille absente' }); const b = await body(q, 9e5); if (!/^(fr|en|id|es)$/.test(b.l) || typeof b.wav !== 'string' || b.wav.length < 300 || wait.size > 4) return json(r, 400, { error: 'son' }); const a = await hearIt({ l: b.l, wav: b.wav, word: String(b.word || '').slice(0, 60), others: (Array.isArray(b.others) ? b.others : []).slice(0, 60).map(x => String(x).slice(0, 60)) }); return json(r, a.error ? 500 : 200, a); }
    if (p === '/api/access') return json(r, 200, { http: OUT_HTTP, https: tlsOn ? OUT_HTTPS : '', ...(await tunnel()) });
    if (p === '/api/dessins' && q.method === 'GET') { const l = (await fsp.readdir(DES)).filter(f => /^\d+-.*\.jpg$/.test(f)).sort().reverse().slice(0, 200); return json(r, 200, l.map(f => ({ name: f, url: 'api/dessins/' + encodeURIComponent(f), t: +f.split('-')[0], who: f.replace(/^\d+-|\.jpg$/g, '') }))); }
    if (p === '/api/dessins' && q.method === 'POST') { const b = await body(q, 3e6), d = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(b.img || ''); if (!d) return json(r, 400, { error: 'image' }); const who = String(b.who || 'dessin').normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 14) || 'dessin'; await fsp.writeFile(path.join(DES, `${Date.now()}-${who}.jpg`), Buffer.from(d[1], 'base64')); const all = (await fsp.readdir(DES)).sort(); for (const f of all.slice(0, Math.max(0, all.length - 200))) await fsp.unlink(path.join(DES, f)); return json(r, 200, { ok: true }); }
    if ((m = /^\/api\/dessins\/(\d+-[\p{L}\p{N} ]+\.jpg)$/u.exec(p)) && q.method === 'GET') return file(q, r, path.join(DES, m[1]), 'private, max-age=86400');
    // voix enregistrées par la famille, à la place de la voix de synthèse
    if (p === '/api/voix' && q.method === 'GET') { const o = {}; for (const f of await fsp.readdir(VOX)) { const v = /^(fr|en|id|es)\.(\w+)\.wav$/.exec(f); if (v) o[v[1] + '/' + v[2]] = Math.round((await fsp.stat(path.join(VOX, f))).mtimeMs); } return json(r, 200, o); }
    if ((m = /^\/api\/voix\/(fr|en|id|es)\/([a-z]_[A-Za-z0-9_]{1,24})(\.wav)?$/.exec(p))) {
      const f = path.join(VOX, `${m[1]}.${m[2]}.wav`); if (q.method === 'GET') return file(q, r, f, 'private, max-age=604800');
      if (q.method === 'DELETE') { await fsp.rm(f, { force: true }); return json(r, 200, { ok: true }); }
      if (q.method === 'POST') { const b = await body(q, 9e5), w = Buffer.from(String(b.wav || ''), 'base64'); if (w.length < 200 || w.toString('latin1', 0, 4) !== 'RIFF' || w.toString('latin1', 8, 12) !== 'WAVE') return json(r, 400, { error: 'son' }); await fsp.writeFile(f, w); return json(r, 200, { ok: true, t: Date.now() }); }
    }
    return json(r, 404, { error: 'inconnu' });
  }
  if (q.method !== 'GET' && q.method !== 'HEAD') return json(r, 405, { error: 'méthode' });
  const f = path.normalize(path.join(PUB, p === '/' ? 'index.html' : p)); if (!f.startsWith(PUB + path.sep)) return json(r, 404, { error: 'inconnu' });
  if (p === '/sw.js') { r.writeHead(200, { 'content-type': MIME.js, 'cache-control': 'no-store' }); return r.end((await fsp.readFile(f, 'utf8')).replace('__VERSION__', VERSION)); }
  return file(q, r, f, /^\/(a|e|f|m|s|p|v)\//.test(p) ? 'public, max-age=604800' : 'no-cache');
}
async function file(q, r, f, cc) {
  let st; try { st = await fsp.stat(f); } catch { } if (!st?.isFile()) return json(r, 404, { error: 'introuvable' });
  const tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`, h = { 'content-type': MIME[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': cc, etag: tag, 'accept-ranges': 'bytes' };
  if (q.headers['if-none-match'] === tag) { r.writeHead(304, h); return r.end(); }
  let a = 0, b = st.size - 1, code = 200; const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); // Safari exige les plages pour la musique
  if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, st.size - +m[2]); if (a > b) { r.writeHead(416, { 'content-range': `bytes */${st.size}` }); return r.end(); } code = 206; h['content-range'] = `bytes ${a}-${b}/${st.size}`; }
  h['content-length'] = b - a + 1; r.writeHead(code, h); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f, { start: a, end: b }).on('error', () => r.destroy()).pipe(r);
}
const safe = (q, r) => handle(q, r).catch(e => { if (!r.headersSent) json(r, e.code >= 400 && e.code < 600 ? e.code : e instanceof URIError || e instanceof TypeError ? 400 : 500, { error: 'erreur' }); else r.destroy(); if (!(e.code >= 400 && e.code < 500)) console.error(e.message); });
http.createServer(safe).listen(PORT, () => console.log(`Les Copains du Monde ${VERSION} : http://localhost:${PORT}`));
let tlsOn = false; if (OUT_HTTPS) try { // certificat fait maison, pour avoir le micro sur le réseau local
  const K = path.join(DATA, 'tls.key'), C = path.join(DATA, 'tls.crt'); if (!fs.existsSync(C) || Date.now() - fs.statSync(C).mtimeMs > 700 * 864e5) execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-days', '800', '-subj', '/CN=Les Copains du Monde', '-addext', 'subjectAltName=DNS:copains.local', '-addext', 'extendedKeyUsage=serverAuth', '-keyout', K, '-out', C], { stdio: 'ignore' }); https.createServer({ key: fs.readFileSync(K), cert: fs.readFileSync(C) }, safe).listen(TLS); tlsOn = true;
} catch (e) { console.error('https local indisponible :', e.message); }
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => wr.then(() => process.exit(0)));
