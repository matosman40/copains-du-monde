// Les Copains du Monde — socle : DOM, sons, sauvegarde, écrans, effets
import { ICO } from './icones.js';
import { D } from './data.js';
export { D };
export const LANGS = ['fr', 'en', 'id', 'es'];
export const BUDDY = {
  fr: { e: '🐓', n: 'Coco', c: '#ff6b5e', l: 'Français', cry: 'coq' },
  en: { e: '🐕', n: 'Max', c: '#3f8cff', l: 'English', cry: 'chien' },
  id: { e: '🦧', n: 'Budi', c: '#ff9a2e', l: 'Bahasa Indonesia' },
  es: { e: '🦜', n: 'Paco', c: '#2fae4e', l: 'Español' },
};
/** les huit copains : langue parlée, image, musique */
export const PALS = {
  coco: { l: 'fr', e: '🐓', n: 'Coco', c: '#ff6b5e', m: 'canard', cry: 'coq' }, max: { l: 'en', e: '🐕', n: 'Max', c: '#3f8cff', m: 'poulet', cry: 'chien' }, paco: { l: 'es', e: '🦜', n: 'Paco', c: '#2fae4e', m: 'paco' }, budi: { l: 'id', e: '🦧', n: 'Budi', c: '#ff9a2e', m: 'singes' },
  mathieu: { l: 'fr', s: 1, n: 'Mathieu', c: '#ff8a1f', m: 'manege' },
  shabila: { l: 'id', s: 1, n: 'Shabila', c: '#b06bff', m: 'shabila' }, fira: { l: 'id', s: 1, n: 'Fira', c: '#19b5c9', m: 'fira' }, nena: { l: 'id', s: 1, n: 'Nena', c: '#e0a019', m: 'nena' }, doudou: { l: 'id', s: 1, n: 'Doudou', c: '#ff7ab8', m: 'doudou' },
};
export const CREW = ['mathieu', 'shabila', 'fira', 'nena', 'doudou'], BASE = { fr: 'coco', en: 'max', id: 'budi', es: 'paco' };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const rnd = n => Math.floor(Math.random() * n);
export const pick = a => a[rnd(a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Adaptation à l'appareil ----------
   iPad : image nette et grands boutons. Tablette Android : rendu plus léger et éléments plus petits. Le choix reste sur l'appareil. */
const UA = navigator.userAgent, touch = navigator.maxTouchPoints > 1, isPad = /iPad/.test(UA) || (/Macintosh/.test(UA) && touch), isDroid = /Android/.test(UA), phone = Math.min(window.screen.width, window.screen.height) < 560;
export const DEVICE = isPad ? 'ipad' : phone ? 'tel' : isDroid ? 'android' : 'ordi';
const PROFILE = { ipad: [1.05, 2, false], android: [.9, 1.3, true], tel: [1, 2, isDroid], ordi: [1, 2, false] };
export const dev = JSON.parse((() => { try { return localStorage.getItem('copains-ecran'); } catch { return null; } })() || '{}');
export let lite = false; let NIV = null;
/** qualité 3D : bas, moyen, haut. Choisie seule selon l'appareil, modifiable dans les réglages. */
const QUALI = { bas: { n: 'bas', fin: .5, dpr: 1.1, ombre: 512, herbe: 0, reflet: 0, rayons: 0, grains: 120 }, moyen: { n: 'moyen', fin: 1, dpr: 1.45, ombre: 1024, herbe: 900, reflet: 1, rayons: 1, grains: 220 }, haut: { n: 'haut', fin: 1, dpr: 2, ombre: 2048, herbe: 1800, reflet: 1, rayons: 1, grains: 220 } };
const puce = () => { try { const g = document.createElement('canvas').getContext('webgl2'), e = g?.getExtension('WEBGL_debug_renderer_info'), n = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; g?.getExtension('WEBGL_lose_context')?.loseContext(); return n || ''; } catch { return ''; } };
const devine = l => { if (l) return 'bas'; const m = navigator.deviceMemory || 8, c = navigator.hardwareConcurrency || 4, p = puce(); if (/SwiftShader|llvmpipe|Mali-[4T]|Mali-G5[12]|Adreno \(TM\) [3-5]\d\d|PowerVR/i.test(p)) return 'bas'; return !isDroid && !phone && (isPad ? /M\d|A1[4-9]/.test(p) : c >= 8 && m >= 8 && /RTX|GTX|Radeon RX|Apple M|Arc/i.test(p)) ? 'haut' : 'moyen'; };
const lu = () => { try { return localStorage.getItem('copains-niveau'); } catch { return null; } }; export const baisse = () => { const n = niveau().n === 'haut' ? 'moyen' : 'bas'; if (dev.detail) return; NIV = QUALI[n]; try { localStorage.setItem('copains-niveau', n); } catch { } }; // la tablette a peiné : on s'en souvient
export const niveau = () => { const v = { leger: 'bas', fin: 'haut' }[dev.detail] || dev.detail; return QUALI[v] || (NIV ||= (dev.detail === undefined || dev.detail === '' ? QUALI[lu()] : null) || QUALI[devine(PROFILE[DEVICE][2] && DEVICE === 'tel' ? (navigator.deviceMemory || 4) <= 4 : (navigator.deviceMemory || 8) <= 3)]); };
export function applyDevice() {
  const [z, r, l] = PROFILE[DEVICE], size = { grand: 1.08, normal: 1, petit: .84 }[dev.size] || z; lite = dev.detail === 'fin' ? false : QUALI[dev.detail] ? dev.detail === 'bas' : dev.detail ? dev.detail === 'leger' : l || (navigator.deviceMemory || 8) <= 3;
  const root = document.documentElement; root.style.setProperty('--z', size); root.className = 'd-' + DEVICE + (lite ? ' lite' : ''); applyDevice.r = lite ? Math.min(1.3, r) : r;
}
export function setDevice(k, v) { dev[k] = v; if (k === 'detail') { NIV = null; try { localStorage.removeItem('copains-niveau'); } catch { } } try { localStorage.setItem('copains-ecran', JSON.stringify(dev)); } catch { } applyDevice(); dispatchEvent(new Event('resize')); }
export const dpr = () => Math.min(applyDevice.r || 2, devicePixelRatio || 1);
applyDevice();

/* ---------- DOM ---------- */
export function h(tag, attrs, ...kids) {
  const [t, ...cls] = tag.split('.'); const el = document.createElement(t || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && typeof v !== 'string' || k === 'value' && t === 'textarea') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) el.append(c);
  return el;
}
const code = e => [...e].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).filter(c => c !== 'fe0f').join('-');
/** image d'un objet ; ui : icône de l'interface quand elle existe ; « a:fox » : portrait 3D d'un ami du jardin */
export const eurl = e => 'e/' + code(e) + '.webp'; const plain0 = e => e.replace(/\ufe0f/g, '');
export const iurl = e => e.startsWith('a:') ? `d/a_${e.slice(2)}.webp` : ICO[plain0(e)] ? `i/${ICO[plain0(e)]}.svg` : eurl(e);
export const em = (e, cls = '') => h('img' + (cls ? '.' + cls : ''), { src: iurl(e), alt: '', draggable: 'false' });
export const obj = (e, cls = '') => h('img' + (cls ? '.' + cls : ''), { src: eurl(e), alt: '', draggable: 'false' });
export const ico = (n, cls = '') => h('img' + (cls ? '.' + cls : ''), { src: `i/${n}.svg`, alt: '', draggable: 'false' });
const SPLAT = 'M50 6c14-6 22 6 30 12s16 10 12 26 6 18-2 30-22 8-32 16-24 6-32-4S6 76 6 60s-4-20 6-32S36 12 50 6z';
export function picOf(it, cls = 'pic') {
  if (!it.e.startsWith('#')) return obj(it.e, cls);
  const s = h('span.' + cls + '.splat', { html: `<svg viewBox="0 0 100 100"><path d="${SPLAT}" fill="${it.e}" stroke="rgba(35,52,77,.18)" stroke-width="2"/><path d="M28 34c4-10 12-14 20-15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/></svg>` });
  return s;
}
const SHEET = { poses: ['repos', 'coucou', 'joie', 'colere', 'triste', 'victoire', 'defaite', 'fachee'], visages: ['neutre', 'contente', 'tres_joyeuse', 'fachee', 'colere', 'triste', 'surprise', 'clin'] };
/** personnage dessiné : .pose(nom), .face(nom), .walk(vrai/faux) */
export const dossier = () => dev.perso === 'dessin' ? 'p0' : 'p'; // en relief, ou les dessins d'origine
const pretes = new Set(); // la marche est chargée d'avance : sinon le personnage disparaît au premier pas
export function sprite(id, cls = '') {
  if (!pretes.has(id)) { pretes.add(id); for (const k of ['marche', 'poses']) { const i = new Image(); i.src = `${dossier()}/${id}-${k}.webp`; i.decode?.().catch(() => { }); (sprite.gardes ||= []).push(i); } }
  const el = h('span.spr' + (cls ? '.' + cls : ''), { 'aria-hidden': 'true' }); let iv, now = 'repos';
  const set = (sheet, i) => { el.style.backgroundImage = `url(${dossier()}/${id}-${sheet}.webp)`; el.style.backgroundPosition = `${i % 4 / 3 * 100}% ${i > 3 ? 100 : 0}%`; el.dataset.k = sheet; };
  el.pose = (n, ms) => { clearInterval(iv); set('poses', Math.max(0, SHEET.poses.indexOf(n))); if (ms) { clearTimeout(el._t); el._t = setTimeout(() => el.pose(now), ms); } else now = n; return el; };
  el.face = n => { clearInterval(iv); set('visages', Math.max(0, SHEET.visages.indexOf(n))); return el; };
  el.walk = (on, front) => { clearInterval(iv); if (!on) return el.pose('repos'); let f = 0; const st = () => { set('marche', (front ? 0 : 4) + f++ % 4); }; st(); iv = setInterval(() => el.isConnected ? st() : clearInterval(iv), 150); return el; };
  return el.pose('repos');
}
export const palPic = (id, cls = '') => PALS[id].s ? sprite(id, cls) : em(PALS[id].e, cls);
export const word = (it, l) => it[l];
export const allItems = D.themes.flatMap(t => t.items);
export const itemById = Object.fromEntries([...allItems, ...D.extra].map(i => [i.i, i]));

/* ---------- Bouton : réagit au premier contact, sans double déclenchement ---------- */
export function tap(el, fn) {
  el.addEventListener('click', e => { e.preventDefault(); if (el.dataset.busy) return; fn(e); });
  el.addEventListener('pointerdown', () => { el.classList.add('down'); snd.pop(.35); });
  for (const v of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(v, () => el.classList.remove('down'));
  return el;
}
export const btn = (cls, content, fn, label) => tap(h('button.btn' + (cls ? '.' + cls : ''), { type: 'button', 'aria-label': label || null }, content), fn);

/* ---------- Sauvegarde : sur l'appareil, puis sur le serveur ---------- */
const LS = 'copains1';
export const db = { profiles: {}, set: {}, cur: null };
const DEF = { maj: true, jour: true, actu: true, zone: 'A', ui: 'fr', langs: ['fr', 'en', 'id', 'es'], limit: 0, music: .5, voice: 1, cursive: false, pen: true, left: false, ecoute: true, maxnum: 'auto', niv: 'auto', track: 'auto', trad: true, pause: true, camera: true, chat: true, lien: false, web: true, jeux: false, prenom: false };
// réglages propres à chaque enfant : langue des consignes, langues apprises, niveau…
export const OWN = ['ui', 'langs', 'niv', 'maxnum', 'cursive', 'trad', 'adulte', 'base'];
export const setg = k => (OWN.includes(k) ? P()?.cfg?.[k] : undefined) ?? db.set[k] ?? DEF[k];
export const P = () => db.profiles[db.cur];
/** copain choisi par l'enfant, s'il parle une langue encore active */
export function pal() { const p = P(), ls = setg('langs'); if (!p) return 'coco'; if (p.pal && ls.includes(PALS[p.pal].l)) return p.pal; const l = ls.includes(p.lang) ? p.lang : ls[0]; return { fr: 'mathieu', id: 'shabila' }[l] || BASE[l]; }
export function setPal(id) { P().pal = id; P().lang = PALS[id].l; save(); }
/** un enfant indonésien reçoit les consignes en indonésien et apprend le français avec les mêmes personnages */
export const target = () => setg('ui') === 'id' ? 'fr' : 'id';
export const track = () => { const t = setg('track'); return t === 'auto' ? PALS[pal()].m : t; };
export function newProfile(name, avatar, color, cfg = {}) {
  const id = 'p' + Date.now().toString(36) + rnd(1e6).toString(36);
  db.profiles[id] = { id, name, avatar, color, cfg, lang: (cfg.langs || ['fr'])[0], stars: 0, words: {}, glyphs: {}, skills: {}, pets: [], garden: {}, days: {}, t: Date.now() };
  save(); return id;
}
try { Object.assign(db, JSON.parse(localStorage.getItem(LS) || '{}')); } catch { }
/* le laissez-passer de l'espace admin : gardé en mémoire seulement, ajouté aux demandes faites au serveur */
export const ADM = { t: '', fin: 0 }; { const f0 = window.fetch.bind(window); window.fetch = (u, o = {}) => ADM.t && typeof u === 'string' && /^\/?api\//.test(u) ? f0(u, { ...o, headers: { ...(o.headers || {}), 'x-admin': ADM.t } }) : f0(u, o); }
export let online = false; let saveT;
export function save(touch = true) {
  if (touch && P()) P().t = Date.now();
  try { localStorage.setItem(LS, JSON.stringify(db)); } catch { }
  clearTimeout(saveT); saveT = setTimeout(push, 1500);
}
async function push() {
  try {
    const r = await fetch('api/state', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sp: db.sp, profiles: db.profiles, set: db.set }) });
    online = r.ok;
  } catch { online = false; }
}
export async function pull() {
  try {
    const r = await fetch('api/state', { cache: 'no-store', signal: AbortSignal.timeout(4000) }); if (!r.ok) return;
    const s = await r.json(); online = true;
    if (s.sp && s.sp !== (db.sp || 'maison')) { // autre famille sur le même appareil : on ne mélange jamais les profils
      try { localStorage.setItem(LS + ':' + (db.sp || 'maison'), JSON.stringify(db)); const o = JSON.parse(localStorage.getItem(LS + ':' + s.sp) || '{}'); db.profiles = o.profiles || {}; db.set = o.set || {}; } catch { db.profiles = {}; db.set = {}; } db.cur = null; } db.sp = s.sp;
    for (const id of s.deleted || []) { delete db.profiles[id]; if (db.cur === id) db.cur = null; }
    for (const [id, p] of Object.entries(s.profiles || {})) if (!db.profiles[id] || p.t > db.profiles[id].t) db.profiles[id] = p;
    if ((s.set?.t || 0) > (db.set.t || 0)) db.set = s.set;
    save(false); Object.assign(family, await (await fetch('api/voix', { cache: 'no-store' })).json());
  } catch { }
}
export function setSetting(k, v) { if (OWN.includes(k) && P()) { (P().cfg ||= {})[k] = v; save(); return; } db.set[k] = v; db.set.t = Date.now(); save(false); }
export const today = () => new Date().toLocaleDateString('sv');

/* ---------- Niveaux adaptatifs et répétition espacée ---------- */
export const skill = k => (P().skills[k] ||= { n: 0, ok: 0, up: 0, down: 0, lv: 0 });
export function score(k, ok, max = 4) {
  const s = skill(k); s.n++;
  if (ok) { s.ok++; s.up++; s.down = 0; if (s.up >= 4 && s.lv < max) { s.lv++; s.up = 0; } }
  else { s.up = 0; s.down++; if (s.down >= 3 && s.lv > 0) { s.lv--; s.down = 0; } }
  save();
}
/** niveau scolaire estimé : 0 maternelle, 1 grande section, 2 CP, 3 CE1. Il monte tout seul avec les réussites, ou se fixe dans le coin des parents */
export function niv() { const s = setg('niv'); return s !== 'auto' ? Math.min(3, +s) : Math.max(+(setg('base') || 0), grow()); }
function grow() {
  const p = P(); if (!p) return 0; const maj = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c => (p.glyphs['maj' + c]?.ok || 0) >= 2).length, lv = k => p.skills[k]?.lv || 0;
  return maj >= 20 && lv('plus') >= 3 && lv('lire') >= 3 ? 3 : maj >= 13 && (lv('plus') >= 2 || lv('compter') >= 3) ? 2 : maj >= 6 && lv('compter') >= 1 ? 1 : 0;
}
export const capN = () => { const m = setg('maxnum'); return m === 'auto' ? [10, 10, 20, 100][niv()] : +m; };
/** pièces gagnées selon la qualité : 1, 2 ou 3 étoiles */
export function award(q, from) { const p = P(); p.coins = (p.coins || 0) + q; save(); const c = $('.purse b'); if (from?.isConnected && c) { const a = from.getBoundingClientRect(), b = c.getBoundingClientRect(); for (let i = 0; i < q; i++) { const m = em('🪙', 'coinfly'); m.style.cssText = `left:${a.x + a.width / 2 - 24}px;top:${a.y + a.height / 2 - 24}px;transition-delay:${i * 110}ms`; document.body.append(m); requestAnimationFrame(() => requestAnimationFrame(() => { m.style.transform = `translate(${b.x - a.x - a.width / 2}px,${b.y - a.y - a.height / 2}px) scale(.6)`; m.style.opacity = .9; })); setTimeout(() => { m.remove(); snd.tick(20 + i * 6); c.textContent = p.coins - q + i + 1; c.parentNode.classList.remove('jump'); void c.offsetWidth; c.parentNode.classList.add('jump'); }, 640 + i * 110); } } else if (c) c.textContent = p.coins; }
export const purse = () => h('div.stars.purse.sel', null, em('🪙'), h('b', null, P().coins || 0));
export const starRow = (q, cls = '') => h('div.srow' + cls, { 'aria-label': q + ' étoiles sur 3' }, ...[0, 1, 2].map(i => { const e = em('⭐', i < q ? 'in' : 'no'); e.style.animationDelay = i * 160 + 'ms'; return e; }));
const GAP = [0, .02, .7, 2, 5, 12]; // jours avant de revoir un mot, selon sa « boîte »
export function markWord(l, id, ok) {
  const w = (P().words[l + ':' + id] ||= { n: 0, ok: 0, b: 0 }); w.n++; w.t = Date.now();
  if (ok) { w.ok++; w.b = Math.min(5, w.b + 1); } else w.b = Math.max(0, w.b - 1);
  save();
}
export const wstat = (l, id) => P().words[l + ':' + id];
export function pickWords(l, items, k) {
  const now = Date.now(), sc = it => {
    const w = wstat(l, it.i); if (!w) return 50 + Math.random() * 20;
    const late = (now - w.t) / 864e5 - GAP[w.b]; return (late > 0 ? 100 - w.b * 8 : 10 - w.b) + Math.random() * 25;
  };
  return items.map(i => [sc(i), i]).sort((a, b) => b[0] - a[0]).slice(0, k).map(x => x[1]);
}

/* ---------- Son ---------- */
const AC = window.AudioContext || window.webkitAudioContext;
export const au = { ctx: null, voice: null, fx: null, mus: null };
const cache = new Map(); let talking = null, musicEl = null, unlocked = false;
export function unlock() {
  if (!au.ctx) {
    au.ctx = new AC({ latencyHint: 'interactive' });
    const g = () => { const n = au.ctx.createGain(); n.connect(au.ctx.destination); return n; };
    au.voice = g(); au.fx = g(); au.mus = g(); au.fx.gain.value = .55; volumes();
    try { navigator.audioSession.type = 'playback'; } catch { }
  }
  if (au.ctx.state !== 'running') au.ctx.resume();
  if (!unlocked) { unlocked = true; music(track()); }
}
addEventListener('pointerdown', unlock, { capture: true });
addEventListener('touchend', unlock, { capture: true });
document.addEventListener('visibilitychange', () => { if (!musicEl) return; if (document.hidden) { musicEl.pause(); hush(); } else if (unlocked && setg('music') > 0 && !quiet) musicEl.play().catch(() => { }); });
let quiet = false;
export function volumes() { if (!au.ctx) return; au.voice.gain.value = setg('voice') * 1.25; au.mus.gain.value = musicLevel(); }
const musicLevel = () => quiet ? 0 : setg('music') * .42 * (talking ? .3 : 1);
const duck = () => au.mus && au.mus.gain.setTargetAtTime(musicLevel(), au.ctx.currentTime, .12);
export function music(name) {
  if (!au.ctx) return;
  if (!musicEl) { musicEl = new Audio(); musicEl.loop = true; musicEl.preload = 'auto'; au.ctx.createMediaElementSource(musicEl).connect(au.mus); }
  if (!musicEl.src.endsWith(`/${name}.mp3`)) musicEl.src = `m/${name}.mp3`;
  volumes(); if (setg('music') > 0 && !quiet) musicEl.play().catch(() => { }); else musicEl.pause();
}
export function musicQuiet(q) { quiet = q; duck(); if (musicEl) q ? setTimeout(() => quiet && musicEl.pause(), 300) : music(track()); }
/** une attente ne dure jamais plus que prévu : réseau lent, son coupé par la tablette… le jeu continue */
export const limit = (p, ms) => new Promise((ok, ko) => { const t = setTimeout(() => ko(Error('trop long')), ms); Promise.resolve(p).then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); ko(e); }); });
export const LOG = []; export const oops = (w, e) => { const m = `${new Date().toLocaleTimeString('fr-FR')} ${w} : ${e?.stack || e}`.slice(0, 500); console.error(m); LOG.push(m); if (LOG.length > 30) LOG.shift(); try { localStorage.setItem('copains-journal', JSON.stringify(LOG)); } catch { } };
try { LOG.push(...JSON.parse(localStorage.getItem('copains-journal') || '[]')); } catch { }
addEventListener('error', e => e.message && oops(screen?.name || 'départ', e.error || e.message)); addEventListener('unhandledrejection', e => oops(screen?.name || 'départ', e.reason));
const brut = b => limit(new Promise((ok, ko) => au.ctx.decodeAudioData(b, ok, ko)), 5000);
// les voix sont en Opus ; un vieux Safari qui ne le lit pas reçoit un décodeur, une seule fois
let sansOpus = false, OD = null, file2 = Promise.resolve(); const opus = b => file2 = file2.catch(() => { }).then(async () => { OD ||= new Promise((ok, ko) => { const s = h('script', { src: 'x/opus.js', charset: 'UTF-8' }); s.onload = () => { const d = new window['ogg-opus-decoder'].OggOpusDecoder(); d.ready.then(() => ok(d), ko); }; s.onerror = ko; document.head.append(s); }); const d = await OD, r = await d.decodeFile(new Uint8Array(b)), a = au.ctx.createBuffer(1, r.samplesDecoded, r.sampleRate); a.copyToChannel(r.channelData[0], 0); await d.reset(); return a; });
export const decode = async b => { const o = new Uint8Array(b, 0, 4), ogg = o[0] === 79 && o[1] === 103 && o[2] === 103; if (!ogg) return brut(b); if (sansOpus || globalThis.__sansOpus) return opus(b); const c = b.slice(0); try { return await brut(b); } catch { const r = await opus(c); sansOpus = true; return r; } };
// les sons décodés pèsent lourd : on garde les deux dernières minutes, pas plus
let secondes = 0; const place = () => { for (const [u, p] of cache) { if (secondes < 130 && cache.size < 160) break; cache.delete(u); secondes -= p.d || 0; } };
export async function load(url) {
  if (cache.has(url)) { const b = cache.get(url); cache.delete(url); cache.set(url, b); return b; }
  const p = limit(fetch(url).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), 12000).then(decode);
  cache.set(url, p); p.then(b => { if (cache.get(url) !== p) return; p.d = b.duration; secondes += p.d; place(); }, () => cache.delete(url));
  return p;
}
export const preload = (...keys) => { if (au.ctx) for (const k of keys) load(k).catch(() => { }); };
function start(buf, out, rate = 1, gain = 1) {
  const s = au.ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const g = au.ctx.createGain(); g.gain.value = gain; s.connect(g).connect(out); s.start(); return s;
}
let ann = null, file = 0;
/** dit le nom de ce que l'enfant vient de toucher ; la phrase suivante attend son tour */
export function annonce(url) { if (!au.ctx) return; ann = null; const p = voice(url); const a = ann = limit(p, 2800).catch(() => { }).then(() => { if (ann === a) ann = null; }); }
export function hush() { file++; if (ann) return; if (talking) { const t = talking; talking = null; try { t.s?.stop(); } catch { } t.done(); duck(); } }
// une seule voix à la fois ; la promesse se termine à la fin du son
let vseq = 0; export const seq = () => vseq;
export function voice(url, rate = 1, backup) {
  vseq++; hush(); if (!au.ctx) return Promise.resolve(); if (ann) { const n = file; return ann.then(() => n === file ? voice(url, rate, backup) : undefined); }
  return new Promise(res => {
    const me = talking = { done: res }; duck();
    const end = () => { if (talking === me) { talking = null; duck(); } res(); };
    if (au.ctx.state !== 'running') au.ctx.resume().catch(() => { }); limit(load(url), 4000).then(b => { if (talking !== me) return res(); me.s = start(b, au.voice, rate); me.s.onended = end; document.dispatchEvent(new CustomEvent('talk', { detail: b.duration / rate })); setTimeout(end, b.duration / rate * 1000 + 400); }).catch(() => { if (backup && talking === me) { talking = null; voice(backup, rate).then(res); } else end(); });
  });
}
export const av = (l, k) => `a/${l}/${k}.ogg`;
export const family = {}; // voix de la famille : « id/w_chat » → date
export const say = (l, k) => { const f = family[l + '/' + k]; return f ? voice(`api/voix/${l}/${k}.wav?${f}`, 1, av(l, k)) : sayAs(pal(), l, k); };
/** chaque copain a sa voix ; s'il n'a pas cette phrase, la voix de la langue la dit */
export const sayAs = (who, l, k) => voice(BASE[l] === who ? av(l, k) : PALS[who].l === l || (l === 'fr' && /^[ihz]_/.test(k)) || (who === 'shabila' && l === 'id') ? `a/${who}-${l}/${k}.ogg` : av(l, k), 1, av(l, k));
export const tell = k => { const u = setg('ui'), w = pal(); return u === 'id' && w !== 'budi' ? sayAs('shabila', 'id', 'i_' + k) : say(u, 'i_' + k); };
export const txt = k => (D.ins[k]?.[setg('ui')] || '').replace(/ ([!?:;])/g, '\u00a0$1');
export async function fx(name, rate = 1, gain = 1) { if (!au.ctx) return; try { start(await load(`s/${name}.mp3`), au.fx, rate, gain); } catch { } }
function tone(f, t, d, g, type = 'sine', f2) {
  if (!au.ctx) return; const o = au.ctx.createOscillator(), n = au.ctx.createGain(), T = au.ctx.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d);
  n.gain.setValueAtTime(0, T); n.gain.linearRampToValueAtTime(g, T + .008); n.gain.exponentialRampToValueAtTime(.0008, T + d); o.connect(n).connect(au.fx); o.start(T); o.stop(T + d + .05);
}
let ladder = 0;
export const snd = {
  pop: (g = 1) => tone(420, 0, .09, .22 * g, 'sine', 900),
  good: () => { fx('n' + [0, 2, 4, 5, 7][ladder % 5], 1, 1.1); setTimeout(() => fx('n' + [4, 5, 7, 7, 7][ladder % 5], 1, 1.1), 110); ladder++; },
  no: () => { tone(300, 0, .16, .16, 'triangle', 240); tone(240, .13, .22, .14, 'triangle', 190); },
  win: () => fx('win'), small: () => fx('small'), up: () => tone(500, 0, .25, .18, 'sine', 1300),
  tick: i => tone(700 + i * 14, 0, .05, .07), whoosh: () => tone(900, 0, .3, .08, 'sine', 220),
  flip: () => tone(260, 0, .08, .2, 'triangle', 520),
};
export const note = (i, g = 1.5) => fx('n' + i, 1, g);
let lastB = 0, lastE = 0;
// les félicitations sont dans la langue du copain : l'enfant les comprend au ton
export const praise = () => { const w = pal(); lastB++; return PALS[w].s ? voice(`a/${w}-${PALS[w].l}/h_b${lastB % 3 + 1}.ogg`) : say(PALS[w].l, 'i_bravo' + (lastB % 8 + 1)); };
export const cheerUp = () => { lastE = (lastE + 1) % 3; return tell('encore' + (lastE + 1)); };
/** son en WAV mono, silences coupés, volume égalisé */
export function toWav(buf, R = 16000) {
  const x = buf.getChannelData(0), k = buf.sampleRate / R, n = Math.floor(x.length / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.floor(i * k); j < (i + 1) * k && j < x.length; j++) { s += x[j]; c++; } y[i] = s / (c || 1); }
  const W = 160, e = []; for (let i = 0; i + W < n; i += W) { let s = 0; for (let j = 0; j < W; j++) s += y[i + j] ** 2; e.push(Math.sqrt(s / W)); } const mx = Math.max(...e, 0); if (mx < .008) return null; const on = e.map(v => v > mx * .08), a = Math.max(0, on.indexOf(true) * W - 1500), b = Math.min(n, on.lastIndexOf(true) * W + 3200), pk = y.reduce((m, v) => Math.max(m, Math.abs(v)), 0), g = Math.min(8, .85 / pk), z = y.slice(a, b);
  const d = new DataView(new ArrayBuffer(44 + z.length * 2)), t = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))); t(0, 'RIFF'); d.setUint32(4, 36 + z.length * 2, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, R, true); d.setUint32(28, R * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); t(36, 'data'); d.setUint32(40, z.length * 2, true); z.forEach((v, i) => d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v * g * Math.min(1, i / 200, (z.length - i) / 600))) * 32767, true));
  let s = ''; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
}
const slug = s => s.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');
/** un prénom : sa vraie voix si elle existe, sinon celle de la tablette */
export const ditNom = async n => { const s = slug(n); if (D.names.includes(s)) return voice(av('fr', 'p_' + s)); return Promise.race([(await import('./ensemble.js')).sayText(n, setg('ui')), new Promise(r => setTimeout(r, 4000))]); };
export async function callName(kind = 'p') {
  const s = slug(P().name), w = pal(); if (PALS[w].s && D.names.includes(s)) return kind === 'b' ? praise() : voice(`a/${w}-${PALS[w].l}/p_${s}.ogg`, 1, av('fr', 'p_' + s));
  if (D.names.includes(s)) return say('fr', kind + '_' + s);
  return kind === 'p' ? tell('bonjour') : praise();
}

/* ---------- Écrans ---------- */
export const app = $('#app');
let screen = null;
export const routes = {};
export function go(name, args = {}) {
  hush(); if (screen) { screen.alive = false; screen.clean.forEach(f => { try { f(); } catch { } }); screen.el.classList.add('out'); const o = screen.el; setTimeout(() => o.remove(), 260); }
  if (quiet && name !== 'musique' && name !== 'parler') musicQuiet(false);
  const el = h('section.screen.s-' + name); const ctx = {
    name, args, el, alive: true, clean: [],
    on(t, ev, f, o) { t.addEventListener(ev, f, o); ctx.clean.push(() => t.removeEventListener(ev, f, o)); },
    // une attente d'un écran quitté ne reprend jamais
    wait: ms => new Promise(r => setTimeout(() => ctx.alive && r(), ms)),
    live: p => new Promise(r => Promise.resolve(p).catch(e => oops(name, e)).then(v => ctx.alive && r(v))),
  };
  screen = ctx; app.append(el); if (fresh && /^(carte|profils|adulte)$/.test(name)) { location.reload(); return ctx; }
  // un écran qui casse ne laisse jamais l'enfant devant une page vide : retour au menu
  const lost = e => { oops(name, e); if (ctx.alive && el.isConnected) setTimeout(() => ctx.alive && go(name === 'carte' || !P() ? 'profils' : 'carte'), 400); }; try { Promise.resolve(routes[name](ctx, args)).catch(lost); } catch (e) { lost(e); } document.dispatchEvent(new CustomEvent('ecran', { detail: el })); return ctx;
}
export const current = () => screen;
let fresh = false; if ('serviceWorker' in navigator && navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => fresh = true); // nouvelle version : prise au prochain passage par la carte

/* ---------- Mascotte qui parle ---------- */
export function buddy(ctx, l, key) {
  const w = pal(), spr = PALS[w].s, img = palPic(w, 'b-img'), bub = h('p.bubble'), el = h('div.buddy' + (spr ? '.perso' : ''), { style: `--c:${PALS[w].c}` }, h('button.b-btn', { type: 'button', 'aria-label': 'Répéter' }, h('i.b-sh'), img), bub);
  const o = {
    el, key, img, again: null,
    text(t) { bub.textContent = t; bub.classList.toggle('on', !!t); clearTimeout(o.bt); if (t) o.bt = setTimeout(() => bub.classList.remove('on'), 6500); }, // la bulle ne cache pas le jeu
    async say(k) { o.key = k; o.text(txt(k)); return ctx.live(tell(k)); },
    jump() { if (spr) img.pose(pick(['joie', 'victoire']), 1500); img.classList.remove('jump'); void img.offsetWidth; img.classList.add('jump'); },
  };
  tap($('.b-btn', el), () => { o.jump(); if (o.again) o.again(); else if (o.key) o.say(o.key); });
  ctx.on(document, 'talk', e => { if (spr && !/joie|victoire/.test(img._p || '')) img.pose('coucou', Math.max(500, e.detail * 1000)); img.style.setProperty('--n', Math.max(1, Math.round(e.detail / .32))); img.classList.remove('talk'); void img.offsetWidth; img.classList.add('talk'); });
  // si l'enfant décroche, le copain le rappelle doucement (au plus trois fois)
  let calls = 0, last = Date.now(); ctx.on(window, 'pointerdown', () => { last = Date.now(); calls = 0; }, true);
  const iv = setInterval(() => { if (document.hidden || talking || calls > 2 || Date.now() - last < 16000 + calls * 14000) return; calls++; last = Date.now(); o.jump(); showHand(ctx, demoOf(ctx, o.g)); if (o.again && calls < 3) o.again(); else tell('la'); }, 1500); ctx.clean.push(() => clearInterval(iv));
  return o;
}

/* ---------- Une main montre le geste : on comprend sans lire ni connaître la langue ---------- */
export async function showHand(ctx, d) {
  if (!d?.a?.isConnected || $('.hand', ctx.el)) return; const m = em('👆', 'hand'), A = d.a.getBoundingClientRect(), B = d.b?.isConnected ? d.b.getBoundingClientRect() : null, c = r => [r.x + r.width * .5, r.y + r.height * .55]; if (!A.width) return; const [x, y] = c(A); m.style.left = x + 'px'; m.style.top = y + 'px'; ctx.el.append(m); const off = () => m.remove(); ctx.el.addEventListener('pointerdown', off, { once: true, capture: true });
  for (let k = 0; k < 2 && m.isConnected && ctx.alive; k++) { if (B) { const [u, v] = c(B); m.style.transition = 'none'; m.style.transform = 'translateY(-14px)'; await sleep(260); m.style.transform = 'none'; await sleep(220); m.style.transition = 'transform 1s ease-in-out'; m.style.transform = `translate(${u - x}px,${v - y}px)`; await sleep(1200); await sleep(350); } else if (d.write) { m.src = eurl('✏'); m.classList.add('scrib'); await sleep(1800); } else { m.classList.remove('taph'); void m.offsetWidth; m.classList.add('taph'); await sleep(1100); } } off();
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
/** ce que la main doit montrer sur cet écran */
export function demoOf(ctx, g) { const q = s => $$(s, ctx.el).find(e => e.offsetParent && !e.classList.contains('off') && !e.dataset.lock); if (g?.demo) return g.demo(); if (ctx.demo) return ctx.demo(); const w = q('.nbox:not(.wet)'); if (w) return { a: w, write: 1 }; const m = q('.mic.wait'); if (m) return { a: m }; const th = q('.g-count .thing:not(.hit)'); if (th) return { a: th }; const a = q('.hint') || q('.next') || q('.flip:not(.up)') || q('.bub') || q('.card') || q('.basket') || q('.tile') || q('.mt') || q('.isl'); return a ? { a } : null; }

/* ---------- Particules ---------- */
const cv = $('#fx'), cx = cv.getContext('2d'); let parts = [], running = false;
const fit = () => { const r = dpr(); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); };
addEventListener('resize', fit); fit();
const COL = ['#ff6b5e', '#ffc83d', '#3f8cff', '#2fae4e', '#b06bff', '#ff7ab8'];
function loop() {
  cx.clearRect(0, 0, innerWidth, innerHeight); parts = parts.filter(p => p.t < p.d);
  for (const p of parts) {
    p.t += 1 / 60; p.vy += p.g; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.a += p.va; const k = p.t / p.d;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; cx.fillStyle = p.c; const s = p.s;
    if (p.k === 'star') { cx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .45 : s, a = i * Math.PI / 5; cx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } cx.fill(); }
    else if (p.k === 'dot') { cx.beginPath(); cx.arc(0, 0, Math.max(0, s * (1 - k)), 0, 7); cx.fill(); }
    else { cx.scale(1, Math.cos(p.t * p.f)); cx.fillRect(-s * .5, -s * .3, s, s * .6); }
    cx.restore();
  }
  if (parts.length) requestAnimationFrame(loop); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
}
export function burst(x, y, n = 18, k = 'star', o = {}) {
  if (calm) n = Math.ceil(n / 4); else if (lite) n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (o.v || 7) * (.35 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 2), g: o.g ?? .22, a: a, va: (Math.random() - .5) * .3, s: (o.s || 11) * (.6 + Math.random() * .8), c: o.c || pick(COL), k, t: 0, d: (o.d || .9) * (.7 + Math.random() * .6), f: 6 + Math.random() * 8 }); }
  if (!running) { running = true; requestAnimationFrame(loop); }
}
export const burstOn = (el, n, k, o) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n, k, o); };
export function confetti() { for (let i = 0; i < (calm ? 1 : 5); i++) setTimeout(() => { burst(innerWidth * (.1 + .2 * i), innerHeight * .25, 26, 'paper', { v: 11, up: 5, g: .16, d: 2.2, s: 15 }); }, i * 130); }

/* ---------- Temps de jeu ---------- */
let lastAct = Date.now(), secs = 0; addEventListener('pointerdown', () => lastAct = Date.now(), true);
export let bonus = 0; export const addTime = m => { bonus = playedToday() + m; };
export const playedToday = () => (P()?.days[today()] || 0) / 60;
let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); save(false); } else if (hid && Date.now() - hid > 20 * 6e4 && P()) go('profils'); });
setInterval(() => {
  if (!P() || document.hidden || Date.now() - lastAct > 60000 || ['profils', 'parents', 'dodo'].includes(screen?.name)) return;
  P().days[today()] = (P().days[today()] || 0) + 5; if (++secs % 6 === 0) save();
}, 5000);
export const timeUp = () => { const l = Math.max(setg('limit') || 0, setg('limit') ? bonus : 0); return !!setg('limit') && playedToday() >= l; };

for (const ev of ['gesturestart', 'contextmenu', 'dragstart', 'selectstart']) document.addEventListener(ev, e => { if (!e.target.closest?.('input,textarea,.sel')) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });

/** photo d'un lieu : dans le jeu, ou gardée par le serveur de la maison */
export const vu = k => D.places.find(p => p.i === k)?.n ? `v/w_${k}.webp` : `v/${k}.webp`;
