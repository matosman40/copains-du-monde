// Les Copains du Monde — socle : DOM, sons, sauvegarde, écrans, effets
import { D } from './data.js';
export { D };
export const LANGS = ['fr', 'en', 'id', 'es'];
export const BUDDY = {
  fr: { e: '🐓', n: 'Coco', c: '#ff6b5e', l: 'Français', cry: 'coq' },
  en: { e: '🐕', n: 'Max', c: '#3f8cff', l: 'English', cry: 'chien' },
  id: { e: '🦧', n: 'Budi', c: '#ff9a2e', l: 'Bahasa Indonesia' },
  es: { e: '🦜', n: 'Paco', c: '#2fae4e', l: 'Español' },
};
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const rnd = n => Math.floor(Math.random() * n);
export const pick = a => a[rnd(a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- DOM ---------- */
export function h(tag, attrs, ...kids) {
  const [t, ...cls] = tag.split('.'); const el = document.createElement(t || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) el.append(c);
  return el;
}
export const eurl = e => 'e/' + [...e].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).filter(c => c !== 'fe0f').join('-') + '.webp';
export const em = (e, cls = '') => h('img' + (cls ? '.' + cls : ''), { src: eurl(e), alt: '', draggable: 'false' });
const SPLAT = 'M50 6c14-6 22 6 30 12s16 10 12 26 6 18-2 30-22 8-32 16-24 6-32-4S6 76 6 60s-4-20 6-32S36 12 50 6z';
export function picOf(it, cls = 'pic') {
  if (!it.e.startsWith('#')) return em(it.e, cls);
  const s = h('span.' + cls + '.splat', { html: `<svg viewBox="0 0 100 100"><path d="${SPLAT}" fill="${it.e}" stroke="rgba(35,52,77,.18)" stroke-width="2"/><path d="M28 34c4-10 12-14 20-15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/></svg>` });
  return s;
}
export const word = (it, l) => it[l];
export const allItems = D.themes.flatMap(t => t.items);
export const itemById = Object.fromEntries(allItems.map(i => [i.i, i]));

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
const DEF = { ui: 'fr', langs: ['fr', 'en', 'id', 'es'], limit: 0, music: .5, voice: 1, cursive: false, pen: true, left: false, reco: false, maxnum: 10, track: 'canard' };
export const setg = k => db.set[k] ?? DEF[k];
export const P = () => db.profiles[db.cur];
export function newProfile(name, avatar, color) {
  const id = 'p' + Date.now().toString(36) + rnd(1e6).toString(36);
  db.profiles[id] = { id, name, avatar, color, lang: 'fr', stars: 0, words: {}, glyphs: {}, skills: {}, pets: [], garden: {}, days: {}, t: Date.now() };
  save(); return id;
}
try { Object.assign(db, JSON.parse(localStorage.getItem(LS) || '{}')); } catch { }
export let online = false; let saveT;
export function save(touch = true) {
  if (touch && P()) P().t = Date.now();
  try { localStorage.setItem(LS, JSON.stringify(db)); } catch { }
  clearTimeout(saveT); saveT = setTimeout(push, 1500);
}
async function push() {
  try {
    const r = await fetch('api/state', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ profiles: db.profiles, set: db.set }) });
    online = r.ok;
  } catch { online = false; }
}
export async function pull() {
  try {
    const r = await fetch('api/state', { cache: 'no-store' }); if (!r.ok) return;
    const s = await r.json(); online = true;
    for (const id of s.deleted || []) { delete db.profiles[id]; if (db.cur === id) db.cur = null; }
    for (const [id, p] of Object.entries(s.profiles || {})) if (!db.profiles[id] || p.t > db.profiles[id].t) db.profiles[id] = p;
    if ((s.set?.t || 0) > (db.set.t || 0)) db.set = s.set;
    save(false); Object.assign(family, await (await fetch('api/voix', { cache: 'no-store' })).json());
  } catch { }
}
export function setSetting(k, v) { db.set[k] = v; db.set.t = Date.now(); save(false); }
export const today = () => new Date().toLocaleDateString('sv');

/* ---------- Niveaux adaptatifs et répétition espacée ---------- */
export const skill = k => (P().skills[k] ||= { n: 0, ok: 0, up: 0, down: 0, lv: 0 });
export function score(k, ok, max = 4) {
  const s = skill(k); s.n++;
  if (ok) { s.ok++; s.up++; s.down = 0; if (s.up >= 4 && s.lv < max) { s.lv++; s.up = 0; } }
  else { s.up = 0; s.down++; if (s.down >= 3 && s.lv > 0) { s.lv--; s.down = 0; } }
  save();
}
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
  if (!unlocked) { unlocked = true; music(setg('track')); }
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
export function musicQuiet(q) { quiet = q; duck(); if (musicEl) q ? setTimeout(() => quiet && musicEl.pause(), 300) : music(setg('track')); }
export async function load(url) {
  if (cache.has(url)) { const b = cache.get(url); cache.delete(url); cache.set(url, b); return b; }
  const p = fetch(url).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, ko) => au.ctx.decodeAudioData(b, ok, ko)));
  cache.set(url, p); p.catch(() => cache.delete(url));
  if (cache.size > 160) cache.delete(cache.keys().next().value);
  return p;
}
export const preload = (...keys) => { if (au.ctx) for (const k of keys) load(k).catch(() => { }); };
function start(buf, out, rate = 1, gain = 1) {
  const s = au.ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const g = au.ctx.createGain(); g.gain.value = gain; s.connect(g).connect(out); s.start(); return s;
}
export function hush() { if (talking) { const t = talking; talking = null; try { t.s?.stop(); } catch { } t.done(); duck(); } }
// une seule voix à la fois ; la promesse se termine à la fin du son
let vseq = 0; export const seq = () => vseq;
export function voice(url, rate = 1, backup) {
  vseq++; hush(); if (!au.ctx) return Promise.resolve();
  return new Promise(res => {
    const me = talking = { done: res }; duck();
    const end = () => { if (talking === me) { talking = null; duck(); } res(); };
    load(url).then(b => { if (talking !== me) return res(); me.s = start(b, au.voice, rate); me.s.onended = end; document.dispatchEvent(new CustomEvent('talk', { detail: b.duration / rate })); setTimeout(end, b.duration / rate * 1000 + 400); }).catch(() => { if (backup && talking === me) { talking = null; voice(backup, rate).then(res); } else end(); });
  });
}
export const av = (l, k) => `a/${l}/${k}.mp3`;
export const family = {}; // voix de la famille : « id/w_chat » → date
export const say = (l, k) => { const f = family[l + '/' + k]; return f ? voice(`api/voix/${l}/${k}.wav?${f}`, 1, av(l, k)) : voice(av(l, k)); };
export const tell = k => say(setg('ui'), 'i_' + k);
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
export const praise = () => { lastB = (lastB + 1 + rnd(3)) % 5; return tell('bravo' + (lastB + 1)); };
export const cheerUp = () => { lastE = (lastE + 1) % 3; return tell('encore' + (lastE + 1)); };
const slug = s => s.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');
export async function callName(kind = 'p') {
  const s = slug(P().name);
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
    live: p => new Promise(r => Promise.resolve(p).then(v => ctx.alive && r(v))),
  };
  screen = ctx; app.append(el); routes[name](ctx, args); return ctx;
}
export const current = () => screen;

/* ---------- Mascotte qui parle ---------- */
export function buddy(ctx, l, key) {
  const img = em(BUDDY[l].e, 'b-img'), bub = h('p.bubble'), el = h('div.buddy', { style: `--c:${BUDDY[l].c}` }, h('button.b-btn', { type: 'button', 'aria-label': 'Répéter' }, h('i.b-sh'), img), bub);
  const o = {
    el, key, again: null,
    text(t) { bub.textContent = t; bub.classList.toggle('on', !!t); },
    async say(k) { o.key = k; o.text(txt(k)); return ctx.live(tell(k)); },
    jump() { img.classList.remove('jump'); void img.offsetWidth; img.classList.add('jump'); },
    lang(nl) { l = nl; img.src = eurl(BUDDY[l].e); el.style.setProperty('--c', BUDDY[l].c); },
  };
  tap($('.b-btn', el), () => { o.jump(); if (o.again) o.again(); else if (o.key) o.say(o.key); });
  ctx.on(document, 'talk', e => { img.style.setProperty('--n', Math.max(1, Math.round(e.detail / .32))); img.classList.remove('talk'); void img.offsetWidth; img.classList.add('talk'); });
  return o;
}

/* ---------- Particules ---------- */
const cv = $('#fx'), cx = cv.getContext('2d'); let parts = [], running = false;
const fit = () => { const r = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0); };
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
  if (calm) n = Math.ceil(n / 4);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (o.v || 7) * (.35 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 2), g: o.g ?? .22, a: a, va: (Math.random() - .5) * .3, s: (o.s || 11) * (.6 + Math.random() * .8), c: o.c || pick(COL), k, t: 0, d: (o.d || .9) * (.7 + Math.random() * .6), f: 6 + Math.random() * 8 }); }
  if (!running) { running = true; requestAnimationFrame(loop); }
}
export const burstOn = (el, n, k, o) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n, k, o); };
export function confetti() { for (let i = 0; i < (calm ? 1 : 5); i++) setTimeout(() => { burst(innerWidth * (.1 + .2 * i), innerHeight * .25, 26, 'paper', { v: 11, up: 5, g: .16, d: 2.2, s: 15 }); }, i * 130); }

/* ---------- Temps de jeu ---------- */
let lastAct = Date.now(), secs = 0; addEventListener('pointerdown', () => lastAct = Date.now(), true);
export let bonus = 0; export const addTime = m => { bonus = playedToday() + m; };
export const playedToday = () => (P()?.days[today()] || 0) / 60;
setInterval(() => {
  if (!P() || document.hidden || Date.now() - lastAct > 60000 || ['profils', 'parents', 'dodo'].includes(screen?.name)) return;
  P().days[today()] = (P().days[today()] || 0) + 5; if (++secs % 6 === 0) save();
}, 5000);
export const timeUp = () => { const l = Math.max(setg('limit') || 0, setg('limit') ? bonus : 0); return !!setg('limit') && playedToday() >= l; };

for (const ev of ['gesturestart', 'contextmenu', 'dragstart', 'selectstart']) document.addEventListener(ev, e => { if (!e.target.closest?.('input,textarea,.sel')) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
