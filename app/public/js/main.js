import { logDone } from './admin.js'; import { obj, oops, hush, niv, capN, award, purse, starRow, showHand, demoOf, sayAs, PALS, CREW, pal, setPal, palPic, track, h, $, $$, D, LANGS, BUDDY, db, P, save, pull, setg, newProfile, routes, go, app, em, picOf, tap, btn, buddy, say, tell, txt, snd, note, music, musicQuiet, praise, callName, burst, burstOn, confetti, pick, shuffle, rnd, clamp, itemById, timeUp, wstat, preload, av, fx, unlock, eurl, calm, current } from './core.js';
import { scene, islandSvg } from './scene.js';
import * as G from './games.js';
import { qrlib } from './parents.js';
import * as PZ from './puzzles.js';
import { giveQuest, quests, storyRoute } from './story.js';
import './studio.js'; import { door } from './photo.js'; import { mailbox } from './famille.js'; import './ensemble.js'; import { devine } from './savoir.js'; import { myTurns } from './jeux.js'; import './tete.js';
import './lire.js'; import { accueil } from './droits.js'; import './garden.js'; import './jardin.js'; import './faire.js'; import './dessiner.js';
import './code.js';
import './fete.js';
import * as PL from './plus.js';
import { where } from './voyage.js';
const GG = { ...G, ...PZ, ...PL, where, devine };

const T = { // petits titres, dans la langue des consignes
  mots: ['Les mots', 'Words', 'Kata-kata', 'Palabras'], lettres: ['Les lettres', 'Letters', 'Huruf', 'Letras'], ecriture: ["J'écris", 'Writing', 'Menulis', 'Escribo'], nombres: ['Les nombres', 'Numbers', 'Angka', 'Números'],
  code: ['Le robot', 'Coding', 'Robot', 'El robot'], voyage: ['En voyage', 'Travel', 'Jalan-jalan', 'De viaje'], savoir: ['Je découvre', 'I discover', 'Aku tahu', 'Descubro'], jeux: ['Les jeux', 'Games', 'Permainan', 'Los juegos'], tete: ['Jeux de tête', 'Brain games', 'Asah otak', 'Retos'], photo: ['Les photos', 'Photos', 'Foto', 'Fotos'], famille: ['La famille', 'Family', 'Keluarga', 'La familia'], fete: ['La fête', 'Fun fair', 'Pesta', 'La feria'], syllable: ['Les syllabes', 'Syllables', 'Suku kata', 'Las sílabas'], sylpuz: ['Syllabes mélangées', 'Syllable puzzle', 'Susun suku kata', 'Sílabas revueltas'], readword: ['Je lis un mot', 'Read a word', 'Membaca kata', 'Leo una palabra'], readphrase: ['Je lis une phrase', 'Read a sentence', 'Membaca kalimat', 'Leo una frase'], dictation: ['La dictée', 'Dictation', 'Dikte', 'El dictado'], gender: ['Le ou la ?', 'Le or la?', 'Le atau la?', '¿El o la?'], missing: ['Le nombre caché', 'Missing number', 'Angka hilang', 'El número oculto'], order: ['Je range', 'Put in order', 'Urutkan', 'Ordeno'], tens: ['Les dizaines', 'Tens', 'Puluhan', 'Las decenas'], clock: ["L'heure", 'The time', 'Jam', 'La hora'],
  faire: ["J'apprends à faire", 'How it works', 'Belajar caranya', 'Aprendo a hacer'],
  puzzles: ['Les puzzles', 'Puzzles', 'Puzzle', 'Puzles'], village: ['Le village', 'The village', 'Kampung', 'El pueblo'], dessin: ['Je dessine', 'Drawing', 'Menggambar', 'Dibujo'], jigsaw: ['Le puzzle', 'Jigsaw', 'Puzzle gambar', 'Rompecabezas'], shadows: ['Les ombres', 'Shadows', 'Bayangan', 'Sombras'], pattern: ['La suite', 'Patterns', 'Pola', 'La serie'], spell: ['Lettres mélangées', 'Mixed letters', 'Susun huruf', 'Letras revueltas'], scratch: ['Gratte-gratte', 'Scratch', 'Gosok', 'Rasca'], maze: ['Le labyrinthe', 'Maze', 'Labirin', 'Laberinto'], dots: ['Points à relier', 'Join the dots', 'Titik-titik', 'Une los puntos'],
  parler: ['Je parle', 'Speaking', 'Berbicara', 'Hablo'], musique: ['La musique', 'Music', 'Musik', 'Música'], ardoise: ['Je dessine', 'Drawing', 'Menggambar', 'Dibujo'], jardin: ['Mon jardin', 'My garden', 'Kebunku', 'Mi jardín'], aventure: ["L'aventure", 'Adventure', 'Petualangan', 'Aventura'],
  decouvre: ['Découvrir', 'Discover', 'Kenalan', 'Descubrir'], trouve: ['Écoute et trouve', 'Listen and find', 'Dengar dan cari', 'Escucha y busca'], memory: ['Memory', 'Memory', 'Memori', 'Memoria'], bruit: ["Cris d'animaux", 'Animal sounds', 'Suara hewan', 'Sonidos'],
  bulles: ['Les bulles', 'Bubbles', 'Gelembung', 'Burbujas'], premiere: ['Ça commence par…', 'Starts with…', 'Huruf pertama', 'Empieza por…'], grand: ['Petite et grande', 'Big and small', 'Besar dan kecil', 'Grande y pequeña'], tracer: ['Tracer', 'Trace', 'Menebalkan', 'Trazar'],
  formes: ['Les chemins', 'Paths', 'Garis', 'Caminos'], maj: ['Les capitales', 'Capitals', 'Huruf besar', 'Mayúsculas'], min: ['En attaché', 'Joined-up', 'Huruf sambung', 'Cursiva'], chiffres: ['Les chiffres', 'Digits', 'Angka', 'Cifras'], mot: ['Un mot', 'A word', 'Sebuah kata', 'Una palabra'],
  compte: ['Compter', 'Counting', 'Berhitung', 'Contar'], plus: ['Ajouter', 'Adding', 'Menambah', 'Sumar'], moins: ['Enlever', 'Taking away', 'Mengurangi', 'Restar'], compare: ['Plus ou moins', 'More or less', 'Lebih banyak', 'Más o menos'], entends: ['Écoute le nombre', 'Hear the number', 'Dengar angkanya', 'Escucha el número'],
};
export const t = k => T[k][LANGS.indexOf(setg('ui'))];
const L = () => PALS[pal()].l;

/* ---------- Barre du haut ---------- */
function bar(ctx, { back = 'carte', args, lang = true, onlang, dots = 0 } = {}) {
  const prog = h('div.prog', null, ...Array.from({ length: dots }, () => h('i')));
  const el = h('header.bar', null, btn('round.home', em(back === 'carte' ? '🏝' : '⬅'), () => go(back, args || {}), 'Retour'), prog, dots ? purse() : null, lang ? langBtn(ctx, onlang) : h('span.sp')); ctx.el.append(el); return { el, prog, set: i => $$('i', prog).forEach((x, j) => { x.classList.toggle('on', j < i); x.classList.toggle('cur', j === i); }) };
}
function langBtn(ctx, onlang) {
  const w = pal(), b = btn('lang', [palPic(w), h('small.sel', null, PALS[w].l.toUpperCase())], () => {
    const ls = setg('langs'), close = () => ov.remove(), who = Object.keys(PALS).filter(x => ls.includes(PALS[x].l)), ov = h('div.over', { onclick: e => e.target === ov && close() }, h('div.pals.p' + who.length, null, ...who.map(x => tap(h('button.pal' + (x === w ? '.cur' : ''), { type: 'button', style: `--c:${PALS[x].c}` }, palPic(x), h('b', null, PALS[x].n), h('small', null, BUDDY[PALS[x].l].l)), async e => {
      $$('.pal', ov).forEach(p => p.classList.remove('cur')); e.currentTarget?.classList.add('cur'); setPal(x); music(track()); if (PALS[x].cry) fx('c_' + PALS[x].cry, 1, 1); burst(innerWidth / 2, innerHeight / 2, 14); if (PALS[x].s) await ctx.live(sayAs(x, 'id', 'h_moi')); else { say(PALS[x].l, 'w_bonjour'); await ctx.wait(800); } close(); onlang ? onlang(PALS[x].l) : go(ctx.name, ctx.args); }))));
    ctx.el.append(ov); tell('choix_langue');
  }, 'Changer de copain'); b.style.setProperty('--c', PALS[w].c); return b;
}
const starChip = () => h('div.stars.sel', null, em('⭐'), h('b', null, P().stars));

/* ---------- Qui joue ? ---------- */
const AVA = ['a:fox', 'a:shiba', 'a:cow', 'a:sheep', 'a:horse', 'a:pig', 'a:stag', 'a:husky', 'a:trex', 'a:trice', 'a:koi', 'a:puffer', 'a:alpaca', 'a:para', 'a:zebra', 'a:donkey'], CLR = ['#ff6b5e', '#ffc83d', '#3f8cff', '#2fae4e', '#b06bff', '#ff7ab8'];
routes.profils = ctx => {
  const list = Object.values(db.profiles).sort((a, b) => a.id < b.id ? -1 : 1); ctx.el.append(scene('prairie'), linkBtn(ctx));
  const enter = async id => { db.cur = id; save(false); unlock(); snd.small(); go(timeUp() ? 'dodo' : 'carte', { hello: true }); };
  if (!list.length || ctx.args.add) {
    let age = 0, av0 = pick(AVA), col = pick(CLR), ui = /^id|^ms/.test(navigator.language) ? 'id' : 'fr', learn = null; const inp = h('input.name', { type: 'text', maxLength: 14, autocomplete: 'off', autocapitalize: 'words', spellcheck: false, 'aria-label': 'Prénom / Nama' });
    const W = { fr: ['Prénom', 'Je parle', "J'apprends", "C'est parti !", 'Annuler', 'Un adulte remplit cette page une seule fois.'], id: ['Nama', 'Aku berbicara', 'Aku belajar', 'Ayo mulai!', 'Batal', 'Orang dewasa mengisi halaman ini sekali saja.'], en: ['Name', 'I speak', 'I am learning', "Let's go!", 'Cancel', 'A grown-up fills in this page once.'], es: ['Nombre', 'Hablo', 'Aprendo', '¡Vamos!', 'Cancelar', 'Un adulto rellena esta página una sola vez.'] }, dflt = u => u === 'fr' ? ['fr', 'en', 'id', 'es'] : ['fr', ...(u === 'en' ? [] : ['en']), ...(u === 'id' ? ['id'] : [])];
    const avs = h('div.avas', null, ...AVA.map(a => tap(h('button.ava' + (a === av0 ? '.cur' : ''), { type: 'button' }, em(a)), e => { av0 = a; $$('.ava', avs).forEach(x => x.classList.remove('cur')); e.currentTarget?.classList.add('cur'); })));
    const make = () => { const n = inp.value.trim(); if (!n) { inp.focus(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); return; } const id = newProfile(n, av0, col, { ui, langs: learn, age, ...(age === 3 ? { adulte: true, niv: 3 } : { base: age }) }); db.profiles[id].pets = ['chat']; if (ui !== 'fr') db.profiles[id].pal = 'mathieu'; enter(id); };
    inp.addEventListener('keydown', e => e.key === 'Enter' && make()); const form = h('div.newp.wide');
    const draw = () => { const w = W[ui]; learn ||= dflt(ui); inp.placeholder = w[0]; const chip = (l, on, f) => tap(h('button.chip' + (on ? '.cur' : ''), { type: 'button', style: `--c:${BUDDY[l].c}` }, em(BUDDY[l].e), h('b', null, BUDDY[l].l)), f);
      form.replaceChildren(h('p', null, w[5]), inp, h('div.chips.ages', null, ...[['🐣', ['3–4 ans', '3–4', '3–4 th', '3–4 años']], ['🐥', ['5–6 ans', '5–6', '5–6 th', '5–6 años']], ['🦅', ['7–10 ans', '7–10', '7–10 th', '7–10 años']], ['🧑', ['Adulte', 'Adult', 'Dewasa', 'Adulto']]].map(([e, n], g) => tap(h('button.chip' + (g === age ? '.cur' : ''), { type: 'button', style: '--c:#2fae4e' }, em(e), h('b', null, n[LANGS.indexOf(ui)])), () => { age = g; draw(); }))), avs, h('div.ask', null, h('b.q', null, w[1]), h('div.chips', null, ...LANGS.map(l => chip(l, l === ui, () => { ui = l; learn = dflt(l); draw(); })))), h('div.ask', null, h('b.q', null, w[2]), h('div.chips', null, ...LANGS.map(l => chip(l, learn.includes(l), () => { learn = learn.includes(l) ? learn.filter(x => x !== l) : LANGS.filter(x => x === l || learn.includes(x)); if (!learn.length) learn = [l]; draw(); })))), h('div.row', null, list.length ? btn('txt', w[4], () => go('profils')) : null, btn('go', w[3], make))); };
    draw(); ctx.el.append(h('div.start.compact', null, h('h1.logo.sm', { html: 'Les Copains<span>du Monde</span>' }), form)); return;
  }
  ctx.el.append(h('div.start', null, h('h1.logo', { html: 'Les Copains<span>du Monde</span>' }), h('div.who', null, ...list.map(p => tap(h('button.kid', { type: 'button', style: `--c:${p.color}` }, h('span', null, em(p.avatar), h('i.flag', null, em(BUDDY[p.cfg?.ui || 'fr'].e))), h('b.sel', null, p.name)), () => enter(p.id))), tap(h('button.kid.add', { type: 'button' }, h('span', null, '+'), h('b', null, 'Ajouter / Tambah')), () => go('profils', { add: 1 })))), h('div.parade', null, ...Object.keys(PALS).map(x => palPic(x)))); preload(av('fr', 'i_bonjour')); if (!isSecureContext) fetch('api/access', { cache: 'no-store' }).then(r => r.json()).then(a => { if (ctx.alive && a.tunnel) ctx.el.append(door()); }).catch(() => { });
};

/** le lien Cloudflare du moment, visible dès l'accueil : QR code, adresse complète, bouton copier */
function linkBtn(ctx) {
  const show = async () => {
    const box = h('div.lnk', null, h('b', null, 'Le lien du site'), h('p', null, 'Recherche du lien…')), o = h('div.over', { onclick: e => e.target === o && o.remove() }, box); ctx.el.append(o); let a = null, first = true;
    while (o.isConnected && ctx.alive) { try { a = await (await fetch('api/access', { cache: 'no-store' })).json(); } catch { a = null; } if (a?.tunnel || !o.isConnected) break; if (first) box.lastChild.textContent = !a ? 'Le serveur ne répond pas.' : /TUNNEL=off/.test(a.tunnelError || '') ? a.tunnelError : (a.tunnelError || 'Cloudflare prépare le lien.') + ' Nouvel essai tout seul…'; await ctx.wait(4000); }
    if (!a?.tunnel) return; const url = a.fixe || a.tunnel, qr = h('div.qr'), txt = h('textarea.sel', { readOnly: true, rows: 3, value: url, 'aria-label': 'Lien complet' }), cp = btn('go', 'Copier le lien', async () => { try { await navigator.clipboard.writeText(url); } catch { txt.select(); document.execCommand('copy'); } cp.textContent = 'Copié'; setTimeout(() => cp.textContent = 'Copier le lien', 2000); });
    box.replaceChildren(h('b', null, 'Le lien du site'), qr, txt, h('div.row', null, cp, navigator.share ? btn('go.alt', 'Partager', () => navigator.share({ title: 'Les Copains du Monde', url }).catch(() => { })) : null, btn('txt', 'Fermer', () => o.remove())), h('p', null, a.fixe ? 'Cette adresse ne change pas.' : 'Ce lien change quand le conteneur redémarre : reviens le chercher ici.', ' Il ouvre l’espace de la famille. Pour la classe, prends celui de ⚙ → Classe.'));
    try { await qrlib(); const c = qrcode(0, 'M'); c.addData(url); c.make(); qr.innerHTML = c.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch { }
  };
  return tap(h('button.lkb', { type: 'button' }, em('🔗'), h('b', null, 'Lien du site')), show);
}

/* ---------- La carte ---------- */
const ISL = [ // nom, herbe ×2, objets, position paysage, position portrait
  ['mots', '#7ccf5a', '#5fb545', [['🐘', 34, 20, 40], ['🌴', 12, 4, 34], ['🍓', 64, 44, 20]], 9, 21, 18, 9], ['lettres', '#b79bf0', '#9476dd', [['🔤', 34, 14, 38], ['🫧', 66, 8, 24], ['🦋', 14, 26, 22]], 25.4, 15, 50, 7], ['ecriture', '#ffd76a', '#f0b83a', [['✏', 38, 8, 40], ['📖', 16, 30, 28], ['🌼', 68, 42, 18]], 41.8, 20, 82, 9], ['nombres', '#ff9f7d', '#ee7f5a', [['🔢', 35, 14, 38], ['🍎', 14, 38, 20], ['🎈', 70, 4, 26]], 58.2, 15, 18, 26], ['puzzles', '#6fc3e8', '#4aa3cf', [['🧩', 32, 8, 42], ['🔍', 68, 24, 24], ['⭐', 12, 20, 22]], 74.6, 20, 50, 24], ['code', '#9fe08a', '#74c25e', [['🤖', 32, 4, 40], ['🔁', 68, 26, 24], ['🌵', 12, 24, 24]], 91, 15, 82, 26],
  ['village', '#8fd66a', '#6cb84c', [['🛖', 8, 2, 36], ['🌴', 66, -4, 34]], 9, 77, 18, 67], ['parler', '#6fd3b1', '#4bb892', [['🦜', 34, 8, 40], ['🎤', 64, 34, 24], ['🌺', 14, 40, 20]], 25.4, 83, 50, 69], ['musique', '#ff94b8', '#ec6d99', [['🎹', 30, 24, 42], ['🎵', 68, 4, 20], ['🥁', 10, 30, 24]], 41.8, 78, 82, 67], ['dessin', '#8fc7ff', '#65a9f0', [['🎨', 32, 12, 42], ['🖍', 68, 26, 24], ['🌈', 8, 12, 26]], 58.2, 83, 18, 85], ['voyage', '#ffd98a', '#f3bd58', [['✈', 30, 4, 42], ['🗽', 70, 6, 24], ['🧳', 10, 28, 26]], 74.6, 78, 50, 87], ['jardin', '#8edb6b', '#69bd48', [['🏡', 32, 6, 44], ['🐣', 14, 42, 20], ['🌻', 72, 24, 24]], 91, 83, 82, 85]];
const FLY = ['papillon', 'avion', 'balon', 'etoile', 'fusee', 'dauphin', 'poisson', 'bateau'];
routes.carte = async ctx => {
  if (!P()) return go('profils'); if (timeUp()) return go('dodo'); if (setg('adulte') && !ctx.args.voir) return go('adulte'); const p = P(), l = L(); music(track());
  const nv = niv(); if (nv > (p.nv || 0)) { p.nv = nv; save(); setTimeout(() => ctx.alive && (confetti(), snd.win(), tell('niveau')), 900); }
  ctx.el.append(h('div.sea.ph', null, h('i'), h('i')));
  const map = h('div.map'); ctx.el.append(map);
  ISL.forEach(([id, g1, g2, props, x, y, px, py], i) => { const b = tap(h('button.isl.' + 'i-' + id, { type: 'button', 'aria-label': t(id), style: `--x:${x}%;--y:${y}%;--px:${px}%;--py:${py}%;--d:-${i * .7}s` }, h('img.land', { src: `d/i_${id}.webp`, alt: '', draggable: 'false' }), ...props.map(([e, a, c, s], k) => { const m = obj(e); m.style.cssText = `left:${a}%;top:${c}%;width:${s}%;--k:-${k * .8 + i * .3}s`; return m; }), id === 'village' ? h('span.folk', null, palPic('doudou'), palPic('shabila')) : null, h('span.sign', null, t(id))), () => { snd.whoosh(); b.classList.add('zoom'); setTimeout(() => ctx.alive && go(id), 240); }); map.append(b); });
  const boat = tap(h('button.boat', { type: 'button', 'aria-label': t('aventure') }, em('⛵'), h('span.sign.big', null, t('aventure'))), () => go('aventure')); map.append(boat, tap(h('button.fair.ftb', { type: 'button', 'aria-label': t('fete') }, obj('🎪'), h('span.sign', null, t('fete'))), () => go('fete')), tap(h('button.fair.mtb', { type: 'button', 'aria-label': t('faire') }, h('span.mtp', null, h('img', { src: 'd/f_cheval.webp', alt: '', draggable: 'false' }), h('img', { src: 'd/f_dino.webp', alt: '', draggable: 'false' }), h('img', { src: 'd/f_pompier.webp', alt: '', draggable: 'false' })), h('span.sign.big', null, t('faire'))), () => go('faire'))); if (setg('camera')) map.append(tap(h('button.fair.shotb', { type: 'button', 'aria-label': t('photo') }, obj('📸'), h('span.sign', null, t('photo'))), () => go('photo'))); const fam = tap(h('button.fair.famb', { type: 'button', 'aria-label': t('famille') }, obj('📬'), h('span.sign', null, t('famille'))), () => go('famille')); map.append(fam); mailbox(ctx, fam); const sav = tap(h('button.fair.lgb', { type: 'button', 'aria-label': t('savoir') }, obj(P().fav ? D.enc.find(e => e.i === P().fav)?.e || '🦕' : '🦕'), h('span.sign', null, t('savoir'))), () => go('savoir')), jx = tap(h('button.fair.jxb', { type: 'button', 'aria-label': t('jeux') }, obj('♟'), h('span.sign', null, t('jeux')), h('i.nb.sel')), () => go('jeux')); map.append(sav, jx); if (niv() > 1) map.append(tap(h('button.fair.ttb', { type: 'button', 'aria-label': t('tete') }, obj('🧠'), h('span.sign', null, t('tete'))), () => go('tete'))); (async () => { while (ctx.alive) { if (!document.hidden) { const n = await myTurns(); if (!ctx.alive) return; const had = jx.classList.contains('has'); $('.nb', jx).textContent = n; jx.classList.toggle('has', n > 0); if (n && !had) ctx.wait(6000).then(() => tell('ton_tour')); } await ctx.wait(20000); } })();
  const b = buddy(ctx, l); b.el.classList.add('onmap'); ctx.el.append(b.el); map.append(quests(ctx));
  // de temps en temps, un objet volant passe : l'attraper apprend un mot
  const fly = async () => { await ctx.wait(9000 + rnd(9000)); while (ctx.alive) { const it = itemById[pick(FLY)], f = h('button.flyer' + (Math.random() < .5 ? '.rev' : ''), { type: 'button', style: `top:${18 + rnd(56)}%`, 'aria-label': it[l] }, picOf(it)); f.addEventListener('animationend', e => e.target === f && f.remove()); f.addEventListener('pointerdown', () => { if (f.dataset.k) return; f.dataset.k = 1; snd.good(); burstOn(f, 26); f.classList.add('got'); say(l, 'w_' + it.i); b.text(it[l]); setTimeout(() => f.remove(), 700); }); map.append(f); await ctx.wait(26000 + rnd(16000)); } }; fly();
  ctx.el.append(h('header.bar.top', null, tap(h('button.me', { type: 'button', style: `--c:${p.color}`, 'aria-label': 'Changer de joueur' }, em(p.avatar), h('b.sel', null, p.name)), () => go('profils')), starChip(), purse(), h('span.sp'), langBtn(ctx), btn('round.gear', em('⚙'), () => go('parents'), 'Coin des parents')));
  if (ctx.args.hello) { b.jump(); await ctx.wait(350); await ctx.live(callName()); await b.say('bienvenue'); } else { b.key = 'bienvenue'; b.text(''); }
};

/* ---------- Menus ---------- */
// après une réussite, le gros bouton ▶ mène au jeu suivant du même menu
let suite = null; const same = (a, b) => JSON.stringify(a || {}) === JSON.stringify(b || {});
function nextOf(a) {
  if (a.next) return [h('img', { src: a.next.img, alt: '' }), () => go(...a.next.to)];
  if (a.story) return [em('📖'), () => storyRoute(a.story)]; if (!suite || a.back !== suite.name || !same(a.args, suite.args)) return a.steps?.[0]?.[0] === 'devine' ? [em('🐾'), () => go('savoir')] : null;
  for (let k = suite.i + 1; k < suite.i + suite.tiles.length; k++) { const j = k % suite.tiles.length, x = suite.tiles[j]; if (x[3]?.skip) continue; if (k >= suite.tiles.length && suite.name === 'theme') break; return [x[0], () => { suite.i = j; x[2](); }]; }
  if (suite.name === 'theme') { const n = D.themes[(D.themes.findIndex(x => x.i === a.args.id) + 1) % D.themes.length]; return [em(n.e), () => go('theme', { id: n.i })]; } return null;
}
function menu(ctx, bg, tiles, { back, key, cls = '' } = {}) {
  ctx.el.append(scene(bg)); bar(ctx, { back }); const b = buddy(ctx, L());
  const grid = h('div.menu' + cls, null, ...tiles.map(([ic, lab, fn, o = {}], i) => { const e = tap(h('button.mt', { type: 'button', style: `--c:${o.c || CLR[i % 6]};animation-delay:${i * 45}ms` }, h('span.ic', null, ...(Array.isArray(ic) ? ic : [ic])), lab ? h('b', null, lab) : null, o.done ? h('i.done', null, em('⭐')) : null), () => { suite = { name: ctx.name, args: ctx.args, tiles, i }; fn(); }); return e; }));
  ctx.el.append(grid, b.el); if (key) b.say(key); return { b, grid };
}
const play = (steps, back, bg, args = {}, stars = 1) => go('jeu', { steps, back, bg, args, stars });
const rep = (n, f, a) => Array.from({ length: n }, () => [f, typeof a === 'function' ? a : a || {}]);
const themeTiles = cb => D.themes.map(th => { const l = L(), k = th.items.filter(i => (wstat(l, i.i)?.b || 0) >= 2).length; return [em(th.e), th.t[setg('ui')], () => cb(th), { done: k >= th.items.length * .7 }]; });
routes.mots = ctx => menu(ctx, 'prairie', themeTiles(th => go('theme', { id: th.i })), { key: 'choix_theme', cls: '.many' });
routes.theme = (ctx, { id }) => { const th = G.theme(id), f = { themeId: id }; menu(ctx, 'prairie', [[em('👀'), t('decouvre'), () => go('decouvre', { id }), { skip: 1 }], [em('👂'), t('trouve'), () => play(rep(6, 'listen', f), 'theme', 'prairie', { id })], [em('🧩'), t('memory'), () => play(rep(1, 'memory', f), 'theme', 'prairie', { id })], [em('🎤'), t('parler'), () => play(rep(4, 'speak', f), 'theme', 'jungle', { id })], ...(id === 'animaux' ? [[em('🐔'), t('bruit'), () => play(rep(5, 'animalNoise'), 'theme', 'prairie', { id })]] : [])], { back: 'mots', key: 'choix_theme' }); };
/** les jeux plus avancés s'ouvrent avec le niveau */
const upto = l => l.filter(x => (x[3]?.lv ?? 0) <= niv() + 1).map(([a, b, c, o]) => [a, b, c, { ...(o || {}) }]);
const T3 = s => h('b.gl.sel' + (s.length > 3 ? '.s3' : s.length > 1 ? '.s2' : ''), null, s);
routes.lettres = ctx => { const pl = (f, n) => () => play(rep(n, f), 'lettres', 'ciel'), pl2 = (f, n) => () => play(rep(n, f, { lire: 1 }), 'lettres', 'ciel'), g = ['fr', 'es'].includes(L()); menu(ctx, 'ciel', upto([[T3('A'), t('tracer'), () => go('ecrire', { kind: 'maj', back: 'lettres' }), { skip: 1 }], [em('🫧'), t('bulles'), pl('bubbles', 3)], [em('🍎'), t('premiere'), pl('firstLetter', 5)], [h('b.gl.sel', { html: 'A<i>a</i>' }), t('grand'), pl('matchCase', 6)], ...(L() === 'fr' ? [[T3('ma'), t('syllable'), pl('syllable', 6), { lv: 1 }]] : []), [T3('la·pin'), t('sylpuz'), pl('sylpuz', 4), { lv: 1 }], [em('👓'), t('readword'), pl('readword', 6), { lv: 2 }], ...(g ? [[T3(L() === 'fr' ? 'le·la' : 'el·la'), t('gender'), pl('gender', 3), { lv: 2 }]] : []), ...(G.micOK() ? [[[em('👓'), em('🎤')], D.tit.v_titre[setg('ui')], pl2('speak', 5), { lv: 1 }]] : []), [em('📝'), t('dictation'), pl('dictation', 3), { lv: 2 }], [em('📖'), t('readphrase'), pl('readphrase', 5), { lv: 3 }]]), { key: 'choix_theme', cls: '.mid' }); };
const gl = (s, c = '') => h('b.gl.sel' + c, null, s);
routes.ecriture = ctx => menu(ctx, 'atelier', [[h('b.gl', { html: '<svg viewBox="0 0 100 60"><path d="M4 50C4 6 32 6 32 50 32 6 64 6 64 50 64 6 96 6 96 50" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg>' }), t('formes'), () => go('ecrire', { kind: 'forme' })], [gl('A'), t('maj'), () => go('ecrire', { kind: 'maj' })], [gl('3'), t('chiffres'), () => go('ecrire', { kind: 'num' })], [gl('a', '.cursive'), t('min'), () => go('ecrire', { kind: 'min' })], [em('📖'), t('mot'), () => play(rep(2, 'writeWord'), 'ecriture', 'atelier')]], { key: 'choix_theme' });
routes.ecrire = (ctx, { kind, back = 'ecriture' }) => {
  const names = kind === 'forme' ? Object.keys(D.S) : kind === 'num' ? [...'0123456789'] : kind === 'min' ? [...'elituacdoqgnmrshpbkfjvwxyz'] : [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const next = kind === 'maj' ? G.nextLetters(1)[0] : names.find(n => !(P().glyphs[kind + n]?.ok)) || pick(names);
  menu(ctx, 'atelier', names.map(n => { const ok = P().glyphs[kind + n]?.ok || 0; const pts = D.G[n] || D.S[n], prev = kind === 'forme' ? h('b.gl', { html: `<svg viewBox="-10 -10 124 124">${pts.map(s => `<path d="M${s.map(p => p[0] + ' ' + p[1]).join('L')}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>` }) : gl(n, kind === 'min' ? '.cursive' : ''); return [prev, '', () => play([['lesson', { name: n, kind }]], 'ecrire', 'atelier', { kind, back }), { done: ok >= 2, c: n === next ? '#2fae4e' : undefined }]; }), { back, cls: '.many.glyphs' });
  $$('.mt', ctx.el)[names.indexOf(next)]?.classList.add('next');
};
routes.nombres = ctx => { const pl = (f, n) => () => play(rep(n, f), 'nombres', 'plage'); menu(ctx, 'plage', upto([[T3('123'), t('chiffres'), () => go('ecrire', { kind: 'num', back: 'nombres' }), { skip: 1 }], [em('🍓'), t('compte'), pl('count', 4)], [em('👂'), t('entends'), pl('hearNumber', 5)], [em('⚖'), t('compare'), pl('compare', 5)], [em('➕'), t('plus'), pl('add', 4)], [em('➖'), t('moins'), pl('sub', 4)], [T3('1·2·3'), t('order'), pl('order', 4), { lv: 1 }], [T3('3+?'), t('missing'), pl('missing', 4), { lv: 2 }], [em('🧮'), t('tens'), pl('tens', 4), { lv: 2 }], [em('🕒'), t('clock'), pl('clock', 5), { lv: 2 }]]), { key: 'choix_theme', cls: '.mid' }); };
routes.puzzles = ctx => menu(ctx, 'plage', [['🧩', 'jigsaw', 2], ['🌑', 'shadows', 3], ['🐾', 'maze', 3], ['🪙', 'scratch', 4], ['🔢', 'dots', 3], ['🚦', 'pattern', 6], ['🔤', 'spell', 4]].map(([e, k, n]) => [em(e), t(k), () => play(rep(n, k), 'puzzles', { spell: 'ciel', jigsaw: 'atelier', maze: 'jungle' }[k] || 'plage')]), { key: 'choix_theme', cls: '.mid' });
routes.parler = ctx => menu(ctx, 'jungle', themeTiles(th => play(rep(5, 'speak', { themeId: th.i }), 'parler', 'jungle')), { key: 'choix_theme', cls: '.many' });
routes.aventure = ctx => { // parcours du jour : révise, découvre, écrit, compte, parle
  const th = D.themes[Math.floor(Date.now() / 864e5) % 10].i, [A] = G.nextLetters(1), n = P().skills.plus?.n || 0, c = P().skills.compter?.n || 0;
  play([['listen', { themeId: th }], [pick(['scratch', 'shadows', 'listen']), {}], ['lesson', { name: A }], ['bubbles', { letter: A }], ['count', {}], [c < 4 ? 'compare' : n % 3 === 2 && capN() >= 10 ? 'sub' : 'add', {}], [pick(['animalNoise', 'firstLetter', 'maze', 'pattern', 'dots']), {}], ['speak', { themeId: th }], [niv() > 1 ? pick(['readword', 'sylpuz', 'missing', 'tens']) : niv() > 0 ? pick(['syllable', 'sylpuz', 'order']) : 'listen', niv() ? {} : { themeId: th }]], 'carte', 'plage', {}, 3);
};

/* ---------- Le jeu : une suite d'étapes ---------- */
routes.jeu = async (ctx, a) => {
  if (timeUp()) return go('dodo'); const l = L(), sc = a.bg || 'prairie', adv = a.stars === 3; let bg = scene(sc); ctx.el.append(bg);
  const top = bar(ctx, { back: a.back, args: a.args, dots: a.steps.length }), stage = h('div.stage'), b = buddy(ctx, l); ctx.el.append(stage, b.el); const g = { ctx, stage, b, l, used: new Set() }, seen = new Set(); let good = 0, sumq = 0; b.g = g;
  // chaque étape a son propre fil : une fois réussie, ▶ passe à la suite sans attendre ; et si elle se coince, le jeu avance seul
  const step = (f, o) => new Promise(done => {
    stage.replaceChildren(); let over = false, won = 0, nx = null; const c = g.ctx = Object.create(ctx, { alive: { get: () => ctx.alive && !over }, wait: { value: ms => new Promise(r => setTimeout(() => c.alive && r(), ms)) }, live: { value: p => new Promise(r => Promise.resolve(p).catch(e => oops(f, e)).then(v => c.alive && r(v))) } });
    const fin = v => { if (over || !ctx.alive) return; over = true; clearInterval(iv); nx?.remove(); done(v); };
    const iv = setInterval(() => { if (!ctx.alive) return clearInterval(iv); if (!stage.querySelector('[data-end],.won') && !stage.dataset.end) { won = 0; return; } won ||= Date.now(); const d = Date.now() - won; if (d > 1100 && !nx) { nx = btn('go.nxs.beat', em('▶'), () => { hush(); fin(true); }, 'Suite'); ctx.el.append(nx); } if (d > 22000) { oops(f, 'étape trop longue'); hush(); fin(true); } }, 200);
    let p; try { p = GG[f](g, o); } catch (e) { p = Promise.reject(e); } Promise.resolve(p).then(fin, e => { oops(f, e); fin(false); });
  });
  if (adv) await b.say('aventure');
  for (let i = 0; i < a.steps.length; i++) {
    const [f, o] = a.steps[i]; top.set(i); if (adv && i) { const nb = scene({ listen: 'prairie', lesson: 'atelier', bubbles: 'ciel', speak: 'jungle', animalNoise: 'prairie', firstLetter: 'ciel' }[f] || 'plage'); bg.after(nb); nb.classList.add('fadein'); const old = bg; bg = nb; setTimeout(() => old.remove(), 700); musicQuiet(false); }
    delete stage.dataset.end; stage.className = 'stage g-' + f; ctx.el.classList.toggle('has-side', f === 'lesson' || f === 'writeWord'); g.q = 0; g.demo = null; const nf = (P().vu ||= {})[f] || 0; if (nf < 2) ctx.wait(3600).then(() => { if (top.el.isConnected && !g.q) showHand(ctx, demoOf(ctx, g)); }); const ok = await step(f, { ...o, first: !seen.has(f) }); P().vu[f] = nf + 1; const q = clamp(g.q || (ok ? 3 : 2), 1, 3); sumq += q; seen.add(f); if (!['lesson', 'speak'].includes(f)) { const r = starRow(q, '.mid'); ctx.el.append(r); setTimeout(() => r.remove(), 1100); } award(q, stage); if (ok) good++; giveQuest(f); top.set(i + 1); await ctx.wait(250);
  }
  { const k = a.steps[0], th = k[1]?.themeId && D.themes.find(x => x.i === k[1].themeId)?.t.fr; logDone(adv ? 'aventure' : k[0], Math.round(sumq / a.steps.length), k[0] === 'lesson' ? k[1].name : th); } go('bravo', { ...a, good, avg: sumq / a.steps.length });
};
let lastMove = Date.now(); // toutes les douze minutes, on se lève et on bouge
const PETS = ['chat', 'fleur', 'lapin', 'arbre', 'canard', 'papillon', 'vache', 'maison', 'poule', 'chien', 'tortue', 'arcenciel', 'mouton', 'grenouille', 'cheval', 'bateau', 'cochon', 'elephant', 'velo', 'singe', 'girafe', 'poisson', 'nounours', 'lion', 'tracteur', 'orangoutan', 'dauphin', 'tigre', 'ballon', 'volcan', 'train', 'fusee', 'etoile', 'gateau', 'cadeau', 'avion'];
routes.bravo = async (ctx, a) => {
  const p = P(), before = p.stars; p.stars += a.stars; save(); ctx.el.append(scene('prairie')); const box = h('div.party'), big = h('div.bigstar', null, ...Array.from({ length: a.stars }, () => em('⭐'))), crew = h('div.crew', null, ...[pal(), ...shuffle(Object.keys(PALS).filter(x => x !== pal())).slice(0, 4)].map(x => palPic(x))); box.append(big, crew); ctx.el.append(box);
  ctx.el.append(h('header.bar.top', null, h('span.sp'), starChip())); confetti(); snd.win(); $$('.spr', crew).forEach(x => x.pose('victoire')); const nw = Math.floor(p.stars / 2) > Math.floor(before / 2) && PETS.find(x => !p.pets.includes(x)); let given = !nw; ctx.clean.push(() => { if (!given) { p.pets.push(nw); save(); } }); // parti avant l'œuf : l'ami est quand même gagné
  const nxt = nextOf(a), home = () => a.back === 'carte' ? go('carte') : go(a.back, a.args), after = h('div.after', null, a.stars < 3 && a.steps ? btn('go.alt', em('🔄'), () => go('jeu', a), 'Rejouer') : null, btn('go.isle' + (nxt ? '' : '.beat'), em(nxt ? '⬅' : '▶'), home, nxt ? 'Retour' : 'Continuer'), nxt ? btn('go.beat.nxt', [em('▶'), h('span.nxi', null, (nxt[0].cloneNode ? nxt[0].cloneNode(true) : nxt[0]))], nxt[1], 'Jeu suivant') : btn('go.alt', em('🏡'), () => go('jardin'), 'Mon jardin')); if (a.plus) after.append(tap(h('button.lk1.plusf', { type: 'button', 'aria-label': a.plus.nom }, h('img', { src: a.plus.img, alt: '' }), h('b.sel', null, a.plus.nom)), () => go(...a.plus.to))); if (!timeUp()) box.append(after); // les boutons sont là tout de suite : on peut continuer sans attendre
  await ctx.wait(700); if (a.avg) big.after(starRow(Math.round(a.avg), '.big3')); await ctx.live(callName('b')); await ctx.live(tell(a.stars > 1 ? 'fini_aventure' : 'fini'));
  { if (nw) { // un œuf éclot
    const it = itemById[nw], egg = tap(h('button.egg', { type: 'button', 'aria-label': 'Ouvrir' }, em('🥚')), () => { }); let k = 0; box.replaceChildren(egg, after); ctx.wait(900).then(() => showHand(ctx, { a: egg })); await new Promise(r => { const crack = () => { if (k > 2) return; k++; snd.flip(); egg.classList.remove('crack'); void egg.offsetWidth; egg.classList.add('crack'); burstOn(egg, 5, 'dot'); if (k >= 3) r(); }; egg.addEventListener('pointerdown', crack); (async () => { await ctx.wait(6000); while (k < 3) { crack(); await ctx.wait(900); } })(); }); if (!ctx.alive) return; // l'œuf finit par éclore tout seul
   
    given = true; p.pets.push(nw); save(); snd.win(); burstOn(egg, 40); box.replaceChildren(h('div.present', null, picOf(it, 'huge'), h('span.lbl.sel', null, it[L()])), after); if (G.theme('animaux').items.includes(it) && D.cri[nw]) G.noise(nw); await ctx.live(tell('nouveau')); await ctx.live(say(L(), 'w_' + nw)); } }
  if (timeUp()) return go('dodo'); if (setg('pause') && setg('langs').includes('id') && Date.now() - lastMove > 12 * 6e4) { lastMove = Date.now(); return storyRoute('gerak'); }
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
Object.assign(SONGS, {
  vive: ['🎄', '2-2 2-2 2-4 2-2 2-2 2-4 2-2 4-2 0-3 1-1 2-8 3-2 3-2 3-3 3-1 3-2 2-2 2-2 2-1 2-1 2-2 1-2 1-2 2-2 1-4 4-4'], londres: ['🌉', '4-3 5-1 4-2 3-2 2-2 3-2 4-4 1-2 2-2 3-4 2-2 3-2 4-4 4-3 5-1 4-2 3-2 2-2 3-2 4-4 1-4 4-4 2-2 0-6'],
  ferme: ['🐄', '3-2 3-2 3-2 0-2 1-2 1-2 0-4 5-2 5-2 4-2 4-2 3-6 0-2 3-2 3-2 3-2 0-2 1-2 1-2 0-4 5-2 5-2 4-2 4-2 3-6'], barque: ['🛶', '0-3 0-3 0-2 1-1 2-3 2-2 1-1 2-2 3-1 4-6 7-1 7-1 7-1 4-1 4-1 4-1 2-1 2-1 2-1 0-1 0-1 0-1 4-2 3-1 2-2 1-1 0-6'], fete: ['🎺', '0-1 2-1 3-1 4-5 0-1 2-1 3-1 4-5 0-1 2-1 3-1 4-2 2-2 0-2 2-2 1-6 2-1 2-1 1-1 0-3 0-1 2-2 4-2 4-1 3-5 2-1 3-1 4-2 2-2 0-2 1-2 0-6'],
}); // Vive le vent, London Bridge, Old MacDonald, Row your boat, When the saints
const INST = [['n', '🪵'], ['piano', '🎹'], ['bambou', '🎋'], ['gong', '🔔'], ['boite', '🎁'], ['flute', '🪈'], ['acier', '🥁']];
const KEYC = ['#ef3e3e', '#ff8a1f', '#ffd21f', '#4fbf4a', '#1fa39a', '#5b6fe6', '#a052d9', '#ef3e3e'], SOLF = ['DO', 'RÉ', 'MI', 'FA', 'SOL', 'LA', 'SI', 'DO'];
routes.musique = ctx => {
  musicQuiet(true); ctx.el.append(scene('concert')); bar(ctx, { lang: false }); const b = buddy(ctx, L()); let song = null, cur = null, pos = 0, auto = 0, inst = 'n'; for (let i = 0; i < 8; i++) preload(`s/n${i}.mp3`);
  const keys = KEYC.map((c, i) => { const k = h('button.key', { type: 'button', style: `--c:${c};--i:${i}` }, h('i'), h('b.sel', null, SOLF[i]), h('i')); k.addEventListener('pointerdown', e => { e.preventDefault(); try { k.releasePointerCapture(e.pointerId); } catch { } auto++; hit(i, true); }); return k; });
  const xy = h('div.xylo', null, h('div.rail'), h('div.rail.r2'), ...keys), friends = h('div.band', null, ...['mathieu', 'shabila', 'fira', 'doudou', 'nena', 'coco'].map(x => palPic(x))), prog = h('div.sprog', null, h('i'));
  const hit = (i, user) => { fx(inst + i, 1, 1.5); const k = keys[i]; k.classList.remove('hit'); void k.offsetWidth; k.classList.add('hit'); const r = k.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height * .3, 5, 'star', { c: KEYC[i], v: 5 }); const f = friends.children[i % 6]; f.classList.remove('jump'); void f.offsetWidth; f.classList.add('jump'); f.pose?.(pick(['joie', 'victoire', 'coucou']), 500); if (user && song && +song[pos][0] === i) { pos++; mark(); if (pos >= song.length) done(); } };
  const mark = () => { keys.forEach((k, i) => k.classList.toggle('next', !!song && pos < song.length && +song[pos][0] === i)); $('i', prog).style.width = song ? pos / song.length * 100 + '%' : 0; };
  const done = async () => { song = null; mark(); confetti(); await ctx.wait(500); snd.win(); P().stars++; save(); praise(); const L2 = Object.keys(SONGS), n = L2[(L2.indexOf(cur) + 1) % L2.length], o = h('div.endb', null, em('🏆'), h('div.row', null, btn('go.alt', em('🔄'), () => { o.remove(); pickSong(cur, list.children[L2.indexOf(cur)]); }, 'Rejouer'), btn('go.isle.beat', [em('▶'), em(SONGS[n][0])], () => { o.remove(); pickSong(n, list.children[L2.indexOf(n)]); }, 'Chanson suivante'))); ctx.el.append(o); };
  const pickSong = (id, el) => { $$('.sg', list).forEach(x => x.classList.remove('cur')); el.classList.add('cur'); auto++; cur = id; song = id ? SONGS[id][1].split(' ').map(x => x.split('-').map(Number)) : null; pos = 0; mark(); b.say(id ? 'xylo' : 'libre'); };
  const listenBtn = btn('sg.ear2', em('👂'), async () => { const s = (song || SONGS.jacques[1].split(' ').map(x => x.split('-').map(Number))), me = ++auto; for (const [n, d] of s) { if (me !== auto || !ctx.alive) return; hit(n); await ctx.wait(d * 210); } }, 'Écouter la chanson');
  const list = h('div.songs', null, ...Object.entries(SONGS).map(([id, [e]]) => { const x = btn('sg', obj(e), () => pickSong(id, x), id); return x; }), (() => { const x = btn('sg.cur', em('🎹'), () => pickSong(null, x), 'Jouer librement'); return x; })(), listenBtn);
  const ins = h('div.songs.inst', null, ...INST.map(([n, e]) => { const x = btn('sg' + (n === 'n' ? '.cur' : ''), obj(e), () => { inst = n; $$('.sg', ins).forEach(y => y.classList.remove('cur')); x.classList.add('cur'); fx(n + '4', 1, 1.5); for (let i = 0; i < 8; i++) preload(`s/${n}${i}.mp3`); }, 'Instrument'); return x; }));
  ctx.el.append(h('div.concert', null, friends, h('div.shelves', null, list, ins), prog, xy), b.el); b.say('libre');
};

/* ---------- Démarrage ---------- */
import './horsligne.js'; // pour ne pas manquer la proposition d'installation
(async () => {
  await pull(); if (!isSecureContext && setg('lien')) try { const a = await (await fetch('api/access', { cache: 'no-store', signal: AbortSignal.timeout(4000) })).json(); if (a.tunnel) { location.replace(a.tunnel); return; } } catch { }
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); $('#boot')?.remove(); go('profils'); accueil();
  if ('serviceWorker' in navigator && isSecureContext) { navigator.serviceWorker.register('sw.js').catch(() => { }); setTimeout(() => import('./horsligne.js').then(m => m.veiller()).catch(() => { }), 20000); }
})();
