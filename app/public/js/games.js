// Toutes les petites activités : chacune renvoie vrai si l'enfant réussit du premier coup
import { droits } from './droits.js';
import { ico, limit, decode, hush, toWav, starRow, capN, niv, showHand, palPic, pal, h, $, $$, D, BUDDY, LANGS, itemById, allItems, em, picOf, tap, btn, pick, shuffle, rnd, clamp, say, tell, txt, snd, burstOn, burst, praise, cheerUp, seq, skill, score, markWord, pickWords, wstat, setg, fx, confetti, av, voice, preload, musicQuiet, unlock, au, load, P, save, eurl, calm } from './core.js';
import { tracePad, numberBoxes, accepts } from './trace.js';
export const theme = id => D.themes.find(t => t.i === id);
const NOISY = Object.keys(D.cri).filter(k => itemById[k]);
export const noise = id => fx('c_' + id, 1, 1.5);
// la consigne n'empêche jamais de répondre : si l'enfant touche avant la fin, elle s'arrête
const lead = (g, key, first, again) => { if (!first) { g.b.text(txt(key)); g.b.key = key; again?.(); return; } const p = g.b.say(key), n = seq(); if (again) p.then(() => seq() === n && again()); };
const card = (it, cls = '') => h('button.card' + cls, { type: 'button' }, picOf(it));
const appear = els => els.forEach((e, i) => { e.style.animationDelay = i * 70 + 'ms'; e.classList.add('appear'); });
const intro = async (g, key, first) => { if (first) await g.b.say(key); else g.b.text(txt(key)), g.b.key = key; };
export const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
/** le mot sans son article : « la vache » → « vache » */
export const bare = (it, l) => it[l].replace(/^(le |la |les |l'|el |los |las )/i, '').replace(/[!¡?¿ ]+$/g, '').replace(/^¡/, '').trim();

/* ---------- Mots ---------- */
export async function listen(g, { themeId, first }) {
  const { ctx, l } = g, sk = 'mots:' + l, lv = skill(sk).lv, n = [2, 3, 4, 4, 6][lv];
  const pool = themeId ? theme(themeId).items : D.themes.slice(0, 10).flatMap(t => t.items);
  const target = pickWords(l, pool.filter(i => !g.used.has(i.i)), 4)[rnd(2)] || pick(pool); g.used.add(target.i);
  const same = (themeId ? pool : D.themes.find(t => t.items.includes(target)).items).filter(i => i !== target && i[l] !== target[l]);
  if (!wstat(l, target.i)) await present(g, target);          // mot nouveau : on le montre d'abord
  const opts = shuffle([target, ...shuffle(same).slice(0, n - 1)]), grid = h('div.choices.n' + n); g.stage.replaceChildren(grid);
  const cards = opts.map(o => { const c = card(o); grid.append(c); return c; }); appear(cards);
  const ear = h('button.ear', { type: 'button', 'aria-label': 'Réécouter' }, em('🔊')); g.stage.prepend(ear);
  const again = () => { ear.classList.remove('ring'); void ear.offsetWidth; ear.classList.add('ring'); return ctx.live(say(l, 'w_' + target.i)); };
  tap(ear, again); g.b.again = again; lead(g, 'trouve', first, again);
  g.demo = () => ({ a: cards[opts.indexOf(target)] }); let miss = 0;
  return new Promise(res => cards.forEach((c, i) => tap(c, async () => {
    if (c.classList.contains('off') || grid.dataset.end) return;
    if (opts[i] === target) {
      grid.dataset.end = 1; c.classList.add('yes'); cards.forEach(x => x !== c && x.classList.add('fade')); burstOn(c, 20); snd.good(); g.b.jump();
      c.append(h('span.lbl.sel', null, target[l])); markWord(l, target.i, miss === 0); score(sk, miss === 0);
      await ctx.live(say(l, 'w_' + target.i)); await ctx.live(praise()); await ctx.wait(150); res(miss === 0);
    } else {
      miss++; c.classList.add('off'); snd.no(); say(l, 'w_' + opts[i].i).then(async () => { if (!ctx.alive || grid.dataset.end) return; await ctx.wait(200); if (miss >= 2) { cards[opts.indexOf(target)].classList.add('hint'); } if (!grid.dataset.end) again(); });
    }
  })));
}
export async function present(g, it) {
  const { ctx, l } = g, big = h('div.present', null, picOf(it, 'huge'), h('span.lbl.sel', null, it[l])); g.stage.replaceChildren(big); g.b.text('');
  await ctx.live(say(l, 'w_' + it.i)); await ctx.wait(450); await ctx.live(say(l, 'w_' + it.i)); await ctx.wait(350);
}
export async function memory(g, { themeId, first }) {
  const { ctx, l } = g, sk = 'memory', lv = Math.min(4, skill(sk).lv + niv()), n = [4, 6, 8, 10, 12][lv];
  const its = shuffle((themeId ? theme(themeId) : pick(D.themes.slice(0, 10))).items).slice(0, n), deck = shuffle([...its, ...its]);
  const grid = h('div.memo.m' + n); g.stage.replaceChildren(grid); let open = [], left = n, errs = 0, busy = false;
  const seen = new Set(); lead(g, 'memory', first);
  return new Promise(res => {
    const cs = deck.map(it => {
      const c = h('button.flip', { type: 'button' }, h('span.in', null, h('span.bk', null, palPic(pal())), h('span.ft', null, picOf(it)))); grid.append(c);
      c.addEventListener('pointerdown', async () => {
        if (busy || c.classList.contains('up')) return; snd.flip(); c.classList.add('up'); open.push([c, it]); const talk = say(l, 'w_' + it.i);
        if (open.length < 2) return; const [[a, x], [b, y]] = open; open = []; busy = true;
        if (x === y) { await ctx.wait(350); a.classList.add('ok'); b.classList.add('ok'); burstOn(a, 9); burstOn(b, 9); snd.good(); g.b.jump(); markWord(l, x.i, true); busy = false; if (!--left) { grid.dataset.end = 1; await ctx.live(talk); score(sk, errs <= n); await ctx.live(praise()); res(errs <= n); } }
        else { if (seen.has(x.i) && seen.has(y.i)) errs++; await ctx.live(talk); await ctx.wait(250); a.classList.remove('up'); b.classList.remove('up'); busy = false; }
        seen.add(x.i); seen.add(y.i);
      }); return c;
    }); appear(cs);
  });
}
export async function animalNoise(g, { first }) {
  const { ctx, l } = g, pool = NOISY.filter(k => !g.used.has('n' + k)), id = pick(pool.length ? pool : NOISY); g.used.add('n' + id);
  const n = Math.min(4, 3 + skill('bruit').lv), opts = shuffle([id, ...shuffle(NOISY.filter(k => k !== id)).slice(0, n - 1)]).map(k => itemById[k]);
  const grid = h('div.choices.n' + n), ear = h('button.ear', { type: 'button', 'aria-label': 'Réécouter' }, em('🔊')); g.stage.replaceChildren(ear, grid);
  const cards = opts.map(o => { const c = card(o); grid.append(c); return c; }); appear(cards);
  const play = () => { ear.classList.remove('ring'); void ear.offsetWidth; ear.classList.add('ring'); noise(id); }; tap(ear, play); g.b.again = play; lead(g, 'bruit', first, play); let miss = 0;
  return new Promise(res => cards.forEach((c, i) => tap(c, async () => {
    if (grid.dataset.end || c.classList.contains('off')) return;
    if (opts[i].i === id) {
      grid.dataset.end = 1; c.classList.add('yes'); cards.forEach(x => x !== c && x.classList.add('fade')); snd.good(); burstOn(c, 20); g.b.jump(); score('bruit', !miss, 1); c.append(h('span.lbl.sel', null, itemById[id][l]));
      await ctx.live(say(l, 'w_' + id)); g.b.text(D.cri[id][l]); await ctx.live(say(l, 'r_' + id)); await ctx.wait(300); await ctx.live(praise()); res(!miss);
    } else { miss++; c.classList.add('off'); snd.no(); await ctx.wait(400); if (miss > 1) cards[opts.findIndex(o => o.i === id)].classList.add('hint'); play(); }
  })));
}

/* ---------- Lettres ---------- */
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
/** ordre d'apprentissage : lettres du prénom, puis lettres faciles à tracer */
export function letterOrder() { const nm = [...new Set(plain(P().name).replace(/[^A-Z]/g, ''))]; return [...new Set([...nm, ...'LTIOEFHAMUNRSCPDBVXZJGKYWQ'])]; }
export function nextLetters(k, kind = 'maj') { const s = c => P().glyphs[kind + c]?.ok || 0, o = letterOrder(); const w = o.map((c, i) => [s(c) * 6 + i * .5 + Math.random() * 2.5, c]).sort((a, b) => a[0] - b[0]); return w.slice(0, k).map(x => x[1]); }
const LOOK = { E: 'FB', F: 'E', B: 'DP', P: 'BR', M: 'NW', N: 'MZ', O: 'QC', Q: 'O', V: 'U', U: 'V', I: 'L', L: 'I', C: 'G', G: 'C' };
export async function bubbles(g, { first, letter }) {
  const { ctx, l } = g, sk = 'lettres', lv = skill(sk).lv, L = letter || pick(nextLetters(5)), low = lv >= 3, field = h('div.sky'); g.stage.replaceChildren(field);
  const need = 4, got = h('div.tally', null, ...Array.from({ length: need }, () => h('i'))); g.stage.append(got);
  const show = h('div.want.sel', null, lv < 1 ? L : ''); if (lv < 1) g.stage.append(show);
  g.b.again = () => ctx.live(say(l, 'l_' + L)); await intro(g, 'bulles', first); setTimeout(() => ctx.alive && g.b.text(''), 3500); ctx.live(say(l, 'l_' + L)); preload(av(l, 'l_' + L));
  let hits = 0, miss = 0, end = false, lane = 0, since = 0;
  return new Promise(res => {
    const spawn = () => {
      if (!ctx.alive || end) return; if (!document.hidden && field.childElementCount < 7) {
        const good = since >= 2 || Math.random() < .45; since = good ? 0 : since + 1; const conf = (lv >= 2 && LOOK[L] && Math.random() < .5) ? pick([...LOOK[L]]) : pick(AZ.filter(c => c !== L)), c = good ? L : conf; lane = (lane + 1 + rnd(3)) % 5;
        const b = h('button.bub.sel', { type: 'button', style: `left:${4 + lane * 19 + rnd(4)}%;--h:${rnd(360)};animation-duration:${(calm ? 13 : 10.5) - lv * .8}s` }, h('b', null, low && Math.random() < .5 ? c.toLowerCase() : c)); field.append(b); b.addEventListener('animationend', e => e.animationName === 'rise' && b.remove());
        b.addEventListener('pointerdown', async () => {
          if (end || b.dataset.p) return; const r = b.getBoundingClientRect();
          if (c === L) { b.dataset.p = 1; burst(r.x + r.width / 2, r.y + r.height / 2, 14, 'dot'); snd.good(); b.remove(); got.children[hits].classList.add('on'); hits++; if (hits < need) say(l, 'l_' + L); else { end = true; g.b.jump(); field.dataset.end = 1; $$('.bub', field).forEach(x => x.classList.add('gone')); score(sk, miss <= 1); g.b.text(L); await ctx.live(say(l, D.let[l][AZ.indexOf(L)] ? 'c_' + L : 'l_' + L)); await ctx.live(praise()); res(miss <= 1); } }
          else { miss++; snd.no(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); say(l, 'l_' + c).then(() => ctx.alive && !end && setTimeout(() => ctx.alive && !end && say(l, 'l_' + L), 250)); }
        });
      } setTimeout(spawn, 1150);
    }; spawn();
  });
}
export async function firstLetter(g, { first }) {
  const { ctx, l } = g, cand = AZ.map((c, i) => [c, D.let[l][i]]).filter(([c, w]) => w && plain(w.w)[0] === c && !g.used.has('f' + c)), [L, w] = pick(cand); g.used.add('f' + L);
  const n = skill('initiale').lv > 1 ? 4 : 3, opts = shuffle([L, ...shuffle(AZ.filter(c => c !== L && !'QWXY'.includes(c))).slice(0, n - 1)]);
  const img = h('button.hero', { type: 'button' }, em(w.e, 'huge')), row = h('div.tiles'); g.stage.replaceChildren(h('div.split', null, img, row));
  const again = () => ctx.live(say(l, 'x_' + L)); tap(img, again); g.b.again = again; lead(g, 'premiere', first, again); let miss = 0;
  return new Promise(res => { const t = opts.map(c => { const b = h('button.tile.sel', { type: 'button' }, c); row.append(b); tap(b, async () => {
    if (row.dataset.end) return; if (c === L) { row.dataset.end = 1; b.classList.add('yes'); snd.good(); burstOn(b); g.b.jump(); score('initiale', !miss); img.append(h('span.lbl.sel', null, h('b', null, w.w[0].toUpperCase()), w.w.slice(1))); await ctx.live(say(l, 'c_' + L)); await ctx.live(praise()); res(!miss); }
    else { miss++; b.classList.add('off'); snd.no(); await ctx.live(say(l, 'l_' + c)); if (miss > 1) t[opts.indexOf(L)].classList.add('hint'); again(); } }); return b; }); appear(t); });
}
export async function matchCase(g, { first }) {
  const { ctx, l } = g, cur = setg('cursive'), L = pick(nextLetters(10)), opts = shuffle([L, ...shuffle(AZ.filter(c => c !== L)).slice(0, 2 + (skill('casse').lv > 1))]);
  const big = h('div.hero.low.sel' + (cur ? '.cursive' : ''), null, L.toLowerCase()), row = h('div.tiles'); g.stage.replaceChildren(h('div.split', null, big, row));
  g.b.again = () => ctx.live(say(l, 'l_' + L)); lead(g, 'grand', first, g.b.again); let miss = 0;
  return new Promise(res => { const t = opts.map(c => { const b = h('button.tile.sel', { type: 'button' }, c); row.append(b); tap(b, async () => {
    if (row.dataset.end) return; if (c === L) { row.dataset.end = 1; b.classList.add('yes'); snd.good(); burstOn(b); g.b.jump(); score('casse', !miss); await ctx.live(say(l, 'l_' + L)); await ctx.live(praise()); res(!miss); } else { miss++; b.classList.add('off'); snd.no(); if (miss > 1) t[opts.indexOf(L)].classList.add('hint'); await ctx.live(say(l, 'l_' + c)); } }); return b; }); appear(t); });
}

/* ---------- Écriture ---------- */
const mark = (key, ok) => { const s = (P().glyphs[key] ||= { n: 0, ok: 0 }); s.n++; if (ok) s.ok++; save(); };
export async function trace(g, { name, kind = 'maj', mode = 1, first = true, quick = false }) {
  const { ctx, l } = g, cursive = kind === 'min', shape = kind === 'forme', up = name.toUpperCase(), paper = h('div.paper'); g.stage.replaceChildren(paper);
  const nameIt = () => shape ? Promise.resolve() : ctx.live(say(l, kind === 'num' ? 'n_' + name : 'l_' + up)), t = tracePad(ctx, paper, name, mode, { cursive, shape });
  const replay = h('div.tools', null, btn('round', em('👀'), () => t.demo(), 'Montre-moi'), btn('round', em('🧽'), () => t.clear(), 'Effacer')); if (mode === 3) replay.firstChild.remove(); else replay.lastChild.remove(); if (mode === 3) { const okb = btn('round.okb', em('✔'), () => t.check(), 'Valider'); replay.append(okb); const iv2 = setInterval(() => { if (!paper.isConnected) return clearInterval(iv2); okb.style.visibility = t.hasInk() ? 'visible' : 'hidden'; }, 250); } paper.append(replay);
  g.b.again = async () => { await nameIt(); t.demo(); };
  if (!quick) { const key = ['', 'trace', 'trace2', 'trace3'][mode]; nameIt().then(async () => { if (first) await g.b.say(key); else g.b.text(txt(key)); }); if (mode < 3) t.demo(); }
  else g.b.text(txt('trace'));
  let nag = Date.now(); const iv = setInterval(() => { if (!ctx.alive) return clearInterval(iv); if (mode < 3 && Date.now() - Math.max(t.lastMove(), nag) > 11000) { nag = Date.now(); g.b.say('depart'); t.demo(); } }, 1000);
  t.onfail = () => cheerUp(); const r = await ctx.live(t.finished); clearInterval(iv); g.b.jump(); paper.classList.add('done'); burstOn(paper, quick ? 12 : 26); if (!shape || mode < 3) mark(kind + name, r.ok); g.q = r.q || 1; g.qs?.push(g.q); if (!quick) { paper.append(starRow(g.q, '.onp')); if (g.q === 3) confetti(); await ctx.wait(650); } return r.ok;
}
const strictOf = k => Math.min(4, Math.floor((P().glyphs[k]?.ok || 0) / 3) + niv());
/** une lettre complète : chemin, pointillés, puis sans modèle */
export async function lesson(g, { name, kind = 'maj', first }) {
  const { ctx, l } = g, done = P().glyphs[kind + name]?.ok || 0; let ok = true; g.qs = [];
  for (const m of kind === 'forme' ? [1, 2] : done > 5 ? [2, 3] : [1, 2, 3]) { ok = await trace(g, { name, kind, mode: m, first: first || m === 3 }) && ok; snd.good(); if (m < 3) { await ctx.live(praise()); await ctx.wait(150); } else { await ctx.live(g.q === 3 ? tell('trois') : tell('sens')); if (g.q < 3 && (strictOf(kind + name) > 0) && !g.again3) { g.again3 = 1; g.qs.pop(); ok = await trace(g, { name, kind, mode: 3, first: false }); await ctx.live(praise()); } g.again3 = 0; } } g.q = Math.round(g.qs.reduce((a, b) => a + b, 0) / g.qs.length);
  if (kind === 'num') await countShow(g, +name); else if (kind !== 'forme') await letterShow(g, name.toUpperCase());
  await ctx.live(praise()); return ok;
}
export async function letterShow(g, L) {
  const { ctx, l } = g, w = D.let[l][AZ.indexOf(L)]; if (!w) { await ctx.live(say(l, 'l_' + L)); return; }
  const i = w.w.search(new RegExp(L, 'i')), at = i >= 0 ? i : 0;
  g.stage.replaceChildren(h('div.present', null, em(w.e, 'huge'), h('span.lbl.sel', null, w.w.slice(0, at), h('b', null, w.w[at]), w.w.slice(at + 1)))); g.b.text(''); burst(innerWidth / 2, innerHeight / 2, 20); await ctx.live(say(l, 'c_' + L)); await ctx.wait(500);
}
async function countShow(g, n) { const { ctx, l } = g, e = pick(['🍓', '🐠', '🦋', '⭐', '🍎']); const row = h('div.present', null, h('div.num.sel', null, n), h('div.heap', null, ...Array.from({ length: n }, () => em(e, 'pop')))); g.stage.replaceChildren(row); $$('.pop', row).forEach((x, i) => x.style.animationDelay = i * 90 + 'ms'); await ctx.live(say(l, 'n_' + n)); await ctx.wait(500); }
export const wordsToWrite = l => allItems.filter(i => !i.e.startsWith('#') && /^[A-Z]{2,6}$/.test(plain(bare(i, l))));
export async function writeWord(g, { first, item }) {
  const { ctx, l } = g, lv = skill('ecrire').lv, max = [3, 4, 4, 5, 6][lv]; let pool = wordsToWrite(l).filter(i => bare(i, l).length <= max && !g.used.has('e' + i.i)); if (!pool.length) pool = wordsToWrite(l);
  const it = item || pickWords(l, pool, 3)[rnd(Math.min(3, pool.length))]; g.used.add('e' + it.i); const W = plain(bare(it, l)); await present(g, it);
  const slots = [...W].map(c => h('span.slot.sel', null, c)), bar = h('div.slots', null, picOf(it, 'mini'), ...slots), area = h('div.wstage'); g.stage.replaceChildren(h('div.wordwrap', null, bar, area));
  const sub = { ...g, stage: area }; if (first) await g.b.say('mot'); let ok = true;
  for (let i = 0; i < W.length; i++) { slots[i].classList.add('now'); say(l, 'l_' + W[i]); const r = await trace(sub, { name: W[i], mode: 1, quick: true }); ok &&= r; slots[i].classList.replace('now', 'full'); snd.good(); await ctx.wait(420); }
  bar.classList.add('big'); bar.dataset.end = 1; area.replaceChildren(picOf(it, 'huge')); burst(innerWidth / 2, innerHeight / 2, 24); await ctx.live(say(l, 'w_' + it.i)); markWord(l, it.i, true); score('ecrire', ok); await ctx.live(praise()); return ok;
}

/* ---------- Nombres ---------- */
const FRUIT = ['🍓', '🍎', '🍌', '🍊', '🐠', '🦋', '🐞', '🐥', '⭐', '🌸', '🐢', '🎈'];
const cap = () => Math.min(20, capN());
export async function answer(g, val, { sk, key, first, host, after }) { // écrire le nombre au crayon, ou choisir une étiquette
  const { ctx, l } = g, n = String(val).length, box = numberBoxes(ctx, host, n); let miss = 0, tiles = null; g.b.again = () => ctx.live(tell(key));
  const tools = h('div.tools', null, btn('round', em('🧽'), () => box.clear(), 'Effacer'), btn('round', em('🔢'), () => labels(), 'Choisir une étiquette')), okb = btn('round.okb', em('✔'), () => box.check(), 'Valider'); tools.append(okb); okb.style.visibility = 'hidden'; box.ongo = v => okb.style.visibility = v ? 'visible' : 'hidden'; host.append(tools); g.demo = () => tiles ? { a: [...tiles.children].find(x => +x.textContent === val) } : { a: box.el, write: 1 };
  let finish; const over = new Promise(r => finish = r);
  function labels() { if (tiles) return; box.el.remove(); tools.remove(); const near = new Set([val]); while (near.size < 3) near.add(clamp(val + pick([-3, -2, -1, 1, 2, 3]), 0, 20)); tiles = h('div.tiles', null, ...shuffle([...near]).map(v => { const b = h('button.tile.sel', { type: 'button' }, v); tap(b, async () => { if (tiles.dataset.end) return; if (v === val) { tiles.dataset.end = 1; b.classList.add('yes'); burstOn(b); finish(); } else { miss++; b.classList.add('off'); snd.no(); await ctx.live(say(l, 'n_' + v)); if (miss > 1) after?.hint?.(); } }); return b; })); host.append(tiles); appear([...tiles.children]); }
  (async () => {
    if (first) await g.b.say(key); else { g.b.text(txt(key)); g.b.key = key; ctx.live(tell(key)); }
  })();
  (async () => {
    let bad = 0; while (!tiles) {
      const r = await ctx.live(box.read()); if (tiles) return;
      if (accepts(r, val, n)) { box.show(val, 'ok'); return finish(); }
      const v = +r.map(x => x.d).join(''); bad++; miss++; box.show(v, 'ko'); snd.no(); await ctx.live(v <= 20 ? say(l, 'n_' + v) : cheerUp()); await ctx.wait(300); box.unshow(); box.clear(); if (bad === 1) await ctx.live(cheerUp()); if (bad >= 2) after?.hint?.(); if (bad >= 3) labels();
    }
  })();
  await ctx.live(over); host.dataset.end = 1; snd.good(); burstOn(host, 22); g.b.jump(); score(sk, !miss); g.q = miss ? miss > 1 ? 1 : 2 : 3; await ctx.live(say(l, 'n_' + val)); return !miss;
}
const spread = n => { const cols = n <= 4 ? 2 : n <= 9 ? 3 : 5, o = []; for (let i = 0; i < n; i++) o.push(`--x:${(Math.random() - .5) * 14}%;--r:${(Math.random() - .5) * 16}deg`); return [cols, o]; };
const things = (n, e, cls = '') => { const [c, o] = spread(n); return h('div.things' + cls, { style: `--cols:${c}` }, ...o.map(s => h('button.thing', { type: 'button', style: s }, em(e)))); };
export async function count(g, { first }) {
  const { ctx, l } = g, lv = skill('compter').lv, max = Math.min(cap(), [4, 6, 9, 14, 20][lv]), min = [1, 2, 4, 6, 9][lv]; let n; do n = Math.min(cap(), min + rnd(Math.max(1, max - min + 1))); while (g.used.has('c' + n) && Math.random() < .8); g.used.add('c' + n);
  const T = things(n, pick(FRUIT)), right = h('div.answer'); g.stage.replaceChildren(h('div.split', null, T, right)); const live = h('div.num.sel.ghost', null, ''); right.append(live); appear([...T.children]); let k = 0;
  const talkI = intro(g, 'compte', first); g.b.again = () => ctx.live(tell('compte'));
  await new Promise(r => $$('.thing', T).forEach(b => b.addEventListener('pointerdown', async () => { if (b.dataset.n) return; k++; b.dataset.n = k; b.classList.add('hit'); b.append(h('i.sel', null, k)); live.textContent = k; note5(k); const v = say(l, 'n_' + k); if (k === n) { await ctx.live(v); await ctx.wait(250); r(); } })));
  live.remove(); return answer(g, n, { sk: 'compter', key: 'ecris_nombre', first, host: right }).then(async ok => { await ctx.live(praise()); return ok; });
}
const note5 = k => fx('n' + (k - 1) % 8, 1, .7);
export async function add(g, { first }) {
  const { ctx, l } = g, lv = skill('plus').lv, max = Math.min(cap(), [3, 5, 7, 10, 20][lv]); let a, b; do { a = 1 + rnd(Math.min(9, max - 1)); b = 1 + rnd(Math.min(9, max - a)); } while (g.used.has('p' + a + b) && Math.random() < .9); g.used.add('p' + a + b); const s = a + b, e = pick(FRUIT);
  const A = things(a, e, '.sm'), B = things(b, e, '.sm'), ans = h('div.answer.inl'); g.stage.replaceChildren(h('div.sum', null, h('div.grp', null, A, h('div.num.sel', null, a)), h('div.sign.sel', null, '+'), h('div.grp', null, B, h('div.num.sel', null, b)), h('div.sign.sel', null, '='), ans));
  let k = 0; for (const t of [...A.children, ...B.children]) t.addEventListener('pointerdown', () => { if (t.dataset.n) return; k++; t.dataset.n = k; t.classList.add('hit'); t.append(h('i.sel', null, k)); note5(k); say(l, 'n_' + k); });
  const read = async () => { for (const u of ['n_' + a, 'o_plus', 'n_' + b]) await ctx.live(say(l, u)); };
  const hint = async () => { k = 0; for (const t of [...A.children, ...B.children]) { delete t.dataset.n; $('i', t)?.remove(); } for (const t of [...A.children, ...B.children]) { k++; t.dataset.n = k; t.classList.add('hit'); t.append(h('i.sel', null, k)); note5(k); await ctx.live(say(l, 'n_' + k)); } };
  await read(); const ok = await answer(g, s, { sk: 'plus', key: 'addition', first, host: ans, after: { hint } }); await read(); await ctx.live(say(l, 'o_egal')); await ctx.live(say(l, 'n_' + s)); await ctx.live(praise()); return ok;
}
export async function sub(g, { first }) {
  const { ctx, l } = g, lv = skill('moins').lv, max = Math.min(cap(), [4, 5, 7, 10, 15][lv]), a = 2 + rnd(max - 1), b = 1 + rnd(Math.min(a, 5) - (a > 1 ? 1 : 0) || 1), e = pick(['🐥', '🦋', '🐸', '🐇', '🐠']); const A = things(a, e), ans = h('div.answer.inl');
  g.stage.replaceChildren(h('div.sum', null, h('div.grp.wide', null, A), h('div.eq.sel', null, a, h('span', null, '−'), b, h('span', null, '=')), ans)); appear([...A.children]); await ctx.wait(500);
  await ctx.live(say(l, 'n_' + a)); await ctx.live(say(l, 'o_moins')); [...A.children].slice(a - b).forEach((t, i) => setTimeout(() => { t.classList.add('leave'); snd.whoosh(); }, i * 260)); await ctx.live(say(l, 'n_' + b)); await ctx.wait(b * 200);
  const hint = async () => { let k = 0; for (const t of [...A.children].slice(0, a - b)) { k++; $('i', t)?.remove(); t.classList.add('hit'); t.append(h('i.sel', null, k)); await ctx.live(say(l, 'n_' + k)); } };
  const ok = await answer(g, a - b, { sk: 'moins', key: 'soustraction', first, host: ans, after: { hint } }); await ctx.live(praise()); return ok;
}
export async function compare(g, { first }) {
  const { ctx } = g, lv = skill('comparer').lv, max = Math.min(cap(), [5, 8, 10, 10, 15][lv]); let a = 1 + rnd(max), b; const gap = [3, 2, 1, 1, 1][lv]; do b = 1 + rnd(max); while (Math.abs(a - b) < Math.min(gap, 2)); const more = lv < 1 || Math.random() < .6, key = more ? 'plus' : 'moins', want = more ? Math.max(a, b) : Math.min(a, b);
  const e = pick(FRUIT), box = [a, b].map(n => h('button.basket', { type: 'button' }, things(n, e, '.sm'))); g.stage.replaceChildren(h('div.split.even', null, ...box)); g.b.again = () => ctx.live(tell(key)); appear(box); g.b.say(key); let miss = 0;
  return new Promise(res => box.forEach((x, i) => tap(x, async () => { if (g.stage.dataset.end) return; const n = [a, b][i]; if (n === want) { g.stage.dataset.end = 1; x.classList.add('yes'); snd.good(); burstOn(x); g.b.jump(); score('comparer', !miss); await ctx.live(say(g.l, 'n_' + n)); await ctx.live(praise()); delete g.stage.dataset.end; res(!miss); } else { miss++; snd.no(); x.classList.add('off'); cheerUp(); } })));
}
export async function hearNumber(g, { first }) {
  const { ctx, l } = g, lv = skill('nombre:' + l).lv, max = Math.min(capN(), [5, 10, 20, 50, 100][lv]), opts = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, 4), v = pick(opts), row = h('div.tiles.big'); const ear = h('button.ear', { type: 'button', 'aria-label': 'Réécouter' }, em('🔊')); g.stage.replaceChildren(ear, row);
  const again = () => ctx.live(say(l, 'n_' + v)); tap(ear, again); g.b.again = again; lead(g, 'nombre', first, again); let miss = 0;
  return new Promise(res => { const t = opts.map(n => { const b = h('button.tile.sel', { type: 'button' }, n); row.append(b); tap(b, async () => { if (row.dataset.end) return; if (n === v) { row.dataset.end = 1; b.classList.add('yes'); snd.good(); burstOn(b); g.b.jump(); score('nombre:' + l, !miss); await again(); await ctx.live(praise()); res(!miss); } else { miss++; b.classList.add('off'); snd.no(); await ctx.live(say(l, 'n_' + n)); if (miss > 1) t[opts.indexOf(v)].classList.add('hint'); again(); } }); return b; }); appear(t); });
}

/* ---------- Parler ---------- */
let stream = null; export const micOK = () => droits.mic && isSecureContext && !!navigator.mediaDevices?.getUserMedia; let micDenied = false;
export function closeMic() { stream?.getTracks().forEach(t => t.stop()); stream = null; try { navigator.audioSession.type = 'playback'; } catch { } }
const uv = k => voice(av(setg('ui'), 'u_v_' + k)), utx = k => D.tit['v_' + k][setg('ui')];
/** le mot attendu et le mot entendu, l'un sous l'autre : les lettres reconnues sont vertes */
const compa = (mot, dit, q) => { const n = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), A = [...mot], B = [...dit.replace(/[.!?,\s]+$/, '')], a = A.map(n), b = B.map(n), M = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)); for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) M[i][j] = a[i] === b[j] ? M[i + 1][j + 1] + 1 : Math.max(M[i + 1][j], M[i][j + 1]); const va = new Set(), vb = new Set(); for (let i = 0, j = 0; i < a.length && j < b.length;) if (a[i] === b[j]) { va.add(i++); vb.add(j++); } else M[i + 1][j] >= M[i][j + 1] ? i++ : j++; const L = (X, v) => X.map((c, i) => h('i' + (v.has(i) ? '.juste' : ''), null, c)); return h('div.compa.q' + q, null, h('div', null, ico('speaker-high-b'), h('b.sel', null, ...L(A, va))), h('div', null, ico('ear-o'), h('b.sel', null, ...L(B, vb))), em(q === 3 ? '✔' : q === 2 ? '👍' : '🔁', 'verd')); };
export async function speak(g, { first, themeId, lire }) {
  const { ctx, l } = g, pool = (themeId ? theme(themeId).items : [...theme('mots').items, ...theme('animaux').items, ...theme('famille').items, ...theme('fruits').items]).filter(i => !g.used.has('s' + i.i) && (!lire || (!i.e.startsWith('#') && i[l].length < 11))), it = g.same || pickWords(l, pool, 3)[rnd(3)] || pick(allItems); if (!g.same) g.tryS = 0; g.same = null; g.used.add('s' + it.i);
  musicQuiet(true); ctx.clean.push(closeMic); if (micOK() && setg('ecoute')) fetch('api/ecoute?l=' + l).catch(() => { }); // l'oreille du serveur se prépare
  const ring = h('i.lvl'), mic = h('button.mic', { type: 'button', 'aria-label': 'Parler' }, ring, em('🎤')), pic = picOf(it, 'huge'), face = h('div.present.talky' + (lire ? '.lirev' : ''), null, pic, h('span.lbl.sel', null, it[l])), foot = h('div.microw'); g.stage.replaceChildren(h('div.split', null, face, foot));
  const model = () => ctx.live(say(l, 'w_' + it.i)), cache = lire && !g.tryS; if (cache) pic.style.visibility = 'hidden'; const montre = () => { pic.style.visibility = ''; }; tap(face, () => { montre(); model(); }); g.b.again = lire ? () => ctx.live(uv('lis')) : model;
  if (cache) { g.b.text(utx('lis')); if (first) await ctx.live(uv('lis')); } else { if (first) await g.b.say('repete'); else g.b.text(txt('repete')); await model(); }
  // fini : « bravo » seulement si le mot a vraiment été reconnu
  const okay = async (q, muet) => { montre(); if (q !== null) markWord(l, it.i, q > 1); if (q > 1) { snd.good(); g.b.jump(); burstOn(face, 22); score('parler', q === 3, 1); if (!muet) await ctx.live(praise()); } return q === null ? true : q > 1; };
  if (!micOK() || micDenied) { g.b.text(txt('sans_micro')); if (first) await ctx.live(tell('sans_micro')); const yes = btn('go', em('▶'), () => { }, 'Suite'); foot.replaceChildren(btn('round', em('🔊'), model, 'Réécouter'), yes); await new Promise(r => yes.addEventListener('click', r, { once: true })); return okay(null); }
  foot.append(mic); mic.classList.add('wait'); const go1 = new Promise(r => tap(mic, r)); if (!cache) { if (first) g.b.say('parle'); else g.b.text(txt('parle')); } // on peut toucher sans attendre la fin de la consigne
  await go1; hush(); mic.classList.remove('wait'); mic.dataset.busy = 1;
  const encore = () => { g.tryS = (g.tryS || 0) + 1; g.used.delete('s' + it.i); g.same = it; return speak(g, { first: false, themeId, lire }); };
  const R = await ctx.live(record(ctx, { ring, mic, max: 4200, silence: 850 })); if (!R) { micDenied = true; delete mic.dataset.busy; g.used.delete('s' + it.i); g.same = it; return speak(g, { first: true, themeId, lire }); }
  if (R.loud < 4) { g.b.text(utx('rien')); await ctx.live(uv('rien')); if ((g.tryS || 0) > 2) { g.same = null; return okay(null); } return encore(); }
  const blob = R.blob, url = URL.createObjectURL(blob); ctx.clean.push(() => URL.revokeObjectURL(url)); const heardP = setg('ecoute') ? judgeVoice(blob, l, it) : Promise.resolve(null), me = async () => { face.classList.add('wob'); await ctx.live(voice(url)); face.classList.remove('wob'); };
  mic.classList.add('think'); g.b.text(utx('attends')); let r; const vite = await Promise.race([heardP.then(x => [x]), ctx.wait(1500)]); if (vite) r = vite[0]; else { await ctx.live(uv('attends')); r = await ctx.live(heardP); } mic.classList.remove('think'); montre();
  g.q = r ? r.q : 0; if (r) foot.prepend(compa(it[l], r.heard || '…', r.q));
  // on réécoute les deux : le copain, puis l'enfant
  if (r?.q === 3) { confetti(); snd.win(); g.b.jump(); g.b.text(txt('o_top')); await ctx.live(tell('o_top')); } else { const k = !r ? 'incertain' : r.q === 2 ? 'presque' : 'autre'; if (r?.q === 1) snd.no(); g.b.text(utx(k)); await ctx.live(uv(k)); await model(); await me(); }
  // comparer autant qu'on veut : le copain, sa propre voix, recommencer, ou continuer
  const w = pal(), poor = r?.q === 1, trop = (g.tryS || 0) >= 2, bar = h('div.cmp'), next = ctx.live(new Promise(res => { let tm; const arm = () => { clearTimeout(tm); tm = setTimeout(() => ctx.alive && res('ok'), poor ? 30000 : 12000); }; const B = (cls, k, f, n) => tap(h('button.cmpb' + cls, { type: 'button', 'aria-label': n }, ...k), () => { arm(); f(); }); bar.append(B('', [palPic(w), em('🔊')], model, 'Écouter le copain'), B('', [em(P().avatar), em('🔊')], me, "M'écouter"), B(poor && !trop ? '.beat' : '', [em('🎤'), em('🔁')], () => res('re'), 'Recommencer'), B('.okb' + (poor && !trop ? '' : '.beat'), [em('▶')], () => res('ok'), 'Continuer')); arm(); })); mic.replaceWith(bar); const go3 = await next; bar.remove();
  if (go3 === 're') return encore(); if (poor) { g.b.text(utx('plustard')); await ctx.live(uv('plustard')); } return okay(r ? r.q : null, true);
}
/** enregistre jusqu'au silence ; rien ne quitte l'appareil ici */
export async function record(ctx, { ring, mic, max = 4200, silence = 850 }) {
  try { try { navigator.audioSession.type = 'play-and-record'; } catch { } if (!stream?.active) stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { return null; }
  if (!ctx.alive) { closeMic(); return null; }
  const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(m => MediaRecorder.isTypeSupported(m)), rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {}), chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const src = au.ctx.createMediaStreamSource(stream), an = au.ctx.createAnalyser(); an.fftSize = 1024; src.connect(an); const buf = new Float32Array(1024); let loud = 0, quietAt = 0, t0 = performance.now(), base = .012; mic?.classList.add('rec'); rec.start();
  await new Promise(r => { const f = () => { if (!ctx.alive) return r(); an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; s = Math.sqrt(s / 1024); const t = performance.now() - t0; if (t < 200) base = Math.min(.05, Math.max(base, s * 1.6)); if (ring) ring.style.boxShadow = `0 0 0 ${Math.min(26, s * 200) | 0}px rgba(255,200,61,.45)`; if (s > base + .02) { loud++; quietAt = t; } if ((loud > 5 && t - quietAt > silence && t > 1100) || t > max) return r(); requestAnimationFrame(f); }; f(); });
  src.disconnect(); mic?.classList.remove('rec'); if (ring) ring.style.transform = ''; const blob = await new Promise(r => { rec.onstop = () => r(new Blob(chunks, { type: rec.mimeType })); const last = () => r(new Blob(chunks, { type: rec.mimeType })); setTimeout(last, 2500); try { rec.stop(); } catch { last(); } }); if (!ctx.alive) closeMic(); return { blob, loud };
}
/** le serveur de la maison compare le mot entendu au mot attendu et à ses voisins */
async function judgeVoice(blob, l, it) {
  try { const buf = await blob.arrayBuffer(), a = await decode(buf), wav = toWav(a); if (!wav) return null; const th = D.themes.find(t => t.items.includes(it)), r = await limit(fetch('api/ecoute', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ l, wav, word: it[l], others: (th?.items || []).filter(x => x !== it && x[l] !== it[l]).map(x => x[l]) }) }), 25000); return r.ok ? await r.json() : null; } catch { return null; }
}
