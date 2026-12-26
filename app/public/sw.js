// Cache : le jeu reste jouable sans réseau après une première visite
const V = 'copains-__VERSION__';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'style.css', 'js/main.js', 'js/core.js', 'js/data.js', 'js/net.js', 'js/games.js', 'js/trace.js', 'js/digits.js', 'js/scene.js', 'js/parents.js', 'js/story.js', 'js/puzzles.js', 'js/plus.js', 'js/code.js', 'js/voyage.js', 'js/fete.js', 'js/garden.js', 'js/studio.js', 'js/photo.js', 'js/famille.js', 'js/ensemble.js', 'js/savoir.js', 'js/jeux.js', 'js/regles.js', 'js/tete.js', 'js/icones.js', 'js/monde.js', 'js/jardin.js', 'js/admin.js', 'js/faire.js', 'js/gestes.js', 'js/metiers1.js', 'js/metiers2.js', 'js/corps.js', 'js/metiers3.js']).catch(() => { }))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/') || /^\/(lien|classe|ecole)$/.test(u.pathname) || e.request.headers.has('range')) return;
  const fixed = /\/(a|s|e|f|p|v|x|k|g|d|i)\//.test(u.pathname);
  const net = () => fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(u.pathname, c)); } return r; });
  e.respondWith(fixed ? caches.match(u.pathname).then(r => r || net()) : net().catch(() => caches.match(u.pathname).then(r => r || caches.match('./'))));
});
