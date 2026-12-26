// Tracé guidé des lettres, chiffres et formes + case d'écriture libre
import { dpr as ratio, h, D, setg, niv, P, snd, burst, em, calm, eurl } from './core.js';
import { readDigit } from './digits.js';
let penAt = 0; // dernier contact d'un stylet : la paume et les doigts sont alors ignorés
export const accept = e => { if (e.pointerType === 'pen') { penAt = Date.now(); return true; } return !(setg('pen') && Date.now() - penAt < 45000 && e.pointerType === 'touch'); };
export const penUsed = () => penAt > 0;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function resample(p, st) {
  const o = [p[0]]; let r = 0;
  for (let i = 1; i < p.length; i++) { let a = p[i - 1]; const b = p[i]; let d = dist(a, b); while (r + d >= st) { const t = (st - r) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(a); d = dist(a, b); r = 0; } r += d; }
  const l = p[p.length - 1]; if (dist(o[o.length - 1], l) > st * .3 || o.length < 2) o.push(l); return o;
}
export const glyph = c => D.G[c] || D.S[c];
const hue = t => `hsl(${(12 + t * 300) % 360} 88% 58%)`;
/** ressemblance entre un dessin libre et un modèle : 0 = identique (unités : % de la taille) */
export function unlike(ink, model) {
  const prep = S => { const P = S.flatMap(s => s.length > 1 ? resample(s, 2.5) : s); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); c = Math.max(c, p[0]); b = Math.min(b, p[1]); d = Math.max(d, p[1]); } return { P, a, b, w: c - a, h: d - b }; };
  const unit = S => { const q = prep(S), k = 100 / Math.max(q.w, q.h, 1); return prep(S.map(s => s.map(p => [(p[0] - q.a) * k, (p[1] - q.b) * k]))); };
  const A = unit(ink), B = unit(model);
  // largeur ramenée à mi-chemin du modèle : un enfant écrit souvent plus large ou plus étroit
  const s = B.w > 25 && A.w > 12 ? Math.sqrt(B.w / A.w) : 1, off = (B.w - A.w * s) / 2, oy = (B.h - A.h) / 2;
  const Q = A.P.map(p => [p[0] * s + off, p[1] + oy]);
  const one = (X, Y) => { let t = 0; for (const x of X) { let m = 1e9; for (const y of Y) { const d = (x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2; if (d < m) m = d; } t += Math.sqrt(m); } return t / X.length; };
  return Math.max(one(Q, B.P), one(B.P, Q));
}
function board(ctx, host, cls) {
  const cv = h('canvas.pad' + (cls ? '.' + cls : '')), g = cv.getContext('2d'); host.append(cv);
  const o = { cv, g, W: 0, H: 0, onsize: null }; const fit = () => { const r = ratio(); o.W = cv.clientWidth; o.H = cv.clientHeight; if (!o.W) return; cv.width = o.W * r; cv.height = o.H * r; g.setTransform(r, 0, 0, r, 0, 0); g.lineCap = g.lineJoin = 'round'; o.onsize?.(); };
  const ro = new ResizeObserver(fit); ro.observe(cv); ctx.clean.push(() => ro.disconnect()); o.fit = fit; return o;
}
function pointers(cv, { down, move, up }) {
  let id = null, box;
  const P = e => [e.clientX - box.left, e.clientY - box.top, e.pointerType === 'pen' ? .35 + e.pressure : .8];
  cv.addEventListener('pointerdown', e => { if (!accept(e) || (id !== null && e.pointerType !== 'pen')) return; e.preventDefault(); id = e.pointerId; box = cv.getBoundingClientRect(); try { cv.setPointerCapture(id); } catch { } down(P(e), e); });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; e.preventDefault(); const l = e.getCoalescedEvents?.(); for (const c of l?.length ? l : [e]) move(P(c), e); });
  const end = e => { if (e.pointerId !== id) return; id = null; up(e); }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
}
export const inkLine = (g, a, b, w) => { g.lineWidth = w * ((a[2] ?? 1) + (b[2] ?? 1)) / 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };

/** mode 1 : suivre le chemin · 2 : pointillés, tolérance plus fine · 3 : sans modèle */
export function tracePad(ctx, host, name, mode = 1, { cursive = false, shape = false } = {}) {
  const raw = glyph(name), S = raw.map(s => resample(s, 2)), B = board(ctx, host, 'trace'), g = B.g;
  let k = 1, ox = 0, oy = 0, si = 0, pi = 0, demo = null, ink = [], cur = null, last = Date.now(), over = false, idle, tries = 0, ghost = mode < 3, flash = 0;
  const all = raw.flat(); let x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1]));
  if (!shape) { y0 = Math.min(y0, cursive ? 30 : 0); y1 = Math.max(y1, 100); }
  const lines = shape ? [] : cursive ? [50, 100] : [0, 100];
  B.onsize = () => { const pad = cursive ? 20 : 24; k = Math.min(B.W / (x1 - x0 + pad * 2.2), B.H / (y1 - y0 + pad * 2)); ox = B.W / 2 - (x0 + x1) / 2 * k; oy = B.H / 2 - (y0 + y1) / 2 * k; B.cv._m = { k, ox, oy, S: raw, mode, get si() { return si; } }; };
  const X = p => [p[0] * k + ox, p[1] * k + oy, p[2]], U = p => [(p[0] - ox) / k, (p[1] - oy) / k, p[2]];
  // plus la lettre est connue, plus le chemin devient étroit et le jugement précis
  const known = P()?.glyphs?.[(shape ? 'forme' : cursive ? 'min' : /^\d$/.test(name) ? 'num' : 'maj') + name]?.ok || 0, strict = Math.min(4, Math.floor(known / 3) + niv()); let offN = 0, onN = 0;
  const TH = (cursive ? 13 : 19) * (1 - strict * .07), tol = (mode === 1 ? 17 : 13) * (cursive ? .85 : 1) * (1 - strict * .08);
  let done; const finished = new Promise(r => done = r);
  const path = (P, a = 0, b = P.length) => { g.beginPath(); for (let i = a; i < b; i++) { const q = X(P[i]); i === a ? g.moveTo(q[0], q[1]) : g.lineTo(q[0], q[1]); } g.stroke(); };
  function rainbow(P, n) { g.lineWidth = TH * k * .72; for (let i = 1; i <= n && i < P.length; i++) { g.strokeStyle = hue(i / P.length); path(P, i - 1, i + 1); } }
  function draw(t) {
    if (!ctx.alive) return; requestAnimationFrame(draw); if (!B.W || !B.cv.isConnected) return;
    g.clearRect(0, 0, B.W, B.H);
    for (const y of lines) { g.strokeStyle = y === 100 ? '#ff9a8f' : '#a9d3f2'; g.lineWidth = y === 100 ? 4 : 3; g.setLineDash(y === 100 ? [] : [2, 12]); g.beginPath(); g.moveTo(18, y * k + oy); g.lineTo(B.W - 18, y * k + oy); g.stroke(); g.setLineDash([]); }
    if (ghost) for (const P of S) {
      if (mode === 1) { g.strokeStyle = '#dfe8f1'; g.lineWidth = TH * k; path(P); }
      g.strokeStyle = mode === 1 ? '#fff' : mode === 2 ? '#9fb3c8' : '#dfe6ee'; g.lineWidth = Math.max(4, k * (mode === 1 ? 2 : 3)); g.setLineDash([.1, k * 6.5]); path(P); g.setLineDash([]);
    }
    if (mode < 3) {
      for (let i = 0; i < si; i++) rainbow(S[i], S[i].length);
      if (demo) { for (let i = 0; i < demo.i; i++) rainbow(S[i], S[i].length); rainbow(S[demo.i], demo.p); }
      else if (si < S.length) {
        rainbow(S[si], pi); const P = S[si], a = X(P[pi]), z = X(P[Math.min(P.length - 1, pi + 9)]), pulse = calm ? 1 : 1 + .14 * Math.sin(t / 190);
        // flèche de direction
        if (P.length > 6) { const an = Math.atan2(z[1] - a[1], z[0] - a[0]), q = X(P[Math.min(P.length - 1, pi + 11)]); g.save(); g.translate(q[0], q[1]); g.rotate(an); g.fillStyle = '#2fae4e'; const s = k * 5; g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * .5, -s * .8); g.lineTo(-s * .5, s * .8); g.fill(); g.restore(); }
        g.fillStyle = '#2fae4e'; g.strokeStyle = '#fff'; g.lineWidth = k * 1.6; g.beginPath(); g.arc(a[0], a[1], k * 7.4 * pulse, 0, 7); g.fill(); g.stroke();
        if (S.length > 1 && pi === 0) { g.fillStyle = '#fff'; g.font = `800 ${k * 9}px Baloo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(si + 1, a[0], a[1] + k * .8); }
      }
    } else {
      g.strokeStyle = flash > 0 ? '#2fae4e' : '#23344d'; for (const s of ink) { if (s.length === 1) { g.fillStyle = g.strokeStyle; const q = X(s[0]); g.beginPath(); g.arc(q[0], q[1], k * 4, 0, 7); g.fill(); } for (let i = 1; i < s.length; i++) inkLine(g, X(s[i - 1]), X(s[i]), k * 8); }
      if (!ink.length) { const a = X(S[0][0]); g.fillStyle = '#2fae4e'; g.beginPath(); g.arc(a[0], a[1], k * 5 * (calm ? 1 : 1 + .14 * Math.sin(t / 190)), 0, 7); g.fill(); }
    }
    if (demo?.pen) { const q = X(S[demo.i][Math.min(demo.p, S[demo.i].length - 1)]); const s = Math.max(70, k * 34); if (pencil.complete) g.drawImage(pencil, q[0] - s * .08, q[1] - s * .92, s, s); }
  }
  const pencil = new Image(); pencil.src = eurl('✏') + ''; 
  const step = q => { // avance sur le chemin tant que le doigt en reste proche
    if (si >= S.length) return; const P = S[si]; { let d = 1e9; for (let j = Math.max(0, pi - 3); j <= Math.min(P.length - 1, pi + 8); j++) d = Math.min(d, dist(q, P[j])); d < tol * .62 ? onN++ : offN++; } let m = -1; for (let j = pi; j <= Math.min(P.length - 1, pi + 8); j++) if (dist(q, P[j]) < tol) m = j;
    if (m > pi || (m >= 0 && P.length <= 4)) { pi = P.length <= 4 ? P.length - 1 : m; last = Date.now(); const s = X(P[pi]), r = B.cv.getBoundingClientRect(); if (Math.random() < .35) burst(r.left + s[0], r.top + s[1], 1, 'star', { v: 3, s: 8, d: .6 }); if (pi % 6 === 0) snd.tick(pi % 40); }
    if (pi >= P.length - 2) { const s = X(P[P.length - 1]), r = B.cv.getBoundingClientRect(); burst(r.left + s[0], r.top + s[1], 10, 'dot'); snd.up(); si++; pi = 0; cur = null; last = Date.now(); if (si >= S.length) { over = true; { const r = onN / Math.max(1, onN + offN); setTimeout(() => done({ ok: true, q: r > .8 ? 3 : r > .55 ? 2 : 1 }), 350); } } }
  };
  pointers(B.cv, {
    down(p) { if (over) return; if (demo) { demo.stop = true; demo = null; } clearTimeout(idle); const u = U(p); if (mode === 3) { ink.push([u]); cur = u; } else { cur = u; step(u); } },
    move(p) {
      if (over || !cur) { if (mode < 3 && !over) cur = U(p); return; } const u = U(p);
      if (mode === 3) { const s = ink[ink.length - 1]; if (dist(s[s.length - 1], u) > .8) s.push(u); cur = u; return; }
      const n = Math.max(1, Math.ceil(dist(cur, u) / 3)), a = cur; for (let i = 1; i <= n && si < S.length; i++) step([a[0] + (u[0] - a[0]) * i / n, a[1] + (u[1] - a[1]) * i / n]); cur = u;
    },
    up() { cur = null; if (mode === 3 && !over) idle = setTimeout(judge, S.length > 2 ? 1500 : 1150); },
  });
  function judge() {
    if (!ctx.alive || !ink.length) return; const size = Math.max(...ink.flat().map(p => p[1])) - Math.min(...ink.flat().map(p => p[1])), wid = Math.max(...ink.flat().map(p => p[0])) - Math.min(...ink.flat().map(p => p[0]));
    if (Math.max(size, wid) < 18) { ink = []; return; }
    const ok = looksLike(ink, name, shape, strict), q = ok ? quality(ink, name, strict) : 0;
    if (ok) { over = true; flash = 1; snd.good(); setTimeout(() => done({ ok: tries === 0, tries, q: Math.max(1, q - Math.min(1, tries)), sens: q.sens }), 700); }
    else { tries++; snd.no(); o.onfail?.(tries); setTimeout(() => { ink = []; if (tries >= 1) ghost = true; if (tries >= 3) { over = true; done({ ok: false, tries, q: 1 }); } }, 700); }
  }
  const o = {
    finished, el: B.cv, onfail: null, lastMove: () => last,
    async demo() { // le crayon montre le geste
      if (mode === 3) return; const me = demo = { i: 0, p: 0, pen: true };
      for (let i = 0; i < S.length; i++) { const P = S[i]; me.i = i; for (me.p = 0; me.p < P.length; me.p += cursive ? 1.6 : 1.5) { me.p = Math.floor(me.p); await new Promise(r => setTimeout(r, 22)); if (me.stop || !ctx.alive) return; me.p += .5; } await new Promise(r => setTimeout(r, 240)); if (me.stop) return; }
      await new Promise(r => setTimeout(r, 350)); if (demo === me) demo = null; last = Date.now();
    },
    clear() { ink = []; clearTimeout(idle); }, check() { clearTimeout(idle); if (mode === 3 && !over) judge(); }, hasInk: () => mode === 3 && ink.length > 0,
  };
  B.fit(); requestAnimationFrame(draw); return o;
}
export const LIMIT = 9;
/** l'écriture ressemble-t-elle au modèle, et à ce modèle plutôt qu'à une autre lettre ? */
export function looksLike(ink, name, shape, strict = 0) {
  const LIM = LIMIT - strict * .75;
  if (/^\d$/.test(name)) { const r = readDigit(ink); return r.d === +name || r.p[+name] > .3; }
  const u = unlike(ink, glyph(name)); if (u > LIM) return false; if (shape) return true;
  const set = name >= 'a' ? 'abcdefghijklmnopqrstuvwxyz' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; let best = u, closer = 0;
  for (const c of set) if (c !== name) { const v = unlike(ink, D.G[c]); if (v < u) closer++; if (v < best) best = v; }
  return closer === 0 || (strict < 2 && closer === 1 && u < best * 1.3);
}
/** 1 à 3 étoiles : forme, sens du tracé et nombre de traits */
export function quality(ink, name, strict = 0) {
  const M = glyph(name), u = unlike(ink, M), big = ink.filter(s => s.length > 3), box = S => { const p = S.flat(); return [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))]; }, nz = S => { const [a, b, c, d] = box(S), k = 100 / Math.max(c - a, d - b, 1); return S.map(s => s.map(p => [(p[0] - a) * k, (p[1] - b) * k])); }, A = nz(ink), B = nz(M);
  let good = 0, tot = 0; for (const m of B) { const s = m[0], e = m[m.length - 1]; if (dist(s, e) < 18) continue; let best = null, bd = 1e9; for (const a of A) { const p = a[0], z = a[a.length - 1], f = dist(p, s) + dist(z, e), r = dist(p, e) + dist(z, s); if (Math.min(f, r) < bd) { bd = Math.min(f, r); best = f <= r; } } if (bd < 70) { tot++; if (best) good++; } }
  const sens = !tot || good / tot > .6, q = (u < LIMIT * (.55 - strict * .04) ? 3 : u < LIMIT * .8 ? 2 : 1); return sens && big.length <= M.length + 1 ? q : Math.min(q, 2);
}

/** cases d'écriture libre pour les nombres ; renvoie ce qui a été lu */
export function numberBoxes(ctx, host, n) {
  const row = h('div.nboxes'), boxes = []; host.append(row); let idle, resolve, lock = false;
  for (let i = 0; i < n; i++) {
    const cell = h('div.nbox'); row.append(cell); const B = board(ctx, cell, 'num'), b = { ink: [], B, cell }; boxes.push(b);
    const redraw = () => { const g = B.g; g.clearRect(0, 0, B.W, B.H); g.strokeStyle = '#23344d'; g.fillStyle = '#23344d'; for (const s of b.ink) { if (s.length === 1) { g.beginPath(); g.arc(s[0][0], s[0][1], 6, 0, 7); g.fill(); } for (let j = 1; j < s.length; j++) inkLine(g, s[j - 1], s[j], Math.max(9, B.W * .055)); } };
    B.onsize = redraw; b.redraw = redraw;
    pointers(B.cv, { down(p) { if (lock) return; clearTimeout(idle); b.ink.push([p]); cell.classList.add('wet'); o.ongo?.(true); redraw(); }, move(p) { if (lock || !b.ink.length) return; const s = b.ink[b.ink.length - 1]; if (dist(s[s.length - 1], p) > 1.5) { s.push(p); inkLine(Object.assign(B.g, { strokeStyle: '#23344d' }), s[s.length - 2], p, Math.max(9, B.W * .055)); } }, up() { if (lock) return; clearTimeout(idle); idle = setTimeout(check, 1150); } });
    B.fit();
  }
  function check() {
    if (!ctx.alive || !resolve || boxes.some(b => !b.ink.length)) return;
    if (boxes.some(b => { const P = b.ink.flat(), hh = Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1])), w = Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0])); return Math.max(w, hh) < b.B.H * .16; })) { o.clear(); return; }
    lock = true; const r = resolve; resolve = null; r(boxes.map(b => readDigit(b.ink)));
  }
  const o = {
    ongo: null, check, el: row, read: () => new Promise(r => { resolve = r; lock = false; }),
    clear() { o.ongo?.(false); clearTimeout(idle); for (const b of boxes) { b.ink = []; b.redraw(); b.cell.classList.remove('wet'); } },
    show(v, cls) { String(v).padStart(n, ' ').split('').forEach((c, i) => { boxes[i].cell.append(h('b.typed' + (cls ? '.' + cls : ''), null, c)); boxes[i].B.cv.style.opacity = .12; }); },
    unshow() { row.querySelectorAll('.typed').forEach(e => e.remove()); boxes.forEach(b => b.B.cv.style.opacity = 1); },
  };
  return o;
}
// un chiffre est accepté si le réseau le lit, ou s'il le juge très plausible (écriture d'enfant)
export const accepts = (res, val, n) => String(val).padStart(n, '0').split('').every((c, i) => res[i].d === +c || res[i].p[+c] > .22);
