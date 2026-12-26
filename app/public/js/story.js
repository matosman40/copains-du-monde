// Le village : quatre personnages, leurs histoires pour apprendre des mots, et les missions du jour
import { logDone } from './admin.js';
import { ico, BUDDY, target, h, $, $$, D, PALS, CREW, itemById, em, picOf, palPic, sprite, tap, btn, buddy, pick, shuffle, rnd, clamp, routes, go, P, save, today, setg, voice, sayAs, say, tell, txt, snd, fx, burst, burstOn, confetti, setSetting, music, musicQuiet, markWord, pal, setPal, track, preload, unlock, au, current } from './core.js';
import { scene } from './scene.js';
import { micOK } from './games.js';
// Mathieu enseigne toujours le français ; les autres, la langue que l'enfant découvre
// ou bien la langue choisie au village : les cinq copains parlent alors tous la même
const IX = { id: 0, fr: 1, en: 2, es: 3 }, choisie = () => { const l = P()?.stl; return IX[l] === undefined ? null : l; };
const tgOf = w => choisie() || (w === 'mathieu' ? 'fr' : target()), hpOf = w => tgOf(w) === setg('ui') ? null : setg('ui');
const line = (w, key, l = tgOf(w)) => `a/${w}-${l}/${key}.mp3`;
const C2 = (w, a) => [a[IX[tgOf(w)]], hpOf(w) ? a[IX[hpOf(w)]] : ''], W2 = { en: ['With you', 'Come with me!'], es: ['Contigo', '¡Ven conmigo!'], id: ['Bersamamu', 'Ikut aku!'], fr: ['Avec toi', 'Viens avec moi !'] };
const title = s => ({ id: s.ti, en: s.te, es: s.ts })[setg('ui')] || s.t;
export const storyRoute = id => go('histoire', { id });

/* ---------- Missions du jour ---------- */
const QK = { mots: ['👂', 'mots'], lettres: ['✏', 'ecriture'], nombres: ['🔢', 'nombres'], histoire: ['💬', 'village'], art: ['🎨', 'dessin'] };
const KIND = { listen: 'mots', memory: 'mots', animalNoise: 'mots', speak: 'mots', scratch: 'mots', shadows: 'mots', lesson: 'lettres', bubbles: 'lettres', firstLetter: 'lettres', matchCase: 'lettres', writeWord: 'lettres', spell: 'lettres', count: 'nombres', add: 'nombres', sub: 'nombres', compare: 'nombres', hearNumber: 'nombres', dots: 'nombres', pattern: 'nombres', histoire: 'histoire', jigsaw: 'art', maze: 'art', art: 'art' };
const quest = () => { const p = P(); if (p.quest?.d !== today()) p.quest = { d: today(), k: {} }; return p.quest; };
export function giveQuest(f) { const k = KIND[f]; if (k && !quest().k[k]) { quest().k[k] = 1; save(); } }
export function quests(ctx) {
  const q = quest(), ks = Object.keys(QK), all = ks.every(k => q.k[k]);
  const box = tap(h('button.chest' + (all && !q.done ? '.open' : '') + (q.done ? '.gone' : ''), { type: 'button', 'aria-label': 'Coffre du jour' }, em('🎁')), () => { if (!all || q.done) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); snd.no(); return; } q.done = 1; save(); go('bravo', { stars: 2, back: 'carte', args: {} }); });
  return h('div.quests', null, ...ks.map(k => tap(h('button.q' + (q.k[k] ? '.on' : ''), { type: 'button', 'aria-label': k }, em(QK[k][0])), () => go(QK[k][1]))), box);
}

/* ---------- Le village ---------- */
const HOME = { mathieu: ['ecole', 'petitdej', 'polis', 'peintre'], shabila: ['pasar', 'baju', 'umpet', 'ultah'], fira: ['pantai', 'gong', 'gerak'], nena: ['nasgor', 'kebun'], doudou: ['rasa', 'tidur'] };
const ST = Object.fromEntries(D.stories.map(s => [s.i, s]));
const head = (ctx, back, args) => h('header.bar', null, btn('round.home', em(back === 'carte' ? '🏝' : '⬅'), () => go(back, args || {}), 'Retour'), h('span.sp'));
routes.village = ctx => {
  ctx.el.append(scene('village'), head(ctx, 'carte')); const row = h('div.folks', null, ...CREW.map((w, i) => { const s = sprite(w), n = Object.keys(P().st || {}).filter(k => HOME[w].includes(k)).length; s.style.animationDelay = i * -.5 + 's'; const b = tap(h('button.folkb', { type: 'button', style: `--c:${PALS[w].c}` }, s, h('b.sign', null, PALS[w].n), h('span.dots', null, ...HOME[w].map((_, k) => h('i' + (k < n ? '.on' : ''))))), async () => { s.pose('joie'); snd.whoosh(); await ctx.wait(260); go('copain', { w }); }); setTimeout(() => ctx.alive && s.pose('coucou', 1400), 700 + i * 420); return b; }));
  const b = buddy(ctx, 'fr'); ctx.el.append(row); if (!PALS[pal()].s) ctx.el.append(b.el); b.say('village');
  // en quelle langue raconte-t-on ? par défaut, Mathieu parle français et ses amis indonésien
  const ch = h('div.vlg', null, ...['id', 'fr', 'en', 'es'].map(l => { const x = tap(h('button.vl' + (choisie() === l ? '.on' : ''), { type: 'button', 'aria-label': BUDDY[l].l }, h('b.sel', null, l.toUpperCase())), () => { P().stl = choisie() === l ? null : l; save(); $$('.vl', ch).forEach(y => y.classList.toggle('on', y === x && !!P().stl)); voice(line('shabila', 'h_moi')); }); return x; })); $('.bar', ctx.el).append(h('span.vlgt', null, ico('chats-circle-b')), ch);
};
const TICKLE = ['joie', 'victoire', 'fachee', 'coucou', 'joie'];
routes.copain = async (ctx, { w }) => {
  music(PALS[w].m); ctx.clean.push(() => music(track())); ctx.el.append(scene({ mathieu: 'ecole', nena: 'cuisine', doudou: 'atelier', shabila: 'marche', fira: 'village' }[w]), head(ctx, 'village')); const s = sprite(w, 'big'), bub = h('p.bubble.on.st'), hero = h('button.heroc', { type: 'button', 'aria-label': PALS[w].n }, s); let n = 0;
  const lab = W2[setg('ui')] || W2.fr, talk = async (key, ...x) => { const [a, b] = C2(w, x); bub.replaceChildren(h('b', null, a), h('small', null, b)); s.pose('coucou', 2200); await ctx.live(voice(line(w, 'h_' + key))); }, C = D.chars[w];
  tap(hero, () => { n++; s.pose(TICKLE[n % 5], 1300); hero.classList.remove('jump'); void hero.offsetWidth; hero.classList.add('jump'); burstOn(hero, 10, 'dot', { c: PALS[w].c }); const k = 'b' + (n % 3 + 1); talk(k, ...C[k]); });
  const list = h('div.tales', null, ...HOME[w].map((id, i) => tap(h('button.mt', { type: 'button', style: `--c:${PALS[w].c};animation-delay:${i * 70}ms` }, h('span.ic', null, em(ST[id].e)), h('b', null, title(ST[id])), (P().st?.[id] ? h('i.done', null, em('⭐')) : null)), () => storyRoute(id))));
  const love = btn('go.love' + (pal() === w ? '.cur' : ''), [em('❤'), h('span', null, lab[pal() === w ? 0 : 1])], () => { if (!setg('langs').includes(PALS[w].l)) setSetting('langs', [...setg('langs'), PALS[w].l]); setPal(w); snd.win(); confetti(); s.pose('victoire', 2000); love.classList.add('cur'); $('span', love).textContent = lab[0]; talk('b1', ...C.b1); }, 'Choisir ce copain');
  ctx.el.append(h('div.visit', null, h('div.vleft', null, bub, hero, love), list)); await ctx.wait(250); await talk('moi', ...C.moi); await ctx.wait(200); if (!P().st || Object.keys(P().st).length < 3) await ctx.live(Promise.resolve(hpOf(w) ? voice(line(w, 'h_moi', hpOf(w))) : 0).then(() => tell('histoire')));
};

/* ---------- Histoires ---------- */
const GONG = [[0, '#ef3e3e'], [1, '#ffb52e'], [2, '#4fbf4a'], [4, '#3f8cff'], [5, '#a052d9']];
routes.histoire = async (ctx, { id }) => {
  const st = ST[id], P0 = P(), tg = tgOf(st.w), hp = hpOf(st.w); P0.st ||= {}; const seen = P0.st[id + (choisie() ? ':' + tg : '')] || 0, trad = hpOf(st.w) && setg('trad') && seen < 2, learned = new Map(); music({ umpet: 'cachette', ultah: 'parade' }[id] || PALS[st.w].m); ctx.clean.push(() => music(track()));
  let bg = scene(st.bg); ctx.el.append(bg, head(ctx, 'copain', { w: st.w })); const cast = {}, team = h('div.team'), bub = h('div.speech'), stage = h('div.sstage'), prog = h('div.prog.sp2', null, ...st.steps.map(() => h('i'))); $('.bar', ctx.el).append(prog); $('.bar .sp', ctx.el).remove();
  const bag = st.bag ? h('div.bag', null, h('div.inbag'), em(st.bag)) : null; ctx.el.append(team, bub, stage, bag || ''); let now = null;
  const enter = async w => { if (cast[w]) return cast[w]; const s = sprite(w); cast[w] = s; const box = h('div.actor', null, s); team.append(box); s.walk(true); box.classList.add('walkin'); await ctx.wait(1150); s.pose('repos'); tap(box, () => { box.classList.remove('jump'); void box.offsetWidth; box.classList.add('jump'); s.pose('joie', 900); snd.up(); }); return s; };
  const speak = async (e, i, pose) => { // indonésien, puis français tant que l'histoire est nouvelle
    const w = e.w, s = await enter(w), key = `z_${id}_${i}`; Object.entries(cast).forEach(([k, x]) => x.parentNode.classList.toggle('on', k === w)); now = () => ctx.live(voice(line(w, key)));
    const fr = hp && btn('frb', em(BUDDY[hp].e), () => voice(line(w, key, hp)), 'Traduire'); bub.replaceChildren(h('b', null, e[tg]), hp ? h('small', null, e[hp]) : '', fr || ''); bub.classList.remove('on'); void bub.offsetWidth; bub.classList.add('on'); bub.style.setProperty('--c', PALS[w].c);
    s.pose(pose || 'coucou'); s.classList.add('chat'); await now(); if (trad) { await ctx.wait(200); await ctx.live(voice(line(w, key, hp))); } s.classList.remove('chat'); if (!pose || pose === 'coucou') s.pose('repos'); return s;
  };
  tap(bub, () => now?.());
  const cheer = async w => { const s = cast[w]; s.pose(pick(['joie', 'victoire']), 1500); s.parentNode.classList.remove('jump'); void s.offsetWidth; s.parentNode.classList.add('jump'); await ctx.live(voice(line(w, 'h_b' + (1 + rnd(3))))); };
  const oops = w => { cast[w].pose('fachee', 900); return ctx.live(voice(line(w, 'h_e' + (1 + rnd(2))))).then(() => now?.()); };
  const drop = async (el, it) => { // l'objet vole jusqu'au panier
    if (!bag) return; const a = el.getBoundingClientRect(), b = bag.getBoundingClientRect(), c = picOf(it, 'flying'); c.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.width}px;height:${a.height}px`; ctx.el.append(c); void c.offsetWidth; c.style.transform = `translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y + b.height * .3 - a.y - a.height / 2}px) scale(.35) rotate(200deg)`; await ctx.wait(560); c.remove(); $('.inbag', bag).append(picOf(it)); bag.classList.remove('jump'); void bag.offsetWidth; bag.classList.add('jump'); snd.pop();
  };
  const learn = (it, w) => { learned.set(it.i, w); markWord(tg, it.i, true); };
  const cards = (els, cls = '') => { stage.replaceChildren(h('div.opts' + cls, null, ...els)); els.forEach((e, i) => { e.style.animationDelay = i * 80 + 'ms'; e.classList.add('appear'); }); };
  const T = {
    async say(e, i) { stage.replaceChildren(); await speak(e, i, e.p); await ctx.wait(250); cast[e.w].pose('repos'); },
    async bg(e) { const n = scene(e.b); bg.after(n); n.classList.add('fadein'); const o = bg; bg = n; setTimeout(() => o.remove(), 700); snd.whoosh(); await ctx.wait(700); },
    async pick(e, i) {
      const it = itemById[e.k], os = shuffle(e.o).map(k => itemById[k]), els = os.map(o => h('button.card', { type: 'button' }, picOf(o))); let miss = 0, end = false; cards(els);
      const done = new Promise(r => els.forEach((c, k) => tap(c, async () => { if (end || c.classList.contains('off')) return; if (os[k] === it) { end = true; snd.good(); burstOn(c, 18); els.forEach(x => x !== c && x.classList.add('fade')); c.classList.add('yes'); c.append(h('span.lbl.sel', null, it[tg])); await ctx.live(sayAs(e.w, tg, 'w_' + it.i)); await drop(c, it); learn(it, e.w); await cheer(e.w); r(); } else { miss++; c.classList.add('off'); snd.no(); if (miss > 1) els[os.indexOf(it)].classList.add('hint'); await ctx.live(sayAs(e.w, tg, 'w_' + os[k].i)); if (!end) oops(e.w); } })));
      speak(e, i); await done;
    },
    async count(e, i) {
      const it = itemById[e.k], els = Array.from({ length: e.n + 2 + rnd(2) }, () => h('button.card.xs2', { type: 'button' }, picOf(it))); let k = 0; cards(els, '.many'); const talk = speak(e, i);
      await new Promise(r => els.forEach(c => c.addEventListener('pointerdown', async () => { if (c.dataset.k || k >= e.n) return; c.dataset.k = 1; k++; const me = k; c.append(h('i.cnt.sel', null, me)); c.classList.add('yes'); snd.good(); const v = sayAs(e.w, tg, 'n_' + me); drop(c, it).then(() => c.classList.add('fade')); if (me === e.n) { await ctx.live(v); await ctx.wait(300); r(); } }))); learn(it, e.w); await cheer(e.w);
    },
    async rub(e, i) { // frotter : câlin ou cuillère qui tourne
      const hug = e.k === 'doudou', o = hug ? sprite('doudou', 'big') : h('span.wok', null, em(e.k), h('span.stir', null, ...['🍚', '🥚', '🥕', '🍅'].map(x => em(x)))), ring = h('i.ringp'), box = h('div.rubber', null, o, ring); stage.replaceChildren(box); if (hug) { o.pose('triste'); if (cast.doudou) cast.doudou.parentNode.style.visibility = 'hidden'; } speak(e, i, hug ? 'triste' : 'coucou'); let q = 0, last = null, t0 = 0;
      await new Promise(r => { const mv = x => { if (!last) { last = [x.clientX, x.clientY]; return; } const d = Math.hypot(x.clientX - last[0], x.clientY - last[1]); last = [x.clientX, x.clientY]; q += d; box.style.setProperty('--q', Math.min(1, q / 3200)); if (hug) { if (q > 900) o.pose('repos'); if (q > 1900) o.pose('joie'); } else $('.stir', o).style.transform = `rotate(${q / 3}deg)`; if (performance.now() - t0 > 170) { t0 = performance.now(); burst(x.clientX, x.clientY, 2, hug ? 'dot' : 'star', { c: hug ? '#ff7ab8' : '#ffc83d', v: 4 }); snd.tick(rnd(20)); } if (q > 3200) r(); }; box.addEventListener('pointerdown', x => { last = [x.clientX, x.clientY]; try { box.setPointerCapture(x.pointerId); } catch { } }); box.addEventListener('pointermove', x => (x.buttons || x.pointerType === 'touch') && mv(x)); box.addEventListener('pointerup', () => last = null); box.addEventListener('touchstart', x => x.preventDefault(), { passive: false }); });
      snd.win(); burstOn(box, 30, 'dot', { c: '#ff7ab8' }); if (cast.doudou) cast.doudou.parentNode.style.visibility = ''; await cheer(e.w);
    },
    async pos(e, i) {
      const it = itemById[e.o], comp = p => h('span.posb.' + p, null, p === 'belakang' || p === 'dalam' ? sprite('doudou') : null, picOf(it), p === 'belakang' || p === 'dalam' ? null : sprite('doudou')); await enter('shabila'); if (cast.doudou) { cast.doudou.parentNode.remove(); delete cast.doudou; }
      const os = shuffle(e.c), els = os.map(p => h('button.card.posc', { type: 'button' }, comp(p))); let end = false; cards(els); speak(e, i);
      await new Promise(r => els.forEach((c, k) => tap(c, async () => { if (end || c.classList.contains('off')) return; if (os[k] === e.p) { end = true; snd.good(); c.classList.add('yes'); burstOn(c, 20); els.forEach(x => x !== c && x.classList.add('fade')); $('.spr', c).pose('victoire'); await now(); await cheer('shabila'); r(); } else { c.classList.add('off'); oops('shabila'); } })));
    },
    async face(e, i) {
      const F = { senang: 'tres_joyeuse', sedih: 'triste', marah: 'colere', kaget: 'surprise' }, ms = shuffle([e.m, ...shuffle(Object.keys(F).filter(k => k !== e.m)).slice(0, 2)]), who = shuffle(e.m === 'kaget' || ms.includes('kaget') ? ['doudou', 'shabila', 'fira'] : CREW), els = ms.map((m, k) => { const s = sprite(who[k], 'facec'); s.face(F[m]); return h('button.card', { type: 'button' }, s); }); let end = false; cards(els); speak(e, i, { senang: 'joie', sedih: 'triste', marah: 'colere', kaget: 'coucou' }[e.m]);
      await new Promise(r => els.forEach((c, k) => tap(c, async () => { if (end || c.classList.contains('off')) return; if (ms[k] === e.m) { end = true; snd.good(); c.classList.add('yes'); burstOn(c); c.append(h('span.lbl.sel', null, { fr: { senang: 'content', sedih: 'triste', marah: 'en colère', kaget: 'surpris' }, en: { senang: 'happy', sedih: 'sad', marah: 'angry', kaget: 'surprised' }, es: { senang: 'contento', sedih: 'triste', marah: 'enfadado', kaget: 'sorprendido' } }[tg]?.[ms[k]] || ms[k])); els.forEach(x => x !== c && x.classList.add('fade')); await ctx.wait(300); await cheer('doudou'); r(); } else { c.classList.add('off'); oops('doudou'); } })));
    },
    async breathe(e, i) { const o = h('div.breath', null, em('🎈')); stage.replaceChildren(o); await speak(e, i); for (let k = 0; k < 3; k++) { o.classList.add('in'); snd.up(); await ctx.wait(2600); o.classList.remove('in'); snd.whoosh(); await ctx.wait(2600); } await cheer(e.w); },
    async simon(e, i) {
      await enter('fira'); musicQuiet(true); if (e.id) await speak(e, i); const ks = GONG.map(([n, c]) => h('button.gong', { type: 'button', style: `--c:${c}` })), hit = k => { fx('gong' + GONG[k][0], 1, 1.6); const g = ks[k]; g.classList.remove('hit'); void g.offsetWidth; g.classList.add('hit'); burstOn(g, 5, 'star', { c: GONG[k][1] }); }; stage.replaceChildren(h('div.gongs', null, ...ks)); let seq; do seq = Array.from({ length: e.n }, () => rnd(5)); while (seq.every(x => x === seq[0]) || seq.some((x, k) => k && x === seq[k - 1])); stage.firstChild._seq = seq;
      let pos = 0, lock = true, fin; const over = new Promise(r => fin = r), show = async () => { lock = true; pos = 0; await ctx.wait(500); for (const k of seq) { cast.fira.pose(pick(['joie', 'victoire']), 450); hit(k); await ctx.wait(620); } lock = false; ks.forEach(g => g.classList.add('go')); };
      ks.forEach((g, k) => g.addEventListener('pointerdown', async () => { if (lock) return; hit(k); if (seq[pos] === k) { pos++; if (pos === seq.length) { lock = true; await ctx.wait(500); fin(); } } else { lock = true; ks.forEach(x => x.classList.remove('go')); await ctx.wait(350); await ctx.live(voice(line('fira', 'h_e1'))); show(); } })); show(); await over; await cheer('fira'); musicQuiet(false);
    },
    async move(e, i) { const s = sprite('fira', 'big dance'), ring = h('div.timer', { style: `--t:${e.n}s` }, h('b.sel', null, '')); stage.replaceChildren(h('div.rubber', null, s), ring); s.pose(e.p); await speak(e, i, e.p); ring.classList.add('tic'); for (let k = e.n; k > 0; k--) { $('b', ring).textContent = k; s.pose(k % 2 ? e.p : e.p === 'fachee' ? 'fachee' : 'repos'); if (e.p !== 'fachee') { fx('n' + [0, 4, 2, 5, 7][k % 5], 1, .9); s.parentNode.classList.toggle('hop'); } await ctx.wait(1000); } $('b', ring).textContent = '★'; await cheer('fira'); },
    async blow(e, i) {
      const els = Array.from({ length: 4 }, () => h('button.candle', { type: 'button' }, em('🕯'), h('i.flame'))); stage.replaceChildren(h('div.cake', null, h('div.cds', null, ...els), em('🎂'))); let left = 4, fin; const over = new Promise(r => fin = r), out = c => { if (c.dataset.k) return; c.dataset.k = 1; c.classList.add('out'); snd.whoosh(); burstOn(c, 6, 'dot', { c: '#cfd8e3', g: -.05 }); if (!--left) fin(); }; els.forEach(c => c.addEventListener('pointerdown', () => out(c)));
      await speak(e, i); tell('souffle'); if (micOK()) (async () => { try { const s = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, echoCancellation: false, autoGainControl: false } }), stop = () => { s.getTracks().forEach(t => t.stop()); try { navigator.audioSession.type = 'playback'; } catch { } }; ctx.clean.push(stop); const a = au.ctx.createAnalyser(), b = new Float32Array(1024); a.fftSize = 1024; au.ctx.createMediaStreamSource(s).connect(a); await ctx.wait(1500); let n = 0; while (left && ctx.alive) { a.getFloatTimeDomainData(b); let q = 0; for (const v of b) q += v * v; if (Math.sqrt(q / 1024) > .12) { if (++n > 3) { n = 0; out(els.find(c => !c.dataset.k)); } } await new Promise(r => setTimeout(r, 60)); } stop(); } catch { } })(); await over; confetti(); snd.win(); await cheer(e.w);
    },
  };
  await ctx.wait(400); for (let i = 0; i < st.steps.length; i++) { [...prog.children].forEach((x, j) => { x.classList.toggle('on', j < i); x.classList.toggle('cur', j === i); }); await T[st.steps[i].t](st.steps[i], i); }
  P0.st[id] = (P0.st[id] || 0) + 1; if (choisie()) P0.st[id + ':' + tg] = seen + 1; giveQuest('histoire'); save(); bag?.remove(); bub.classList.remove('on');
  if (learned.size > 1) { // on revoit les mots appris
    team.classList.add('side'); const ws = [...learned].slice(0, 6).map(([k, w]) => { const it = itemById[k], c = tap(h('button.card.sm', { type: 'button' }, picOf(it), h('span.lbl.sel', null, it[tg])), async () => { c.classList.add('yes'); burstOn(c, 10); cast[w]?.pose('coucou', 900); await sayAs(w, tg, 'w_' + k); if (!c.dataset.k) { c.dataset.k = 1; left--; } if (left <= 0) next.classList.add('beat'); }); return c; }); let left = ws.length; const next = btn('go', em('▶'), () => fin(), 'Continuer'); let fin; const over = new Promise(r => fin = r); stage.replaceChildren(h('div.opts.recap', null, ...ws), next); await ctx.live(tell('mots_appris')); await over;
  }
  { logDone('histoire', 3, title(st)); const H = HOME[st.w]; go('bravo', { stars: 2, back: 'copain', args: { w: st.w }, story: H[(H.indexOf(id) + 1) % H.length] }); }
};
