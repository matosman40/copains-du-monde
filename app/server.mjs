// Les Copains du Monde — petit serveur sans dépendance : fichiers du jeu, progrès des enfants, dessins, accès
import * as LX from './lieux.mjs'; import * as QO from './quotidien.mjs'; import { maj } from './maj.mjs'; import http from 'node:http'; import { gzip, createGunzip, gunzipSync } from 'node:zlib'; import https from 'node:https'; import fs from 'node:fs'; import fsp from 'node:fs/promises'; import path from 'node:path'; import { createHash, randomBytes, timingSafeEqual, scryptSync } from 'node:crypto'; import { execFileSync, fork } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { T, openTunnel, closeTunnel } from './tunnel.mjs'; import { langue, openCache } from './langue.mjs'; import { fixe, stable, startFixe } from './fixe.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), PUB = path.join(HERE, 'public'), DATA = process.env.DATA_DIR || '/data', PORT = +(process.env.PORT || 8105), TLS = +(process.env.HTTPS_PORT || 8106);
const OUT_HTTP = process.env.PUBLIC_HTTP || String(PORT), OUT_HTTPS = process.env.PUBLIC_HTTPS || '', VERSION = process.env.BUILD_SHA?.slice(0, 12) || 'dev' + Date.now();
openCache(DATA); const EXT = path.join(DATA, 'familles'); fs.mkdirSync(EXT, { recursive: true });
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', woff2: 'font/woff2', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', glb: 'model/gltf-binary', wasm: 'application/wasm', task: 'application/octet-stream' };
/* une copie des progrès chaque jour, gardée quatorze jours dans /data/sauvegardes */
function copieDuJour() { try { const D = path.join(DATA, 'sauvegardes'), jour = new Date().toLocaleDateString('sv'), S0 = path.join(DATA, 'copains.json'), d = path.join(D, jour); if (!fs.existsSync(S0) || fs.existsSync(d)) return; const t = d + '.tmp'; fs.rmSync(t, { recursive: true, force: true }); fs.mkdirSync(t, { recursive: true }); JSON.parse(fs.readFileSync(S0, 'utf8')); fs.copyFileSync(S0, path.join(t, 'copains.json')); for (const f of fs.existsSync(EXT) ? fs.readdirSync(EXT) : []) { const x = path.join(EXT, f, 'copains.json'); if (fs.existsSync(x)) fs.copyFileSync(x, path.join(t, `${f}.json`)); } fs.renameSync(t, d); for (const x of fs.readdirSync(D).filter(n => /^\d{4}-\d\d-\d\d$/.test(n)).sort().slice(0, -14)) fs.rmSync(path.join(D, x), { recursive: true, force: true }); } catch (e) { console.error('Copie du jour impossible :', e.message); } }
copieDuJour(); setInterval(copieDuJour, 36e5).unref();
const isObj = o => o && typeof o === 'object' && !Array.isArray(o), ID = /^p[a-z0-9]{6,40}$/;
/** deux tablettes peuvent jouer sur le même profil : on garde le meilleur de chaque côté */
export function merge(a, b) {
  if (!a) return b; const [o, n] = (a.t || 0) > (b.t || 0) ? [b, a] : [a, b], r = { ...o, ...n }; r.stars = Math.max(a.stars || 0, b.stars || 0); r.pets = [...new Set([...(o.pets || []), ...(n.pets || [])])];
  for (const k of ['words', 'glyphs', 'skills']) { r[k] = { ...(o[k] || {}) }; for (const [i, v] of Object.entries(n[k] || {})) if (!r[k][i] || (v.n || 0) >= (r[k][i].n || 0)) r[k][i] = v; }
  r.seen = { ...(o.seen || {}) }; for (const [i, v] of Object.entries(n.seen || {})) r.seen[i] = Math.max(v, r.seen[i] || 0); r.days = { ...(o.days || {}) }; for (const [d, v] of Object.entries(n.days || {})) r.days[d] = Math.max(v, r.days[d] || 0); r.garden = { ...(o.garden || {}), ...(n.garden || {}) }; return r;
}
/* Le projet de la semaine : une image que toute la famille découvre ensemble */
const week = (d = new Date()) => { const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - n); return `${x.getUTCFullYear()}-${String(Math.ceil(((x - Date.UTC(x.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).padStart(2, '0')}`; };
const jpg = s => { const d = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(s || ''), b = d && Buffer.from(d[1], 'base64'); return b && b[0] === 255 && b[1] === 216 ? b : null; }, wavOf = s => { const w = Buffer.from(String(s || ''), 'base64'); return w.length > 200 && w.toString('latin1', 0, 4) === 'RIFF' && w.toString('latin1', 8, 12) === 'WAVE' ? w : null; };
const png = s => { const d = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(s || ''), b = d && Buffer.from(d[1], 'base64'); return b && b.toString('latin1', 1, 4) === 'PNG' ? b : null; };
const body = (q, max) => new Promise((ok, ko) => { let n = 0; const c = []; q.on('data', d => { n += d.length; if (n > max) { ko(Object.assign(Error('trop gros'), { code: 413 })); q.destroy(); } else c.push(d); }); q.on('end', () => { try { ok(JSON.parse(Buffer.concat(c).toString('utf8'))); } catch { ko(Object.assign(Error('JSON'), { code: 400 })); } }); q.on('error', ko); });
const json = (r, c, o) => { r.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); };
const same = (k, key) => { const a = Buffer.from(String(k || '')), b = Buffer.from(key); return a.length === b.length && timingSafeEqual(a, b); };
const tunnel = key => T.host ? { tunnel: `https://${T.host}/?k=${key}` } : { tunnelError: T.error || 'Le lien sécurisé démarre : réessaie dans une minute.' };
/* L'oreille tourne à part et s'arrête après dix minutes sans parole, pour libérer la mémoire */
const EAR = process.env.OREILLE_DIR || '/srv/oreille', hasEar = fs.existsSync(path.join(EAR, 'base-encoder.int8.onnx')); let ear = null, earT, seqE = 0; const wait = new Map();
function hearIt(m) {
  if (!ear) { ear = fork(path.join(HERE, 'oreille.mjs'), { stdio: ['ignore', 'ignore', 'ignore', 'ipc'], env: { ...process.env, OREILLE_DIR: EAR } }); ear.on('message', a => { wait.get(a.id)?.(a); wait.delete(a.id); }); ear.on('exit', () => { ear = null; for (const f of wait.values()) f({ error: 'arrêt' }); wait.clear(); }); }
  clearTimeout(earT); earT = setTimeout(() => ear?.kill(), 6e5); const id = ++seqE; return new Promise(ok => { const t = setTimeout(() => { wait.delete(id); ok({ error: 'trop long' }); }, 15000); wait.set(id, a => { clearTimeout(t); ok(a); }); ear.send({ ...m, id }); });
}
/* Un espace par famille : profils, photos, messages et livre séparés. Aucune famille ne voit les autres. */
function space(dir, id = '') {
const DES = path.join(dir, 'dessins'), FILE = path.join(dir, 'copains.json'), VOX = path.join(dir, 'voix'), PHO = path.join(dir, 'photos'), MSG = path.join(dir, 'messages'), CHAT = path.join(MSG, 'fil.json'), LIV = path.join(dir, 'livre'), LIVF = path.join(LIV, 'livre.json'), FRE = path.join(dir, 'fresque'); for (const d of [LIV, FRE]) fs.mkdirSync(d, { recursive: true }); fs.mkdirSync(PHO, { recursive: true }); fs.mkdirSync(MSG, { recursive: true }); fs.mkdirSync(DES, { recursive: true }); fs.mkdirSync(VOX, { recursive: true });
let S = { key: randomBytes(12).toString('hex'), profiles: {}, set: {}, deleted: [] };
try { S = { ...S, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch (e) { if (e.code !== 'ENOENT') { try { fs.copyFileSync(FILE, FILE + '.abime'); } catch { } console.error('Sauvegarde illisible, copie gardée :', e.message); } }
let wr = Promise.resolve(); const persist = () => wr = wr.then(async () => { await fsp.writeFile(FILE + '.tmp', JSON.stringify(S)); await fsp.rename(FILE + '.tmp', FILE); }).catch(e => console.error('Écriture impossible', e.message)); persist();
/* Le fil de la famille : images, mots parlés, voix, photos, texte */
let M = []; try { M = JSON.parse(fs.readFileSync(CHAT, 'utf8')); } catch { } let mw = Promise.resolve(), lastT = Math.max(0, ...M.map(m => m.t)); const keepChat = () => mw = mw.then(async () => { await fsp.writeFile(CHAT + '.tmp', JSON.stringify(M)); await fsp.rename(CHAT + '.tmp', CHAT); }).catch(e => console.error('Messages non gardés', e.message));
const unmsg = m => m.f ? fsp.rm(path.join(MSG, m.f), { force: true }) : null;
/* Le livre de la famille : chacun ajoute un mot, une langue, sa voix */
let B = []; try { B = JSON.parse(fs.readFileSync(LIVF, 'utf8')); } catch { } let bw = Promise.resolve(); const keepBook = () => bw = bw.then(async () => { await fsp.writeFile(LIVF + '.tmp', JSON.stringify(B)); await fsp.rename(LIVF + '.tmp', LIVF); }).catch(e => console.error('Livre non gardé', e.message));
function project() {
  const w = week(); let j = S.proj, ch = false; if (j?.w !== w) { const past = [...(j?.past || []), ...(j?.done ? [{ w: j.w, n: j.n, by: j.by }] : [])].slice(-60); S.proj = j = { w, n: (j?.n ?? -1) + 1, base: Object.fromEntries(Object.values(S.profiles).map(p => [p.id, p.stars || 0])), don: {}, done: false, past, by: {} }; ch = true; }
  for (const p of Object.values(S.profiles)) if (!(p.id in j.base)) { j.base[p.id] = p.stars || 0; ch = true; }
  const act = Object.values(S.profiles).filter(p => Date.now() - (p.t || 0) < 14 * 864e5), n = Math.max(1, act.length); if (!j.goal || !j.done && n > (j.team || 0)) { j.team = n; j.goal = 24 * n; ch = true; }
  const cap = n > 1 ? Math.ceil(j.goal * .6) : j.goal, by = {}; for (const p of Object.values(S.profiles)) by[p.id] = Math.min(cap, Math.max(0, (p.stars || 0) - j.base[p.id]) + (j.don[p.id] || 0)); if (!j.done && Object.values(by).reduce((a, b) => a + b, 0) >= j.goal) { j.done = true; ch = true; } if (!j.done || !Object.keys(j.by).length) j.by = by; else for (const k in by) j.by[k] = Math.max(j.by[k] || 0, by[k]); if (ch) persist(); return { w, n: j.n, goal: j.goal, cap, by: j.by, done: j.done, past: j.past };
}
/* Code admin : choisi par la famille, vérifié ici. Rien ne s'efface et rien ne se restaure sans lui. */
const TOK = new Map(); let rate = 0, verrou = 0; const empreinte = (c, sel) => scryptSync(c, sel, 32).toString('hex'), jeton = () => { const t = randomBytes(24).toString('hex'); TOK.set(t, Date.now() + 72e5); if (TOK.size > 40) TOK.delete(TOK.keys().next().value); return t; };
const adm = q => { const t = q.headers['x-admin'], e = TOK.get(t); if (!e) return false; if (e < Date.now()) { TOK.delete(t); return false; } TOK.set(t, Date.now() + 72e5); return true; }, refus = r => json(r, 403, { error: 'code', pose: !S.pin });
const COPIES = path.join(DATA, 'sauvegardes'), MIENNE = id ? id + '.json' : 'copains.json', lireCopie = j => { try { const o = JSON.parse(fs.readFileSync(path.join(COPIES, j, MIENNE), 'utf8')); return isObj(o.profiles) ? o : null; } catch { return null; } };
const give = (id, n) => { project(); if (S.profiles[id]) { S.proj.don[id] = Math.min(30, (S.proj.don[id] || 0) + n); persist(); } };
// code oublié : créer le fichier « oubli-code » dans le dossier /data efface le code de la maison
const oubli = () => { const f = path.join(DATA, 'oubli-code'); if (!id && fs.existsSync(f)) { try { fs.rmSync(f, { force: true }); } catch { } delete S.pin; TOK.clear(); rate = verrou = 0; persist(); } }, sansCode = () => { delete S.pin; TOK.clear(); rate = verrou = 0; persist(); };
async function api(q, r, p, u) {
    if (p === '/api/admin' && q.method === 'GET') { oubli(); return json(r, 200, { code: !!S.pin, ok: adm(q) }); }
    if (p === '/api/admin' && q.method === 'POST') {
      const b = await body(q, 2000), c = String(b.code || ''), n = b.nouveau === undefined ? null : String(b.nouveau); oubli(); const bon = x => /^\S{4,20}$/.test(x);
      if (Date.now() < verrou) return json(r, 429, { error: 'attente', s: Math.ceil((verrou - Date.now()) / 1000) });
      if (!S.pin) { if (!bon(c)) return json(r, 400, { error: 'court' }); }
      else if (!same(empreinte(c, S.pin.s), S.pin.h)) { if (++rate >= 5) verrou = Date.now() + Math.min(9e5, 3e4 * 2 ** (rate - 5)); return json(r, 401, { error: 'faux', reste: Math.max(0, 5 - rate) }); }
      rate = 0; if (!S.pin || n !== null) { const x = n ?? c; if (!bon(x)) return json(r, 400, { error: 'court' }); const sel = randomBytes(12).toString('hex'); S.pin = { s: sel, h: empreinte(x, sel) }; TOK.clear(); persist(); }
      return json(r, 200, { ok: true, t: jeton() });
    }
    if (p === '/api/sauvegardes') { // les copies du jour : les voir, en reprendre une
      if (!adm(q)) return refus(r); const jours = fs.existsSync(COPIES) ? fs.readdirSync(COPIES).filter(j => /^\d{4}-\d\d-\d\d$/.test(j)).sort().reverse() : [];
      if (q.method === 'GET') return json(r, 200, jours.map(j => [j, lireCopie(j)]).filter(x => x[1]).map(([j, o]) => ({ jour: j, l: Object.values(o.profiles).map(x => ({ id: x.id, name: x.name, avatar: x.avatar, stars: x.stars || 0, t: x.t || 0, la: !!S.profiles[x.id] })) })));
      if (q.method === 'POST') {
        const b = await body(q, 2e4), o = jours.includes(b.jour) && lireCopie(b.jour); if (!o) return json(r, 404, { error: 'copie' }); const ids = (Array.isArray(b.ids) ? b.ids : Object.keys(o.profiles)).filter(i => ID.test(i) && isObj(o.profiles[i])); if (!ids.length) return json(r, 400, { error: 'profil' });
        const av = path.join(COPIES, 'avant'); fs.mkdirSync(av, { recursive: true }); fs.writeFileSync(path.join(av, `${Date.now()}-${MIENNE}`), JSON.stringify(S)); for (const f of fs.readdirSync(av).filter(f => f.endsWith('-' + MIENNE)).sort().slice(0, -5)) fs.rmSync(path.join(av, f), { force: true }); // l'état d'avant reste récupérable
        for (const i of ids) S.profiles[i] = { ...o.profiles[i], id: i, t: Date.now() }; S.deleted = S.deleted.filter(i => !ids.includes(i)); persist(); return json(r, 200, { ok: true, n: ids.length });
      }
    }
    if (p === '/api/state' && q.method === 'GET') return json(r, 200, { sp: id || 'maison', profiles: S.profiles, set: S.set, deleted: S.deleted });
    if (p === '/api/state' && q.method === 'PUT') { const b = await body(q, 4e6); if (b.sp && b.sp !== (id || 'maison')) return json(r, 409, { error: 'autre espace' }); if (isObj(b.profiles)) for (const [id, v] of Object.entries(b.profiles).slice(0, 200)) if (ID.test(id) && isObj(v) && !S.deleted.includes(id)) S.profiles[id] = merge(S.profiles[id], { ...v, id, name: String(v.name || '').slice(0, 14) }); if (isObj(b.set) && (b.set.t || 0) > (S.set.t || 0) && (!S.pin || adm(q))) S.set = b.set; persist(); return json(r, 200, { ok: true }); }
    let m; if ((m = /^\/api\/profile\/(p[a-z0-9]+)$/.exec(p)) && q.method === 'DELETE') { if (!adm(q)) return refus(r); delete S.profiles[m[1]]; for (const f of await fsp.readdir(PHO)) if (f.endsWith(`-${m[1]}.jpg`)) await fsp.rm(path.join(PHO, f), { force: true }); for (const x of M.filter(y => y.from === m[1] || y.to === m[1])) await unmsg(x); M = M.filter(y => y.from !== m[1] && y.to !== m[1]); keepChat(); S.deleted = [...new Set([...S.deleted, m[1]])].slice(-200); persist(); return json(r, 200, { ok: true }); }
    if (p === '/api/ecoute' && q.method === 'GET') { const l = u.searchParams.get('l'); if (hasEar && /^(fr|en|id|es)$/.test(l || '') && wait.size < 3) hearIt({ l, chauffe: true }).catch(() => { }); return json(r, 200, { ok: hasEar }); }
    if (p === '/api/ecoute' && q.method === 'POST') { if (!hasEar) return json(r, 501, { error: 'oreille absente' }); const b = await body(q, 9e5); if (!/^(fr|en|id|es)$/.test(b.l) || typeof b.wav !== 'string' || b.wav.length < 300 || wait.size > 4) return json(r, 400, { error: 'son' }); const a = await hearIt({ l: b.l, wav: b.wav, word: String(b.word || '').slice(0, 60), others: (Array.isArray(b.others) ? b.others : []).slice(0, 60).map(x => String(x).slice(0, 60)) }); return json(r, a.error ? 500 : 200, a); }
    if (p === '/api/access') return json(r, 200, { kind: id ? 'invité' : 'maison', nom: S.nom || '', classe: !!S.classe, ...(id ? {} : { http: OUT_HTTP, https: tlsOn ? OUT_HTTPS : '' }), ...tunnel(S.key), fixe: r.fixe || '' });
    if (p === '/api/dessins' && q.method === 'GET') { const l = (await fsp.readdir(DES)).filter(f => /^\d+-.*\.jpg$/.test(f)).sort().reverse().slice(0, 200); return json(r, 200, l.map(f => ({ name: f, url: 'api/dessins/' + encodeURIComponent(f), t: +f.split('-')[0], who: f.replace(/^\d+-|\.jpg$/g, '') }))); }
    if (p === '/api/dessins' && q.method === 'POST') { const b = await body(q, 3e6), d = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(b.img || ''); if (!d) return json(r, 400, { error: 'image' }); const who = String(b.who || 'dessin').normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 14) || 'dessin'; await fsp.writeFile(path.join(DES, `${Date.now()}-${who}.jpg`), Buffer.from(d[1], 'base64')); const all = (await fsp.readdir(DES)).sort(); for (const f of all.slice(0, Math.max(0, all.length - 200))) await fsp.unlink(path.join(DES, f)); return json(r, 200, { ok: true }); }
    if ((m = /^\/api\/dessins\/(\d+-[\p{L}\p{N} ]+\.jpg)$/u.exec(p)) && q.method === 'GET') return file(q, r, path.join(DES, m[1]), 'private, max-age=86400');
    // photos prises dans le jeu : gardées à la maison, jamais ailleurs
    if (p === '/api/photos' && q.method === 'GET') { const l = (await fsp.readdir(PHO)).filter(f => /^\d+-p[a-z0-9]+\.jpg$/.test(f)).sort().reverse(); return json(r, 200, l.map(f => ({ name: f, url: 'api/photos/' + f, t: parseInt(f), who: f.slice(f.indexOf('-') + 1, -4) }))); }
    if (p === '/api/photos' && q.method === 'POST') { const b = await body(q, 3e6), d = jpg(b.img); if (!d || !S.profiles[b.who]) return json(r, 400, { error: 'image' }); const n = `${Date.now()}-${b.who}.jpg`; await fsp.writeFile(path.join(PHO, n), d); const all = (await fsp.readdir(PHO)).sort(); for (const f of all.slice(0, Math.max(0, all.length - 300))) await fsp.unlink(path.join(PHO, f)); return json(r, 200, { ok: true, url: 'api/photos/' + n }); }
    if ((m = /^\/api\/photos\/(\d+-p[a-z0-9]+\.jpg)$/.exec(p))) { if (q.method === 'DELETE') { if (!adm(q)) return refus(r); await fsp.rm(path.join(PHO, m[1]), { force: true }); return json(r, 200, { ok: true }); } return file(q, r, path.join(PHO, m[1]), 'private, max-age=86400'); }
    if (p === '/api/chat' && q.method === 'GET') { const t = +u.searchParams.get('t') || 0; return json(r, 200, { l: M.filter(x => x.t > t), n: M.length, ids: M.map(x => x.t) }); }
    if (p === '/api/chat' && q.method === 'POST') {
      const b = await body(q, 3e6), k = b.k; if (S.set.chat === false) return json(r, 403, { error: 'coupé' }); if (!S.profiles[b.from] || !(b.to === 'tous' || S.profiles[b.to]) || !/^[ewtvi]$/.test(k || '')) return json(r, 400, { error: 'message' });
      const x = { t: lastT = Math.max(Date.now(), lastT + 1), from: b.from, to: b.to, k }; if (k === 'v' || k === 'i') { const d = k === 'v' ? wavOf(b.d) : jpg(b.d); if (!d) return json(r, 400, { error: 'contenu' }); x.f = `${x.t}.${k === 'v' ? 'wav' : 'jpg'}`; await fsp.writeFile(path.join(MSG, x.f), d); } else { x.d = String(b.d || '').trim().slice(0, k === 't' ? 300 : 24); if (!x.d || (k !== 't' && /[<>&"'\/\\]/.test(x.d))) return json(r, 400, { error: 'contenu' }); }
      M.push(x); while (M.length > 600) await unmsg(M.shift()); keepChat(); return json(r, 200, x);
    }
    if (p === '/api/chat' && q.method === 'DELETE') { if (!adm(q)) return refus(r); for (const x of M) await unmsg(x); M = []; keepChat(); return json(r, 200, { ok: true }); }
    if ((m = /^\/api\/chat\/(\d+)$/.exec(p)) && q.method === 'DELETE') { if (!adm(q)) return refus(r); const x = M.find(y => y.t === +m[1]); if (x) { await unmsg(x); M = M.filter(y => y !== x); keepChat(); } return json(r, 200, { ok: true }); }
    if ((m = /^\/api\/chat\/(\d+\.(?:wav|jpg))$/.exec(p)) && q.method === 'GET') return file(q, r, path.join(MSG, m[1]), 'private, max-age=604800');
    if (p === '/api/projet' && q.method === 'GET') return json(r, 200, project());
    if (p === '/api/maj' && q.method === 'GET') return json(r, 200, id || S.set.maj === false ? { ok: false } : await maj(process.env.BUILD_SHA, u.searchParams.has('force')));
    if (p === '/api/meteo' && q.method === 'GET') { const v = S.set.ville; if (!v || !Number.isFinite(v.x) || !Number.isFinite(v.y)) return json(r, 200, {}); try { return json(r, 200, await QO.meteo(v.x, v.y)); } catch { return json(r, 200, {}); } }
    if (p === '/api/ville' && q.method === 'GET') { const t = String(u.searchParams.get('q') || '').trim().slice(0, 60); if (t.length < 2) return json(r, 200, []); try { return json(r, 200, await QO.ville(t)); } catch { return json(r, 502, { error: 'service' }); } }
    if (p === '/api/journal' && q.method === 'GET') { const k = u.searchParams.get('im'); if (k) { const i = QO.image(k); if (!i) return json(r, 404, { error: 'image' }); r.writeHead(200, { 'content-type': i.t, 'cache-control': 'private, max-age=86400' }); return r.end(i.b); } if (S.set.actu === false) return json(r, 200, { l: [] }); try { return json(r, 200, await QO.journal()); } catch { return json(r, 200, { l: [] }); } }
    if (p === '/api/langue' && q.method === 'POST') { if (S.set.web === false) return json(r, 403, { error: 'coupé' }); return json(r, 200, await langue(await body(q, 2e4))); }
    if (p === '/api/livre' && q.method === 'GET') return json(r, 200, B);
    if (p === '/api/livre' && q.method === 'POST') {
      const b = await body(q, 3e6); if (!S.profiles[b.by]) return json(r, 400, { error: 'profil' }); let x = b.id ? B.find(y => y.id === b.id) : null; if (b.id && !x) return json(r, 404, { error: 'inconnu' }); const tx = {}; for (const l of ['fr', 'en', 'id', 'es']) { const t = String(b.tx?.[l] || '').trim().slice(0, 160); if (t) tx[l] = t; }
      if (!x) { if (!Object.keys(tx).length || B.length >= 600) return json(r, 400, { error: 'texte' }); x = { id: 'l' + Date.now().toString(36) + randomBytes(2).toString('hex'), t: Date.now(), by: b.by, e: '', tx: {}, who: {}, v: {} }; B.push(x); give(b.by, 3); }
      for (const [l, t] of Object.entries(tx)) if (x.tx[l] !== t) { if (!x.tx[l] && x.by !== b.by) give(b.by, 2); x.tx[l] = t; x.who[l] = b.by; if (x.v[l]) { await fsp.rm(path.join(LIV, `${x.id}.${l}.wav`), { force: true }); delete x.v[l]; } }
      if (typeof b.e === 'string' && b.e.length < 12 && !/[<>&"'\/\\]/.test(b.e)) x.e = b.e; const im = b.img && jpg(b.img); if (im) { await fsp.writeFile(path.join(LIV, x.id + '.jpg'), im); x.im = Date.now(); } keepBook(); return json(r, 200, x);
    }
    if ((m = /^\/api\/livre\/(l[a-z0-9]+)(?:\/(fr|en|id|es))?$/.exec(p))) {
      const x = B.find(y => y.id === m[1]); if (!x) return json(r, 404, { error: 'inconnu' });
      if (q.method === 'POST' && m[2]) { const b = await body(q, 1.5e6), d = wavOf(b.wav); if (!d || !S.profiles[b.by] || !x.tx[m[2]]) return json(r, 400, { error: 'son' }); await fsp.writeFile(path.join(LIV, `${x.id}.${m[2]}.wav`), d); if (!x.v[m[2]]) give(b.by, 2); x.v[m[2]] = { by: b.by, t: Date.now() }; keepBook(); return json(r, 200, x); }
      if (q.method === 'DELETE' && !m[2]) { if (!adm(q)) return refus(r); for (const f of await fsp.readdir(LIV)) if (f.startsWith(x.id + '.')) await fsp.rm(path.join(LIV, f), { force: true }); B = B.filter(y => y !== x); keepBook(); return json(r, 200, { ok: true }); }
    }
    if ((m = /^\/api\/livre\/(l[a-z0-9]+\.(?:jpg|(?:fr|en|id|es)\.wav))$/.exec(p)) && q.method === 'GET') return file(q, r, path.join(LIV, m[1]), 'private, max-age=604800');
    // la fresque : chacun peint sur sa propre feuille transparente, toutes se superposent
    if (p === '/api/fresque' && q.method === 'GET') { const w = week(); return json(r, 200, (await fsp.readdir(FRE)).filter(f => f.startsWith(w + '_') && f.endsWith('.png')).sort().map(f => ({ url: 'api/fresque/' + f, who: f.split('_')[2].slice(0, -4), t: +f.split('_')[1] }))); }
    if (p === '/api/fresque' && q.method === 'POST') { const b = await body(q, 6e6), d = png(b.img); if (!d || !S.profiles[b.who]) return json(r, 400, { error: 'image' }); await fsp.writeFile(path.join(FRE, `${week()}_${Date.now()}_${b.who}.png`), d); give(b.who, 3); const all = (await fsp.readdir(FRE)).sort(); for (const f of all.slice(0, Math.max(0, all.length - 250))) await fsp.unlink(path.join(FRE, f)); return json(r, 200, { ok: true }); }
    if ((m = /^\/api\/fresque\/(\d{4}-\d\d_\d+_p[a-z0-9]+\.png)$/.exec(p))) { if (q.method === 'DELETE') { if (!adm(q)) return refus(r); await fsp.rm(path.join(FRE, m[1]), { force: true }); return json(r, 200, { ok: true }); } return file(q, r, path.join(FRE, m[1]), 'private, max-age=604800'); }
    // voix enregistrées par la famille, à la place de la voix de synthèse
    if (p === '/api/voix' && q.method === 'GET') { const o = {}; for (const f of await fsp.readdir(VOX)) { const v = /^(fr|en|id|es)\.(\w+)\.wav$/.exec(f); if (v) o[v[1] + '/' + v[2]] = Math.round((await fsp.stat(path.join(VOX, f))).mtimeMs); } return json(r, 200, o); }
    if ((m = /^\/api\/voix\/(fr|en|id|es)\/([a-z]_[A-Za-z0-9_]{1,24})(\.wav)?$/.exec(p))) {
      const f = path.join(VOX, `${m[1]}.${m[2]}.wav`); if (q.method === 'GET') return file(q, r, f, 'private, max-age=604800');
      if (q.method === 'DELETE') { if (!adm(q)) return refus(r); await fsp.rm(f, { force: true }); return json(r, 200, { ok: true }); }
      if (q.method === 'POST') { const b = await body(q, 9e5), w = Buffer.from(String(b.wav || ''), 'base64'); if (w.length < 200 || w.toString('latin1', 0, 4) !== 'RIFF' || w.toString('latin1', 8, 12) !== 'WAVE') return json(r, 400, { error: 'son' }); await fsp.writeFile(f, w); return json(r, 200, { ok: true, t: Date.now() }); }
    }
    return json(r, 404, { error: 'inconnu' });
}
  const total = () => { project(); const on = Object.values(S.profiles); return { avatars: on.filter(p => Date.now() - (p.t || 0) < 21 * 864e5).map(p => ({ a: String(p.avatar || '⭐').slice(0, 8), c: /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : '#ffc83d', n: S.proj.by?.[p.id] || 0 })) }; };
  return { id, dir, api, total, adm, refus, sansCode, persist, flush: () => Promise.all([wr, mw, bw]), get S() { return S; } };
}
const HOME = space(DATA), GUEST = new Map(); for (const d of fs.readdirSync(EXT)) if (/^f[a-z0-9]+$/.test(d)) GUEST.set(d, space(path.join(EXT, d), d));
const all = () => [HOME, ...GUEST.values()], byKey = k => /^[a-f0-9]{24}$/.test(k || '') ? all().find(s => same(k, s.S.key)) : null;
/* La classe : une invitation unique, et chaque famille reçoit son propre espace */
const MAXF = 40, CL = () => HOME.S.classe ||= { on: false, code: randomBytes(8).toString('hex'), nom: '' };
function newFamily(nom) { const id = 'f' + Date.now().toString(36) + randomBytes(3).toString('hex'), s = space(path.join(EXT, id), id); s.S.nom = String(nom || '').replace(/[<>&"]/g, '').trim().slice(0, 30); s.S.classe = true; s.S.set = { chat: true, web: false, t: 1 }; s.S.cree = Date.now(); s.persist(); GUEST.set(id, s); return s; }
/* image de la semaine de la classe : seuls les dessins de profil et les étoiles sont partagés, jamais les prénoms */
function classProject() { const w = week(), c = CL(); if (c.w !== w) { if (c.done) c.past = [...(c.past || []), c.n].slice(-30); c.w = w; c.n = (c.n ?? 4) + 1; c.done = false; } const kids = all().filter(s => s.id || c.moi).flatMap(s => s.total().avatars), goal = Math.max(60, 20 * kids.length), sum = kids.reduce((a, k) => a + Math.min(60, k.n), 0); if (sum >= goal) c.done = true; HOME.persist(); return { w, n: c.n, goal, sum: Math.min(sum, goal), kids, done: c.done, past: c.past || [], nom: c.nom }; }
/* Jeux à deux, en direct ou chacun à son rythme. Entre familles : seulement si les deux parents l'ont permis. */
const PF = path.join(DATA, 'parties.json'); let PA = []; try { PA = JSON.parse(fs.readFileSync(PF, 'utf8')); } catch { } let pw = Promise.resolve(); const keepP = () => pw = pw.then(async () => { await fsp.writeFile(PF + '.tmp', JSON.stringify(PA)); await fsp.rename(PF + '.tmp', PF); }).catch(() => { });
const SEEN = new Map(), alias = pid => createHash('sha256').update(HOME.S.key + pid).digest('hex').slice(0, 14), GJ = /^(morpion|puissance4|dames|echecs|memory)$/, opens = s => s.S.set.jeux === true;
const who = a => { for (const s of all()) for (const p of Object.values(s.S.profiles)) if (alias(p.id) === a) return [s, p]; return null; };
function card(s, me) { return Object.values(s.S.profiles).map(p => { const a = alias(p.id); return { a, e: String(p.avatar || '⭐').slice(0, 8), c: /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : '#ffc83d', n: s === me || s.S.set.prenom === true ? p.name : '', f: s === me ? 1 : 0, on: Date.now() - (SEEN.get(a) || 0) < 45000 ? 1 : 0 }; }); }
async function salle(q, r, p, u, s) {
  const b = q.method === 'POST' ? await body(q, 2e4) : {}, me = s.S.profiles[b.me || u.searchParams.get('me')]; if (!me) return p === '/api/salle' ? json(r, 200, { moi: '', joueurs: [], parties: [], ouvert: false }) : json(r, 400, { error: 'profil' }); const a = alias(me.id); SEEN.set(a, Date.now()); if (SEEN.size > 2000) SEEN.clear();
  const reach = opens(s) ? all().filter(x => x === s || opens(x)) : [s], pub = reach.flatMap(x => card(x, s)), known = x => pub.find(y => y.a === x);
  if (p === '/api/salle') return json(r, 200, { moi: a, joueurs: pub.filter(x => x.a !== a), parties: PA.filter(g => g.j.includes(a)).map(g => ({ id: g.id, g: g.g, j: g.j, t: g.s.t, v: g.v, fin: g.fin || null, m: g.m })), ouvert: opens(s) });
  if (p === '/api/partie' && q.method === 'POST') { if (!GJ.test(b.g || '') || !known(b.to) || b.to === a || !isObj(b.s) || JSON.stringify(b.s).length > 6000) return json(r, 400, { error: 'partie' }); if (PA.filter(g => !g.fin && g.j.includes(a)).length >= 20) return json(r, 429, { error: 'trop de parties' }); const g = { id: 'g' + Date.now().toString(36) + randomBytes(3).toString('hex'), g: b.g, j: Math.random() < .5 ? [a, b.to] : [b.to, a], s: b.s, v: 1, m: Date.now(), r: [] }; g.s.t = 0; PA.push(g); while (PA.length > 1500) PA.splice(Math.max(0, PA.findIndex(x => x.fin)), 1); keepP(); return json(r, 200, g); }
  const m = /^\/api\/partie\/(g[a-z0-9]+)$/.exec(p), g = m && PA.find(x => x.id === m[1]); if (!g || !g.j.includes(a)) return json(r, 404, { error: 'inconnue' }); const mine = g.j.indexOf(a);
  if (q.method === 'GET') { const v = +u.searchParams.get('v') || 0; return json(r, 200, v === g.v ? { v, same: 1, on: known(g.j[1 - mine])?.on } : { ...g, on: known(g.j[1 - mine])?.on }); }
  if (q.method === 'DELETE') { PA = PA.filter(x => x !== g); keepP(); return json(r, 200, { ok: true }); }
  if (typeof b.r === 'string') { if (!/^(👏|😀|😮|🤔|❤|👋)$/u.test(b.r)) return json(r, 400, { error: 'image' }); g.r = [...g.r, { q: mine, e: b.r, t: Date.now() }].slice(-6); g.v++; keepP(); return json(r, 200, { v: g.v }); }
  if (g.fin || g.s.t !== mine || b.v !== g.v) return json(r, 409, g); if (!isObj(b.s) || ![0, 1].includes(b.s.t) || JSON.stringify(b.s).length > 6000) return json(r, 400, { error: 'coup' }); g.s = b.s; g.v++; g.m = Date.now(); if (isObj(b.fin) && [-1, 0, 1].includes(b.fin.w)) g.fin = { w: b.fin.w }; keepP(); return json(r, 200, { v: g.v });
}
const page = (t, b) => `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${t}</title><style>body{font:20px/1.5 system-ui;margin:0;min-height:100vh;display:grid;place-items:center;background:#6fd3e8;color:#23344d}main{background:#fffdf6;border-radius:32px;padding:32px;max-width:560px;margin:20px}h1{margin:0 0 12px;line-height:1.15}input,button{font:inherit;padding:14px 18px;border-radius:16px;border:3px solid #cfe3ef;width:100%;box-sizing:border-box;margin-top:12px}button{background:#2fae4e;color:#fff;border:0;font-weight:700}small{color:#5d6f88}</style><main>${b}</main></html>`;
const html = (r, c, s, extra = {}) => { r.setHeader('content-security-policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"); r.writeHead(c, { 'content-type': MIME.html, 'cache-control': 'no-store', ...extra }); r.end(s); };
const joins = [];
async function handle(q, r) {
  const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname), far = !!(q.headers['cf-connecting-ip'] || q.headers['cf-ray']);
  r.setHeader('x-content-type-options', 'nosniff'); r.setHeader('referrer-policy', 'no-referrer');
  // rien ne peut sortir du jeu vers un autre site : ni la voix, ni l'image de la caméra
  r.setHeader('content-security-policy', "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'"); r.setHeader('permissions-policy', 'camera=(self), microphone=(self), geolocation=()');
  if (p === '/api/health') return json(r, 200, { ok: true, version: VERSION });
  const cookie = /(?:^|;\s*)ck=([a-f0-9]+)/.exec(q.headers.cookie || '')?.[1];
  const local = !far, sec = far || q.socket.encrypted; let s = byKey(u.searchParams.get('k')); const ask = s && !same(cookie, s.S.key); s ||= byKey(cookie) || (local ? HOME : null);
  if (ask) r.setHeader('set-cookie', `ck=${s.S.key}; Path=/; Max-Age=31536000; HttpOnly; ${sec ? 'Secure; ' : ''}SameSite=Lax`);
  if (p === '/classe') { // invitation : une famille ouvre son espace
    const c = CL(), code = u.searchParams.get('c') || ''; if (!c.on || !same(code, c.code)) return html(r, 403, page('Invitation', '<h1>Cette invitation n’est plus ouverte</h1><p>Demande un nouveau lien à la famille qui t’a invité.</p>'));
    if (q.method === 'POST') { if (q.headers.origin && q.headers.origin !== 'null' && new URL(q.headers.origin).host !== q.headers.host) return json(r, 403, { error: 'origine' }); const now = Date.now(); while (joins.length && now - joins[0] > 36e5) joins.shift(); if (GUEST.size >= MAXF || joins.length >= 30) return html(r, 429, page('Complet', '<h1>C’est complet pour le moment</h1><p>Préviens la famille qui t’a invité.</p>')); let t = ''; for await (const d of q) { t += d; if (t.length > 2000) break; } joins.push(now); const f = newFamily(new URLSearchParams(t).get('nom')); r.setHeader('set-cookie', `ck=${f.S.key}; Path=/; Max-Age=31536000; HttpOnly; ${sec ? 'Secure; ' : ''}SameSite=Lax`); r.writeHead(303, { location: `/?k=${f.S.key}`, 'cache-control': 'no-store' }); return r.end(); }
    if (s?.id) return r.writeHead(303, { location: '/' }), r.end();
    return html(r, 200, page('Les Copains du Monde', `<h1>Bienvenue chez les Copains du Monde !</h1><p>Un jeu pour apprendre des mots, les lettres, les nombres et découvrir le monde${c.nom ? ', avec ' + c.nom.replace(/[<>&"]/g, '') : ''}.</p><p>Ce bouton ouvre un espace réservé à ta famille. Les autres familles ne voient ni les prénoms, ni les photos, ni les messages. Seuls un dessin de profil et ses étoiles apparaissent dans l’image commune de la classe.</p><form method="post"><input name="nom" maxlength="30" placeholder="Nom de la famille (facultatif)"><button>Ouvrir notre espace</button></form><p><small>Le jeu est hébergé chez la famille qui t’invite. Dans ⚙, tu retrouves ton lien personnel et tu peux tout effacer.</small></p>`));
  }
  if (p === '/ecole') { r.setHeader('content-security-policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'none'; frame-ancestors 'none'"); return file(q, r, path.join(PUB, 'ecole.html'), 'no-cache'); }
  if (!s && !/^\/(icon-\d+\.png|ecole\/[a-z]+\.webp)$/.test(p)) return html(r, 403, page('Lien incomplet', '<h1>Ce lien n’est pas complet</h1><p>Ouvre le jeu à la maison, puis Coin des parents, Tablette et micro, et scanne le QR code.</p>'));
  s ||= HOME;
  // adresse fixe à la maison, qui mène toujours au lien sécurisé du moment
  if (p === '/lien') { r.writeHead(302, { location: T.host ? `https://${T.host}/?k=${s.S.key}` : '/', 'cache-control': 'no-store' }); return r.end(); }
  if (p === '/manifest.webmanifest') { r.writeHead(200, { 'content-type': MIME.webmanifest, 'cache-control': 'no-store' }); return r.end(JSON.stringify({ name: 'Les Copains du Monde', short_name: 'Copains', lang: 'fr', start_url: far ? `/?k=${s.S.key}` : '/', scope: '/', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], background_color: '#1ba9c4', theme_color: '#1ba9c4', icons: [192, 512].map(s => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any maskable' })) })); }
  if (p.startsWith('/api/')) {
    if (q.method !== 'GET' && q.headers.origin && new URL(q.headers.origin).host !== q.headers.host) return json(r, 403, { error: 'origine' });
    if (p === '/api/classe' && q.method === 'GET') { const c = CL(); if (!s.id && !c.on && !GUEST.size) return json(r, 200, { off: true }); return json(r, 200, classProject()); }
    if (p === '/api/espace' && q.method === 'DELETE' && s.id) { if (!s.adm(q)) return s.refus(r); GUEST.delete(s.id); await s.flush(); await fsp.rm(s.dir, { recursive: true, force: true }); r.setHeader('set-cookie', 'ck=; Path=/; Max-Age=0'); return json(r, 200, { ok: true }); }
    if (/^\/api\/(salle|partie(\/|$))/.test(p)) return salle(q, r, p, u, s);
    if (p.startsWith('/api/familles') && !s.id) { // réglé depuis la maison seulement, avec le code
      if (!s.adm(q)) return s.refus(r);
      const c = CL(); if (p === '/api/familles' && q.method === 'POST') { const b = await body(q, 2000); if (typeof b.on === 'boolean') c.on = b.on; if (typeof b.moi === 'boolean') c.moi = b.moi; if (typeof b.fixe === 'boolean') c.fixe = b.fixe; if (typeof b.nom === 'string') c.nom = b.nom.trim().slice(0, 40); if (b.code) c.code = randomBytes(8).toString('hex'); if (b.sansCode) GUEST.get(b.sansCode)?.sansCode(); HOME.persist(); fixe(true); }
      const m = /^\/api\/familles\/(f[a-z0-9]+)$/.exec(p); if (m && q.method === 'DELETE') { const f = GUEST.get(m[1]); if (f) { GUEST.delete(m[1]); await f.flush(); await fsp.rm(f.dir, { recursive: true, force: true }); } }
      return json(r, 200, { on: c.on, moi: !!c.moi, fixe: !!c.fixe, nom: c.nom, code: c.code, host: T.host, max: MAXF, stable: stable(), l: [...GUEST.values()].map(f => ({ id: f.id, nom: f.S.nom, n: Object.keys(f.S.profiles).length, t: Math.max(f.S.cree || 0, ...Object.values(f.S.profiles).map(x => x.t || 0)) })) });
    }
    if (p === '/api/access') { r.fixe = CL().fixe ? `${stable()}&k=${s.S.key}` : ''; }
    if (p === '/api/paquet') return paquet(q, r, p);
    return s.api(q, r, p, u);
  }
  if (q.method !== 'GET' && q.method !== 'HEAD') return json(r, 405, { error: 'méthode' });
  const f = path.normalize(path.join(PUB, p === '/' ? 'index.html' : p)); if (!f.startsWith(PUB + path.sep)) return json(r, 404, { error: 'inconnu' });
  { const m = /^\/v\/w_([a-z]{2,20})\.webp$/.exec(p); if (m) { const o = await LX.avoir(m[1]); if (!o) return json(r, 404, { error: 'photo absente' }); r.writeHead(200, { 'content-type': o.t, 'cache-control': 'public, max-age=604800' }); return q.method === 'HEAD' ? r.end() : fs.createReadStream(o.f).on('error', () => r.destroy()).pipe(r); } if (p === '/v/lieux.json') return json(r, 200, await LX.credits()); }
  if (p === '/sw.js') { r.writeHead(200, { 'content-type': MIME.js, 'cache-control': 'no-store' }); return r.end((await fsp.readFile(f, 'utf8')).replaceAll('__VERSION__', VERSION)); }
  return file(q, r, f, /^\/(a|e|f|m|s|p|p0|v|w|x|k|g|d|i)\//.test(p) ? 'public, max-age=604800' : 'no-cache');
}
/* textes et moteur envoyés compressés : trois fois moins à télécharger */
const ZIP = /\.(js|css|html|svg|json|wasm|task|glb|bin|webmanifest)$/, ZC = new Map(), zipped = async (f, st) => { const k = f + st.mtimeMs; if (!ZC.has(k)) { const p = new Promise((ok, ko) => fs.readFile(f, (e, b) => e ? ko(e) : gzip(b, { level: 6 }, (x, z) => x ? ko(x) : ok(z)))); ZC.set(k, p); p.catch(() => ZC.delete(k)); } return ZC.get(k); };
/* jouer sans Internet : la liste des fichiers à garder sur l'appareil, puis des paquets de fichiers mis bout à bout */
let LISTE = null, listeT; const PACK = ['w', 'a', 'e', 'f', 'p', 'p0', 'x', 'k', 'g', 'd', 'i', 's', 'm', 'v'];
const liste = () => { clearTimeout(listeT); listeT = setTimeout(() => LISTE = null, 6e5); listeT.unref(); return LISTE ||= (async () => {
  const M = new Map(), va = async d => { for (const e of await fsp.readdir(path.join(PUB, d), { withFileTypes: true })) { const r = d + '/' + e.name; if (e.isDirectory()) { await va(r); continue; } const f = path.join(PUB, r), st = await fsp.stat(f); let n = st.size, z = false, nom = r;
    if (r.endsWith('.gz')) { const o = await fsp.open(f), b = Buffer.alloc(4); await o.read(b, 0, 4, st.size - 4); await o.close(); n = b.readUInt32LE(); z = true; nom = r.slice(0, -3); }
    M.set('/' + nom, [n, st.size.toString(36) + Math.floor(st.mtimeMs / 1000).toString(36), z]); } };
  for (const d of PACK) await va(d); for (const [k, f] of LX.liste()) { const st = await fsp.stat(f); M.set(`/v/w_${k}.webp`, [st.size, st.size.toString(36) + Math.floor(st.mtimeMs / 1000).toString(36), false, f]); } return M; })().catch(e => { LISTE = null; throw e; }); };
async function paquet(q, r, p) {
  const M = await liste(); if (q.method === 'GET') { const t = Buffer.from(JSON.stringify({ v: VERSION, f: [...M].map(([k, x]) => [k, x[0], x[1]]) })); return gzip(t, { level: 5 }, (e, z) => { r.writeHead(200, { 'content-type': 'application/json', 'content-encoding': 'gzip', 'cache-control': 'no-store', 'content-length': z.length }); r.end(z); }); }
  const { f } = await body(q, 60000), L = (Array.isArray(f) ? f : []).slice(0, 600); if (!L.length || L.some(k => !M.has(k))) return json(r, 409, { error: 'liste' });
  r.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store', 'content-length': L.reduce((n, k) => n + M.get(k)[0], 0) });
  for (const k of L) { const [, , z, ici] = M.get(k), b = await fsp.readFile(ici || path.join(PUB, k) + (z ? '.gz' : '')); if (!r.write(z ? gunzipSync(b) : b)) await new Promise(ok => { r.once('drain', ok); r.once('close', ok); }); if (r.destroyed) return; } r.end();
}
async function file(q, r, f, cc) {
  let st; try { st = await fsp.stat(f); } catch { }
  // dans l'image Docker, ces fichiers sont déjà rangés compressés : ni calcul, ni mémoire, on les envoie tels quels
  if (!st) { let z; try { z = await fsp.stat(f + '.gz'); } catch { } if (z?.isFile()) { const tag = `"${z.size.toString(36)}-${Math.floor(z.mtimeMs).toString(36)}z"`, h = { 'content-type': MIME[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': cc, etag: tag, vary: 'accept-encoding' }; if (q.headers['if-none-match'] === tag) { r.writeHead(304, h); return r.end(); } const ok = /\bgzip\b/.test(q.headers['accept-encoding'] || ''); if (ok) { h['content-encoding'] = 'gzip'; h['content-length'] = z.size; } r.writeHead(200, h); if (q.method === 'HEAD') return r.end(); const s = fs.createReadStream(f + '.gz').on('error', () => r.destroy()); return ok ? s.pipe(r) : s.pipe(createGunzip()).on('error', () => r.destroy()).pipe(r); } }
  if (!st?.isFile()) return json(r, 404, { error: 'introuvable' });
  const tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`, h = { 'content-type': MIME[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': cc, etag: tag, 'accept-ranges': 'bytes' };
  if (q.headers['if-none-match'] === tag) { r.writeHead(304, h); return r.end(); }
  let a = 0, b = st.size - 1, code = 200; const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); // Safari exige les plages pour la musique
  if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, st.size - +m[2]); if (a > b) { r.writeHead(416, { 'content-range': `bytes */${st.size}` }); return r.end(); } code = 206; h['content-range'] = `bytes ${a}-${b}/${st.size}`; }
  if (code === 200 && ZIP.test(f) && /\bgzip\b/.test(q.headers['accept-encoding'] || '')) { const z = await zipped(f, st); h['content-encoding'] = 'gzip'; h.vary = 'accept-encoding'; h['content-length'] = z.length; r.writeHead(200, h); return r.end(q.method === 'HEAD' ? undefined : z); }
  h['content-length'] = b - a + 1; r.writeHead(code, h); if (q.method === 'HEAD') return r.end(); fs.createReadStream(f, { start: a, end: b }).on('error', () => r.destroy()).pipe(r);
}
const safe = (q, r) => handle(q, r).catch(e => { if (!r.headersSent) json(r, e.code >= 400 && e.code < 600 ? e.code : e instanceof URIError || e instanceof TypeError ? 400 : 500, { error: 'erreur' }); else r.destroy(); if (!(e.code >= 400 && e.code < 500)) console.error(e.message); });
try { LX.ouvrir(DATA, JSON.parse(fs.readFileSync(path.join(PUB, 'lieux.json'), 'utf8'))); } catch (e) { console.error('Photos des lieux :', e.message); }
http.createServer(safe).listen(PORT, () => { console.log(`Les Copains du Monde ${VERSION} : http://localhost:${PORT}`); openTunnel(PORT); startFixe({ data: DATA, host: () => T.host, on: () => CL().fixe }); });
let tlsOn = false; if (OUT_HTTPS) try { // certificat fait maison, pour avoir le micro sur le réseau local
  const K = path.join(DATA, 'tls.key'), C = path.join(DATA, 'tls.crt'); if (!fs.existsSync(C) || Date.now() - fs.statSync(C).mtimeMs > 700 * 864e5) execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-days', '800', '-subj', '/CN=Les Copains du Monde', '-addext', 'subjectAltName=DNS:copains.local', '-addext', 'extendedKeyUsage=serverAuth', '-keyout', K, '-out', C], { stdio: 'ignore' }); https.createServer({ key: fs.readFileSync(K), cert: fs.readFileSync(C) }, safe).listen(TLS); tlsOn = true;
} catch (e) { console.error('https local indisponible :', e.message); }
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { closeTunnel(); ear?.kill(); Promise.all([pw, ...all().map(s => s.flush())]).then(() => process.exit(0)); });
