// Cache : le jeu s'ouvre tout de suite, même avec un réseau lent, et reste jouable sans réseau
const V = 'copains-__VERSION__', MEDIA = 'copains-media';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'style.css', 'js/main.js', 'js/core.js', 'js/data.js', 'js/net.js', 'js/games.js', 'js/trace.js', 'js/digits.js', 'js/scene.js', 'js/parents.js', 'js/story.js', 'js/puzzles.js', 'js/plus.js', 'js/code.js', 'js/voyage.js', 'js/fete.js', 'js/garden.js', 'js/studio.js', 'js/photo.js', 'js/famille.js', 'js/ensemble.js', 'js/savoir.js', 'js/jeux.js', 'js/regles.js', 'js/tete.js', 'js/icones.js', 'js/monde.js', 'js/jardin.js', 'js/admin.js', 'js/faire.js', 'js/gestes.js', 'js/metiers1.js', 'js/metiers2.js', 'js/corps.js', 'js/metiers3.js', 'js/maison.js', 'js/dessiner.js', 'js/temps.js', 'js/codes.js', 'js/ciel.js', 'js/zen.js', 'js/pense.js', 'js/beau.js', 'js/sciences.js', 'js/perso.js', 'js/malin.js', 'js/foret.js', 'js/fabrique.js', 'js/decor.js', 'js/lire.js', 'js/droits.js']).catch(() => { }))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== MEDIA && x !== 'copains-vus-__VERSION__').map(x => caches.delete(x)))).then(() => self.clients.claim()).then(() => caches.open(MEDIA)).then(async c => { for (const r of await c.keys()) if (/\/a\/.*\.mp3$/.test(r.url)) await c.delete(r); }) /* les anciennes voix, deux fois plus lourdes */));
const vus = new Set(), VUS = 'copains-vus-__VERSION__'; // une image ou une voix n'est revérifiée qu'une fois par version du jeu
const dejaVu = p => caches.open(VUS).then(c => c.match(p)).then(r => !!r), noter = p => caches.open(VUS).then(c => c.put(p, new Response(''))).catch(() => { });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), p = u.pathname; if (e.request.method !== 'GET' || u.origin !== location.origin || p.includes('/api/') || /^\/(lien|classe|ecole)$/.test(p) || e.request.headers.has('range')) return;
  const media = /\/(a|s|e|f|p|v|x|k|g|d|i)\//.test(p), code = /\.(js|css)$/.test(p) && p !== '/sw.js', nom = media ? MEDIA : V;
  const net = o => fetch(e.request, o).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(nom).then(x => x.put(p, c)); } return r; }), garde = () => caches.open(nom).then(c => c.match(p));
  // images et voix : la copie tout de suite, puis une vérification discrète, une fois par visite
  if (media) return e.respondWith(garde().then(r => { if (!r) { vus.add(p); return net().then(x => { if (x.ok) noter(p); return x; }); } if (!vus.has(p)) { vus.add(p); if (vus.size > 4000) vus.clear(); e.waitUntil(new Promise(ok => setTimeout(ok, 2500)).then(() => dejaVu(p)).then(d => d ? 0 : net({ cache: 'no-cache' }).then(x => x.ok && noter(p))).catch(() => { })); } return r; }));
  // le programme : rangé par version, une mise à jour le remplace en entier
  if (code) return e.respondWith(garde().then(r => r || net()));
  const lent = garde().then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  e.respondWith(Promise.race([net().catch(() => null), new Promise(ok => setTimeout(ok, 2500))]).then(r => r || lent).then(r => r || net()));
});
