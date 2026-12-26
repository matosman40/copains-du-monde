import { h, $, $$, D, LANGS, BUDDY, db, P, save, pull, setg, newProfile, routes, go, app, em, picOf, tap, btn, buddy, say, tell, txt, snd, note, music, musicQuiet, praise, callName, burst, burstOn, confetti, pick, shuffle, rnd, clamp, itemById, timeUp, wstat, preload, av, fx, unlock, eurl, calm, current } from './core.js';
import { scene, islandSvg } from './scene.js';
import * as G from './games.js';
import { accept, inkLine } from './trace.js';
import './parents.js';

const T = { // petits titres, dans la langue des consignes
  mots: ['Les mots', 'Words', 'Kata-kata', 'Palabras'], lettres: ['Les lettres', 'Letters', 'Huruf', 'Letras'], ecriture: ["J'écris", 'Writing', 'Menulis', 'Escribo'], nombres: ['Les nombres', 'Numbers', 'Angka', 'Números'],
  parler: ['Je parle', 'Speaking', 'Berbicara', 'Hablo'], musique: ['La musique', 'Music', 'Musik', 'Música'], ardoise: ['Je dessine', 'Drawing', 'Menggambar', 'Dibujo'], jardin: ['Mon jardin', 'My garden', 'Kebunku', 'Mi jardín'], aventure: ["L'aventure", 'Adventure', 'Petualangan', 'Aventura'],
  decouvre: ['Découvrir', 'Discover', 'Kenalan', 'Descubrir'], trouve: ['Écoute et trouve', 'Listen and find', 'Dengar dan cari', 'Escucha y busca'], memory: ['Memory', 'Memory', 'Memori', 'Memoria'], bruit: ["Cris d'animaux", 'Animal sounds', 'Suara hewan', 'Sonidos'],
  bulles: ['Les bulles', 'Bubbles', 'Gelembung', 'Burbujas'], premiere: ['Ça commence par…', 'Starts with…', 'Huruf pertama', 'Empieza por…'], grand: ['Petite et grande', 'Big and small', 'Besar dan kecil', 'Grande y pequeña'], tracer: ['Tracer', 'Trace', 'Menebalkan', 'Trazar'],
  formes: ['Les chemins', 'Paths', 'Garis', 'Caminos'], maj: ['Les capitales', 'Capitals', 'Huruf besar', 'Mayúsculas'], min: ['En attaché', 'Joined-up', 'Huruf sambung', 'Cursiva'], chiffres: ['Les chiffres', 'Digits', 'Angka', 'Cifras'], mot: ['Un mot', 'A word', 'Sebuah kata', 'Una palabra'],
  compte: ['Compter', 'Counting', 'Berhitung', 'Contar'], plus: ['Ajouter', 'Adding', 'Menambah', 'Sumar'], moins: ['Enlever', 'Taking away', 'Mengurangi', 'Restar'], compare: ['Plus ou moins', 'More or less', 'Lebih banyak', 'Más o menos'], entends: ['Écoute le nombre', 'Hear the number', 'Dengar angkanya', 'Escucha el número'],
};
export const t = k => T[k][LANGS.indexOf(setg('ui'))];
const L = () => { const l = P().lang, a = setg('langs'); return a.includes(l) ? l : a[0]; };

/* ---------- Barre du haut ---------- */
function bar(ctx, { back = 'carte', args, lang = true, onlang, dots = 0 } = {}) {
  const prog = h('div.prog', null, ...Array.from({ length: dots }, () => h('i')));
  const el = h('header.bar', null, btn('round.home', em(back === 'carte' ? '🏝' : '⬅'), () => go(back, args || {}), 'Retour'), prog, lang ? langBtn(ctx, onlang) : h('span.sp')); ctx.el.append(el); return { el, prog, set: i => $$('i', prog).forEach((x, j) => { x.classList.toggle('on', j < i); x.classList.toggle('cur', j === i); }) };
}
function langBtn(ctx, onlang) {
  const l = L(); const b = btn('lang', [em(BUDDY[l].e), h('small.sel', null, l.toUpperCase())], () => {
    if (setg('langs').length < 2) return tell('moi_fr');
    const close = () => ov.remove(), ov = h('div.over', { onclick: e => e.target === ov && close() }, h('div.pals', null, ...setg('langs').map(x => tap(h('button.pal' + (x === L() ? '.cur' : ''), { type: 'button', style: `--c:${BUDDY[x].c}` }, em(BUDDY[x].e), h('b', null, BUDDY[x].n), h('small', null, BUDDY[x].l)), async () => { P().lang = x; save(); if (BUDDY[x].cry) fx('c_' + BUDDY[x].cry, 1, 1); say(x, 'w_bonjour'); $$('.pal', ov).forEach(p => p.classList.remove('cur')); burst(innerWidth / 2, innerHeight / 2, 14); await ctx.wait(650); close(); onlang ? onlang(x) : go(ctx.name, ctx.args); }))));
    ctx.el.append(ov); tell('choix_langue');
  }, 'Changer de langue'); b.style.setProperty('--c', BUDDY[l].c); return b;
}
const starChip = () => h('div.stars.sel', null, em('⭐'), h('b', null, P().stars));

/* ---------- Qui joue ? ---------- */
const AVA = ['🦊', '🐰', '🐼', '🦄', '🐯', '🐸', '🐨', '🦁', '🐻', '🐵', '🐧', '🐱'], CLR = ['#ff6b5e', '#ffc83d', '#3f8cff', '#2fae4e', '#b06bff', '#ff7ab8'];
routes.profils = ctx => {
  const list = Object.values(db.profiles).sort((a, b) => a.id < b.id ? -1 : 1); ctx.el.append(scene('prairie'));
  const enter = async id => { db.cur = id; save(false); unlock(); snd.small(); go(timeUp() ? 'dodo' : 'carte', { hello: true }); };
  if (!list.length || ctx.args.add) {
    let av0 = pick(AVA), col = pick(CLR); const inp = h('input.name', { type: 'text', maxLength: 14, placeholder: 'Prénom', autocomplete: 'off', autocapitalize: 'words', spellcheck: false, 'aria-label': "Prénom de l'enfant" });
    const avs = h('div.avas', null, ...AVA.map(a => tap(h('button.ava' + (a === av0 ? '.cur' : ''), { type: 'button' }, em(a)), e => { av0 = a; $$('.ava', avs).forEach(x => x.classList.remove('cur')); e.currentTarget?.classList.add('cur'); })));
    const make = () => { const n = inp.value.trim(); if (!n) { inp.focus(); inp.classList.add('shake'); return; } const id = newProfile(n, av0, col); db.profiles[id].pets = ['chat']; enter(id); };
    inp.addEventListener('keydown', e => e.key === 'Enter' && make());
    ctx.el.append(h('div.start', null, h('h1.logo', { html: 'Les Copains<span>du Monde</span>' }), h('div.newp', null, h('p', null, 'Un adulte écrit le prénom, puis on choisit un animal.'), inp, avs, btn('go', "C'est parti !", make), list.length ? btn('txt', 'Annuler', () => go('profils')) : null))); return;
  }
  ctx.el.append(h('div.start', null, h('h1.logo', { html: 'Les Copains<span>du Monde</span>' }), h('div.who', null, ...list.map(p => tap(h('button.kid', { type: 'button', style: `--c:${p.color}` }, h('span', null, em(p.avatar)), h('b.sel', null, p.name)), () => enter(p.id))), tap(h('button.kid.add', { type: 'button' }, h('span', null, '+'), h('b', null, 'Ajouter')), () => go('profils', { add: 1 })))), h('div.parade', null, ...LANGS.map(l => em(BUDDY[l].e)))); preload(av('fr', 'i_bonjour'));
};

/* ---------- La carte ---------- */
const ISL = [
  ['mots', '#7ccf5a', '#5fb545', [['🐘', 34, 20, 40], ['🌴', 12, 4, 34], ['🍓', 64, 44, 20]], 15, 25, 26, 20], ['lettres', '#b79bf0', '#9476dd', [['🔤', 34, 14, 38], ['🫧', 66, 8, 24], ['🦋', 14, 26, 22]], 38, 20, 74, 18], ['ecriture', '#ffd76a', '#f0b83a', [['✏', 38, 8, 40], ['📖', 16, 30, 28], ['🌼', 68, 42, 18]], 62, 20, 26, 37], ['nombres', '#ff9f7d', '#ee7f5a', [['🔢', 35, 14, 38], ['🍎', 14, 38, 20], ['🎈', 70, 4, 26]], 85, 25, 74, 36],
  ['parler', '#6fd3b1', '#4bb892', [['🦜', 34, 8, 40], ['🎤', 64, 34, 24], ['🌺', 14, 40, 20]], 15, 74, 26, 66], ['musique', '#ff94b8', '#ec6d99', [['🎹', 30, 24, 42], ['🎵', 68, 4, 20], ['🥁', 10, 30, 24]], 38, 79, 74, 66], ['ardoise', '#8fc7ff', '#65a9f0', [['🎨', 32, 12, 42], ['🖍', 68, 26, 24], ['🌈', 8, 12, 26]], 62, 79, 26, 84], ['jardin', '#8edb6b', '#69bd48', [['🏡', 32, 6, 44], ['🐣', 14, 42, 20], ['🌻', 72, 24, 24]], 85, 74, 74, 84]];
routes.carte = async ctx => {
  if (!P()) return go('profils'); if (timeUp()) return go('dodo'); const p = P(), l = L(); music(setg('track'));
  const waves = Array.from({ length: 9 }, (_, i) => `<path class="swell" style="animation-delay:-${i * .9}s" d="M-120 ${70 + i * 115}${'q22-16 44 0t44 0'.repeat(22)}" fill="none" stroke="#fff" stroke-opacity="${i % 2 ? .1 : .17}" stroke-width="6" stroke-dasharray="${i % 2 ? '90 150' : '150 210'}"/>`).join('');
  ctx.el.append(h('div.sea', { html: `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">${waves}</svg>` }));
  const map = h('div.map'); ctx.el.append(map);
  ISL.forEach(([id, g1, g2, props, x, y, px, py], i) => { const b = tap(h('button.isl.' + 'i-' + id, { type: 'button', 'aria-label': t(id), style: `--x:${x}%;--y:${y}%;--px:${px}%;--py:${py}%;--d:-${i * .7}s` }, h('span.land', { html: islandSvg(i * 1.7, g1, g2) }), ...props.map(([e, a, c, s], k) => { const m = em(e); m.style.cssText = `left:${a}%;top:${c}%;width:${s}%;--k:-${k * .8 + i * .3}s`; return m; }), h('span.sign', null, t(id))), () => { snd.whoosh(); b.classList.add('zoom'); setTimeout(() => ctx.alive && go(id), 240); }); map.append(b); });
  const boat = tap(h('button.boat', { type: 'button', 'aria-label': t('aventure') }, em('⛵'), h('span.sign.big', null, t('aventure'))), () => go('aventure')); map.append(boat);
  const b = buddy(ctx, l); b.el.classList.add('onmap'); ctx.el.append(b.el);
  ctx.el.append(h('header.bar.top', null, tap(h('button.me', { type: 'button', style: `--c:${p.color}`, 'aria-label': 'Changer de joueur' }, em(p.avatar), h('b.sel', null, p.name)), () => go('profils')), starChip(), h('span.sp'), langBtn(ctx), btn('round.gear', em('⚙'), () => go('parents'), 'Coin des parents')));
  if (ctx.args.hello) { b.jump(); await ctx.wait(350); await ctx.live(callName()); await b.say('bienvenue'); } else { b.key = 'bienvenue'; b.text(''); }
};

/* ---------- Menus ---------- */
function menu(ctx, bg, tiles, { back, key, cls = '' } = {}) {
  ctx.el.append(scene(bg)); bar(ctx, { back }); const b = buddy(ctx, L());
  const grid = h('div.menu' + cls, null, ...tiles.map(([ic, lab, fn, o = {}], i) => { const e = tap(h('button.mt', { type: 'button', style: `--c:${o.c || CLR[i % 6]};animation-delay:${i * 45}ms` }, h('span.ic', null, ...(Array.isArray(ic) ? ic : [ic])), lab ? h('b', null, lab) : null, o.done ? h('i.done', null, em('⭐')) : null), fn); return e; }));
  ctx.el.append(grid, b.el); if (key) b.say(key); return { b, grid };
}
const play = (steps, back, bg, args = {}, stars = 1) => go('jeu', { steps, back, bg, args, stars });
const rep = (n, f, a) => Array.from({ length: n }, () => [f, typeof a === 'function' ? a : a || {}]);
const themeTiles = cb => D.themes.map(th => { const l = L(), k = th.items.filter(i => (wstat(l, i.i)?.b || 0) >= 2).length; return [em(th.e), th.t[setg('ui')], () => cb(th), { done: k >= th.items.length * .7 }]; });
routes.mots = ctx => menu(ctx, 'prairie', themeTiles(th => go('theme', { id: th.i })), { key: 'choix_theme', cls: '.many' });
routes.theme = (ctx, { id }) => { const th = G.theme(id), f = { themeId: id }; menu(ctx, 'prairie', [[em('👀'), t('decouvre'), () => go('decouvre', { id })], [em('👂'), t('trouve'), () => play(rep(6, 'listen', f), 'theme', 'prairie', { id })], [em('🧩'), t('memory'), () => play(rep(1, 'memory', f), 'theme', 'prairie', { id })], [em('🎤'), t('parler'), () => play(rep(4, 'speak', f), 'theme', 'jungle', { id })], ...(id === 'animaux' ? [[em('🐔'), t('bruit'), () => play(rep(5, 'animalNoise'), 'theme', 'prairie', { id })]] : [])], { back: 'mots', key: 'choix_theme' }); };
routes.lettres = ctx => menu(ctx, 'ciel', [[h('b.gl.sel', null, 'A'), t('tracer'), () => go('ecrire', { kind: 'maj', back: 'lettres' })], [em('🫧'), t('bulles'), () => play(rep(3, 'bubbles'), 'lettres', 'ciel')], [em('🍎'), t('premiere'), () => play(rep(5, 'firstLetter'), 'lettres', 'ciel')], [h('b.gl.sel', { html: 'A<i>a</i>' }), t('grand'), () => play(rep(6, 'matchCase'), 'lettres', 'ciel')]], { key: 'choix_theme' });
const gl = (s, c = '') => h('b.gl.sel' + c, null, s);
routes.ecriture = ctx => menu(ctx, 'atelier', [[h('b.gl', { html: '<svg viewBox="0 0 100 60"><path d="M4 50C4 6 32 6 32 50 32 6 64 6 64 50 64 6 96 6 96 50" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg>' }), t('formes'), () => go('ecrire', { kind: 'forme' })], [gl('A'), t('maj'), () => go('ecrire', { kind: 'maj' })], [gl('3'), t('chiffres'), () => go('ecrire', { kind: 'num' })], [gl('a', '.cursive'), t('min'), () => go('ecrire', { kind: 'min' })], [em('📖'), t('mot'), () => play(rep(2, 'writeWord'), 'ecriture', 'atelier')]], { key: 'choix_theme' });
routes.ecrire = (ctx, { kind, back = 'ecriture' }) => {
  const names = kind === 'forme' ? Object.keys(D.S) : kind === 'num' ? [...'0123456789'] : kind === 'min' ? [...'elituacdoqgnmrshpbkfjvwxyz'] : [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const next = kind === 'maj' ? G.nextLetters(1)[0] : names.find(n => !(P().glyphs[kind + n]?.ok)) || pick(names);
  menu(ctx, 'atelier', names.map(n => { const ok = P().glyphs[kind + n]?.ok || 0; const pts = D.G[n] || D.S[n], prev = kind === 'forme' ? h('b.gl', { html: `<svg viewBox="-10 -10 124 124">${pts.map(s => `<path d="M${s.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>` }) : gl(n, kind === 'min' ? '.cursive' : ''); return [prev, '', () => play([['lesson', { name: n, kind }]], 'ecrire', 'atelier', { kind, back }), { done: ok >= 2, c: n === next ? '#2fae4e' : undefined }]; }), { back, cls: '.many.glyphs' });
  $$('.mt', ctx.el)[names.indexOf(next)]?.classList.add('next');
};
routes.nombres = ctx => menu(ctx, 'plage', [[gl('123'), t('chiffres'), () => go('ecrire', { kind: 'num', back: 'nombres' })], [em('🍓'), t('compte'), () => play(rep(4, 'count'), 'nombres', 'plage')], [em('👂'), t('entends'), () => play(rep(5, 'hearNumber'), 'nombres', 'plage')], [em('⚖'), t('compare'), () => play(rep(5, 'compare'), 'nombres', 'plage')], [em('➕'), t('plus'), () => play(rep(4, 'add'), 'nombres', 'plage')], [em('➖'), t('moins'), () => play(rep(4, 'sub'), 'nombres', 'plage')]], { key: 'choix_theme' });
routes.parler = ctx => menu(ctx, 'jungle', themeTiles(th => play(rep(5, 'speak', { themeId: th.i }), 'parler', 'jungle')), { key: 'choix_theme', cls: '.many' });
routes.aventure = ctx => { // parcours du jour : révise, découvre, écrit, compte, parle
  const th = D.themes[Math.floor(Date.now() / 864e5) % 10].i, [A] = G.nextLetters(1), n = P().skills.plus?.n || 0, c = P().skills.compter?.n || 0;
  play([['listen', { themeId: th }], ['listen', {}], ['lesson', { name: A }], ['bubbles', { letter: A }], ['count', {}], [c < 4 ? 'compare' : n % 3 === 2 && setg('maxnum') >= 10 ? 'sub' : 'add', {}], [pick(['animalNoise', 'firstLetter']), {}], ['speak', { themeId: th }], ['listen', { themeId: th }]], 'carte', 'plage', {}, 3);
};

/* ---------- Le jeu : une suite d'étapes ---------- */
routes.jeu = async (ctx, a) => {
  if (timeUp()) return go('dodo'); const l = L(), sc = a.bg || 'prairie', adv = a.stars === 3; let bg = scene(sc); ctx.el.append(bg);
  const top = bar(ctx, { back: a.back, args: a.args, dots: a.steps.length }), stage = h('div.stage'), b = buddy(ctx, l); ctx.el.append(stage, b.el); const g = { ctx, stage, b, l, used: new Set() }, seen = new Set(); let good = 0;
  if (adv) await b.say('aventure');
  for (let i = 0; i < a.steps.length; i++) {
    const [f, o] = a.steps[i]; top.set(i); if (adv && i) { const nb = scene({ listen: 'prairie', lesson: 'atelier', bubbles: 'ciel', speak: 'jungle', animalNoise: 'prairie', firstLetter: 'ciel' }[f] || 'plage'); bg.after(nb); nb.classList.add('fadein'); const old = bg; bg = nb; setTimeout(() => old.remove(), 700); musicQuiet(false); }
    delete stage.dataset.end; stage.className = 'stage g-' + f; ctx.el.classList.toggle('has-side', f === 'lesson' || f === 'writeWord'); const ok = await ctx.live(G[f](g, { ...o, first: !seen.has(f) })); seen.add(f); if (ok) good++; top.set(i + 1); await ctx.wait(250);
  }
  go('bravo', { ...a, good });
};
const PETS = ['chat', 'fleur', 'lapin', 'arbre', 'canard', 'papillon', 'vache', 'maison', 'poule', 'chien', 'tortue', 'arcenciel', 'mouton', 'grenouille', 'cheval', 'bateau', 'cochon', 'elephant', 'velo', 'singe', 'girafe', 'poisson', 'nounours', 'lion', 'tracteur', 'orangoutan', 'dauphin', 'tigre', 'ballon', 'volcan', 'train', 'fusee', 'etoile', 'gateau', 'cadeau', 'avion'];
routes.bravo = async (ctx, a) => {
  const p = P(), before = p.stars; p.stars += a.stars; save(); ctx.el.append(scene('prairie')); const box = h('div.party'), big = h('div.bigstar', null, ...Array.from({ length: a.stars }, () => em('⭐'))), crew = h('div.crew', null, ...LANGS.map(l => em(BUDDY[l].e))); box.append(big, crew); ctx.el.append(box);
  ctx.el.append(h('header.bar.top', null, h('span.sp'), starChip())); confetti(); snd.win(); await ctx.wait(700); await ctx.live(callName('b')); await ctx.live(tell(a.stars > 1 ? 'fini_aventure' : 'fini'));
  if (Math.floor(p.stars / 2) > Math.floor(before / 2)) { const nw = PETS.find(x => !p.pets.includes(x)); if (nw) { // un œuf éclot
    const it = itemById[nw], egg = tap(h('button.egg', { type: 'button', 'aria-label': 'Ouvrir' }, em('🥚')), () => { }); let k = 0; box.replaceChildren(egg); await new Promise(r => egg.addEventListener('pointerdown', () => { k++; snd.flip(); egg.classList.remove('crack'); void egg.offsetWidth; egg.classList.add('crack'); burstOn(egg, 5, 'dot'); if (k >= 3) r(); })); if (!ctx.alive) return;
    p.pets.push(nw); save(); snd.win(); burstOn(egg, 40); box.replaceChildren(h('div.present', null, picOf(it, 'huge'), h('span.lbl.sel', null, it[L()]))); if (G.theme('animaux').items.includes(it) && D.cri[nw]) G.noise(nw); await ctx.live(tell('nouveau')); await ctx.live(say(L(), 'w_' + nw)); } }
  if (timeUp()) return go('dodo'); box.append(h('div.after', null, a.stars === 1 && a.steps ? btn('go', em('🔄'), () => go('jeu', a), 'Rejouer') : null, btn('go.alt', em('🏡'), () => go('jardin'), 'Mon jardin'), btn('go.isle', em('🏝'), () => a.back === 'carte' ? go('carte') : go(a.back, a.args), 'Continuer')));
};
routes.dodo = async ctx => { ctx.el.append(scene('nuit')); music('vallee'); const b = h('div.party', null, h('div.crew.zz', null, ...LANGS.map(l => em(BUDDY[l].e))), h('p.bubble.on.st', null, txt('dodo'))); ctx.el.append(b, h('header.bar.top', null, h('span.sp'), btn('round.gear', em('⚙'), () => go('parents', { more: 1 }), 'Coin des parents'))); await ctx.live(tell('dodo')); };

/* ---------- Découvrir ---------- */
routes.decouvre = (ctx, { id }) => {
  const th = G.theme(id); let l = L(), i = -1; ctx.el.append(scene('prairie')); bar(ctx, { back: 'theme', args: { id }, onlang: x => { l = x; go('decouvre', { id }); } }); const b = buddy(ctx, l), st = h('div.stage'); ctx.el.append(st, b.el); b.say('decouvre');
  const grid = () => { i = -1; const g = h('div.deck', null, ...th.items.map((it, k) => tap(h('button.card.sm', { type: 'button', style: `animation-delay:${k * 40}ms` }, picOf(it), h('span.lbl.sel', null, it[l])), () => show(k)))); st.replaceChildren(g); };
  const show = async k => {
    i = (k + th.items.length) % th.items.length; const it = th.items[i], me = i; b.text(D.cri[it.i]?.[l] || '');
    const pic = tap(h('button.hero', { type: 'button' }, picOf(it, 'huge')), async () => { pic.classList.remove('bop'); void pic.offsetWidth; pic.classList.add('bop'); if (D.cri[it.i]) { G.noise(it.i); await ctx.wait(1500); if (i === me) say(l, 'r_' + it.i); } else say(l, 'w_' + it.i); });
    const pals = h('div.four', null, ...setg('langs').map(x => { const q = tap(h('button.say', { type: 'button', style: `--c:${BUDDY[x].c}` }, em(BUDDY[x].e), h('span.sel', null, it[x])), async () => { q.classList.add('on'); await say(x, 'w_' + it.i); q.classList.remove('on'); }); return q; }));
    st.replaceChildren(h('div.zoomed', null, btn('round.prev', em('◀'), () => show(i - 1), 'Précédent'), h('div.zc', null, pic, pals), btn('round.nextb', em('▶'), () => show(i + 1), 'Suivant')), btn('round.all', em('🃏'), grid, 'Toutes les images'));
    snd.up(); const w = pals.children[setg('langs').indexOf(l)]; await ctx.wait(200); w?.classList.add('on'); await ctx.live(say(l, 'w_' + it.i)); w?.classList.remove('on'); (P().words[l + ':' + it.i] ||= { n: 0, ok: 0, b: 0, t: 0 }).n++; save();
  }; grid();
};

/* ---------- Musique ---------- */
const SONGS = { // airs traditionnels du domaine public : [lame, durée]
  jacques: ['🔔', '0-2 1-2 2-2 0-2 0-2 1-2 2-2 0-2 2-2 3-2 4-4 2-2 3-2 4-4 4-1 5-1 4-1 3-1 2-2 0-2 4-1 5-1 4-1 3-1 2-2 0-2 0-2 4-2 0-4 0-2 4-2 0-4'],
  etoile: ['🌟', '0-2 0-2 4-2 4-2 5-2 5-2 4-4 3-2 3-2 2-2 2-2 1-2 1-2 0-4 4-2 4-2 3-2 3-2 2-2 2-2 1-4 4-2 4-2 3-2 3-2 2-2 2-2 1-4 0-2 0-2 4-2 4-2 5-2 5-2 4-4 3-2 3-2 2-2 2-2 1-2 1-2 0-4'],
  lune: ['🌙', '0-2 0-2 0-2 1-2 2-4 1-4 0-2 2-2 1-2 1-2 0-6 0-2 0-2 0-2 1-2 2-4 1-4 0-2 2-2 1-2 1-2 0-6'],
  mary: ['🐑', '2-2 1-2 0-2 1-2 2-2 2-2 2-4 1-2 1-2 1-4 2-2 4-2 4-4 2-2 1-2 0-2 1-2 2-2 2-2 2-2 2-2 1-2 1-2 2-2 1-2 0-6'],
  joie: ['🌈', '2-2 2-2 3-2 4-2 4-2 3-2 2-2 1-2 0-2 0-2 1-2 2-2 2-3 1-1 1-4 2-2 2-2 3-2 4-2 4-2 3-2 2-2 1-2 0-2 0-2 1-2 2-2 1-3 0-1 0-4'],
};
const KEYC = ['#ef3e3e', '#ff8a1f', '#ffd21f', '#4fbf4a', '#1fa39a', '#5b6fe6', '#a052d9', '#ef3e3e'], SOLF = ['DO', 'RÉ', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO'];
routes.musique = ctx => {
  musicQuiet(true); ctx.el.append(scene('concert')); bar(ctx, { lang: false }); const b = buddy(ctx, L()); let song = null, pos = 0, auto = 0; for (let i = 0; i < 8; i++) preload(`s/n${i}.mp3`);
  const keys = KEYC.map((c, i) => { const k = h('button.key', { type: 'button', style: `--c:${c};--i:${i}` }, h('i'), h('b.sel', null, SOLF[i]), h('i')); k.addEventListener('pointerdown', e => { e.preventDefault(); k.releasePointerCapture?.(e.pointerId); auto++; hit(i, true); }); return k; });
  const xy = h('div.xylo', null, h('div.rail'), h('div.rail.r2'), ...keys), friends = h('div.band', null, ...LANGS.map(l => em(BUDDY[l].e))), prog = h('div.sprog', null, h('i'));
  const hit = (i, user) => { note(i); const k = keys[i]; k.classList.remove('hit'); void k.offsetWidth; k.classList.add('hit'); const r = k.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height * .3, 5, 'star', { c: KEYC[i], v: 5 }); const f = friends.children[i % 4]; f.classList.remove('jump'); void f.offsetWidth; f.classList.add('jump'); if (user && song && +song[pos][0] === i) { pos++; mark(); if (pos >= song.length) done(); } };
  const mark = () => { keys.forEach((k, i) => k.classList.toggle('next', !!song && pos < song.length && +song[pos][0] === i)); $('i', prog).style.width = song ? pos / song.length * 100 + '%' : 0; };
  const done = async () => { song = null; mark(); confetti(); await ctx.wait(500); snd.win(); P().stars++; save(); await ctx.live(praise()); };
  const pickSong = (id, el) => { $$('.sg', list).forEach(x => x.classList.remove('cur')); el.classList.add('cur'); auto++; song = id ? SONGS[id][1].split(' ').map(x => x.split('-').map(Number)) : null; pos = 0; mark(); b.say(id ? 'xylo' : 'libre'); };
  const listenBtn = btn('sg.ear2', em('👂'), async () => { const s = (song || SONGS.jacques[1].split(' ').map(x => x.split('-').map(Number))), me = ++auto; for (const [n, d] of s) { if (me !== auto || !ctx.alive) return; hit(n); await ctx.wait(d * 210); } }, 'Écouter la chanson');
  const list = h('div.songs', null, ...Object.entries(SONGS).map(([id, [e]]) => { const x = btn('sg', em(e), () => pickSong(id, x), id); return x; }), (() => { const x = btn('sg.cur', em('🎹'), () => pickSong(null, x), 'Jouer librement'); return x; })(), listenBtn);
  ctx.el.append(h('div.concert', null, friends, list, prog, xy), b.el); b.say('libre');
};

/* ---------- Ardoise ---------- */
routes.ardoise = ctx => {
  ctx.el.append(scene('atelier')); bar(ctx, { lang: false }); const b = buddy(ctx, L()); const cv = h('canvas.slate'), g = cv.getContext('2d'); let color = '#ff6b5e', mode = 'pen', size = 12, hist = [], hu = 0;
  const area = h('div.slatewrap', null, cv); let W, H; const fit = () => { const r = Math.min(2, devicePixelRatio || 1), old = cv.width ? cv.toDataURL() : null; W = cv.clientWidth; H = cv.clientHeight; if (!W) return; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); if (old) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, W, H); im.src = old; } };
  const snap = () => { hist.push(g.getImageData(0, 0, cv.width, cv.height)); if (hist.length > 8) hist.shift(); }; const live = new Map(); const STAMP = ['⭐', '🌸', '🦋', '🐱', '❤', '🦄', '🐠', '🌈']; let stamp = STAMP[0]; const imgs = Object.fromEntries(STAMP.map(e => { const i = new Image(); i.src = eurl(e); return [e, i]; }));
  const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType === 'pen' ? .35 + e.pressure * 1.1 : .9]; };
  const dab = (a, c) => { if (mode === 'rub') { g.strokeStyle = '#fff'; inkLine(g, a, c, size * 4); return; } hu += Math.hypot(a[0] - c[0], a[1] - c[1]) * .7; g.strokeStyle = mode === 'rain' ? `hsl(${hu % 360} 90% 58%)` : color; inkLine(g, a, c, size * 1.4); if (mode === 'glit' && Math.random() < .5) { for (let i = 0; i < 3; i++) { g.fillStyle = pick(['#fff', '#ffe27a', '#ffd21f', color]); g.beginPath(); g.arc(c[0] + (Math.random() - .5) * size * 3.5, c[1] + (Math.random() - .5) * size * 3.5, 1 + Math.random() * 3.4, 0, 7); g.fill(); } } };
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  cv.addEventListener('pointerdown', e => { if (!accept(e)) return; if (!live.size) snap(); const p = pt(e); try { cv.setPointerCapture(e.pointerId); } catch { } if (mode === 'stamp') { const s = 60 + size * 4; g.drawImage(imgs[stamp], p[0] - s / 2, p[1] - s / 2, s, s); snd.up(); return; } live.set(e.pointerId, p); dab(p, [p[0] + .1, p[1], p[2]]); });
  cv.addEventListener('pointermove', e => { let a = live.get(e.pointerId); if (!a) return; const l = e.getCoalescedEvents?.(); for (const c of l?.length ? l : [e]) { const p = pt(c); dab(a, p); a = p; } live.set(e.pointerId, a); }); for (const v of ['pointerup', 'pointercancel']) cv.addEventListener(v, e => live.delete(e.pointerId));
  const tools = h('div.palette'), sel = el => { $$('.ink,.tl', tools).forEach(x => x.classList.remove('cur')); el.classList.add('cur'); };
  for (const c of ['#ff6b5e', '#ff9a2e', '#ffd21f', '#4fbf4a', '#29b6d8', '#3f6fff', '#a052d9', '#ff7ab8', '#8a5a33', '#23344d']) { const x = btn('ink' + (c === color ? '.cur' : ''), '', () => { color = c; if (mode !== 'glit') mode = 'pen'; sel(x); }, 'Couleur'); x.style.setProperty('--c', c); tools.append(x); }
  const tool = (e, f, n) => { const x = btn('tl', em(e), () => { f(); sel(x); }, n); tools.append(x); return x; }; tool('🌈', () => mode = 'rain', 'Arc-en-ciel'); tool('✨', () => mode = 'glit', 'Paillettes'); const st = tool('⭐', () => { if (mode === 'stamp') { stamp = STAMP[(STAMP.indexOf(stamp) + 1) % STAMP.length]; $('img', st).src = eurl(stamp); } mode = 'stamp'; }, 'Tampon'); tool('🧽', () => mode = 'rub', 'Gomme');
  const sz = btn('tl.sz', h('i'), () => { size = size === 12 ? 26 : size === 26 ? 5 : 12; sz.style.setProperty('--s', size); }, 'Taille'); sz.style.setProperty('--s', 12); tools.append(sz, btn('tl', em('↩'), () => { const i = hist.pop(); if (i && i.width === cv.width) g.putImageData(i, 0, 0); }, 'Annuler'), btn('tl', em('🗑'), () => { snap(); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); snd.whoosh(); }, 'Tout effacer'), btn('tl.save', em('💾'), async () => { const s = h('canvas', { width: 1000, height: Math.round(1000 * H / W) }); s.getContext('2d').drawImage(cv, 0, 0, s.width, s.height); confetti(); snd.small(); try { await fetch('api/dessins', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ who: P().name, img: s.toDataURL('image/jpeg', .85) }) }); } catch { } praise(); }, 'Garder le dessin'));
  ctx.el.append(h('div.studio', null, area, tools), b.el); fit(); let rt; ctx.on(window, 'resize', () => { clearTimeout(rt); rt = setTimeout(() => ctx.alive && fit(), 200); }); b.say('ardoise');
};

/* ---------- Mon jardin ---------- */
routes.jardin = ctx => {
  const p = P(), l = L(); let night = ctx.args.night; let bg = scene(night ? 'nuit' : 'prairie'); ctx.el.append(bg); bar(ctx); const b = buddy(ctx, l), field = h('div.field'), tray = h('div.tray'); ctx.el.append(field, tray, b.el); p.garden ||= {};
  const sky = btn('round.sun', em(night ? '🌙' : '☀'), () => go('jardin', { night: !night }), 'Jour ou nuit'); ctx.el.append(sky);
  const place = (el, x, y) => { el.style.left = x * 100 + '%'; el.style.top = y * 100 + '%'; el.style.zIndex = Math.round(y * 100); el.style.setProperty('--z', (.55 + y * .75).toFixed(2)); };
  const add = id => {
    const it = itemById[id]; if (!it) return; const el = h('div.pet', { style: `--d:-${rnd(30) / 10}s` }, picOf(it)); const [x, y] = p.garden[id]; place(el, x, y); field.append(el); let m = null;
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); m = { x: e.clientX, y: e.clientY, go: false }; el.classList.add('held'); });
    el.addEventListener('pointermove', e => { if (!m) return; if (!m.go && Math.hypot(e.clientX - m.x, e.clientY - m.y) < 10) return; m.go = true; const r = field.getBoundingClientRect(), nx = clamp((e.clientX - r.x) / r.width, .04, .96), ny = clamp((e.clientY - r.y) / r.height, .08, .97); p.garden[id] = [+nx.toFixed(3), +ny.toFixed(3)]; place(el, nx, ny); });
    const end = () => { if (!m) return; el.classList.remove('held'); if (m.go) { save(); snd.pop(); } else { el.classList.remove('jump'); void el.offsetWidth; el.classList.add('jump'); burstOn(el, 8); if (D.cri[id]) { G.noise(id); setTimeout(() => ctx.alive && say(l, 'w_' + id), 1300); } else say(l, 'w_' + id); b.text(it[l]); } m = null; }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  };
  const todo = p.pets.filter(x => !p.garden[x]); for (const id of p.pets) if (p.garden[id]) add(id);
  const fill = () => { tray.replaceChildren(...todo.map(id => { const c = tap(h('button.card.xs', { type: 'button' }, picOf(itemById[id])), () => { todo.splice(todo.indexOf(id), 1); p.garden[id] = [+(.2 + Math.random() * .6).toFixed(3), +(.55 + Math.random() * .3).toFixed(3)]; save(); add(id); snd.good(); burstOn(field.lastChild, 14); say(l, 'w_' + id); fill(); }); return c; }), ...(p.pets.length < PETS.length ? [h('span.nextegg', null, em('🥚'), h('span.pips', null, ...[0, 1].map(i => h('i' + (p.stars % 2 > i ? '.on' : '')))))] : [])); }; fill(); b.say('jardin');
};

/* ---------- Démarrage ---------- */
(async () => {
  await pull(); await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); $('#boot')?.remove(); go('profils');
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
