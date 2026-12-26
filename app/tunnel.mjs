// Tunnel Cloudflare gratuit, lancé par le jeu lui-même : il est surveillé et relancé s'il tombe.
import { spawn } from 'node:child_process';
export const T = { host: '', error: '', since: 0, restarts: 0 };
const BIN = process.env.CLOUDFLARED || 'cloudflared', EVERY = +(process.env.TUNNEL_CHECK || 60000);
let child = null, back = 5000, stop = false, bad = 0;
const ok = async (u, ms = 12000) => { try { return (await fetch(u, { signal: AbortSignal.timeout(ms), cache: 'no-store' })).ok; } catch { return false; } };
function run(port) {
  if (stop) return; T.host = ''; bad = 0; let t = Date.now(), buf = '', found = '';
  // avec un nom de domaine à soi : TUNNEL_TOKEN et PUBLIC_HOST, l'adresse ne change alors plus jamais
  const own = process.env.TUNNEL_TOKEN && process.env.PUBLIC_HOST; found = own || '';
  child = spawn(BIN, own ? ['tunnel', '--no-autoupdate', 'run'] : ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${port}`], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TUNNEL_URL: undefined, TUNNEL_METRICS: '127.0.0.1:0', LD_LIBRARY_PATH: '' } });
  const read = d => { buf = (buf + d).slice(-6000); const m = /https:\/\/([a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com)/.exec(buf); if (m) found = m[1]; // le lien ne sert qu'une fois la liaison établie
    if (found && !T.host && /Registered tunnel connection/i.test(buf)) { T.host = found; T.error = ''; T.since = Date.now(); console.log('Lien sécurisé prêt : https://' + found + ' (le lien complet, avec sa clé, est dans ⚙ → Tablette et micro)'); } if (/429|Too Many Requests/i.test(String(d))) T.error = 'Cloudflare limite les nouveaux liens pour le moment. Le jeu réessaie tout seul.'; };
  child.stdout.on('data', read); child.stderr.on('data', read);
  let done = false; const again = why => { if (done) return; done = true; child = null; T.host = ''; if (stop) return; T.error ||= why; back = Date.now() - t > 6e5 ? 5000 : Math.min(back * 2, 3e5); T.restarts++; console.error('Tunnel arrêté, nouvel essai dans', back / 1000, 's'); setTimeout(() => run(port), back); };
  child.on('error', e => again(e.code === 'ENOENT' ? 'Le programme cloudflared manque dans cette image.' : 'Le tunnel ne démarre pas.')); child.on('exit', () => again('Le lien sécurisé redémarre : réessaie dans une minute.'));
}
/** ouvre le tunnel et vérifie qu'on le joint vraiment depuis Internet */
export function openTunnel(port) {
  if (process.env.TUNNEL === 'off') { T.error = 'Le lien sécurisé est coupé (TUNNEL=off).'; return; }
  T.error = ''; run(port);
  setInterval(async () => { if (!T.host || Date.now() - T.since < 90000) return; if (await ok(`https://${T.host}/api/health`)) { bad = 0; return; } if (!await ok('https://www.cloudflare.com/cdn-cgi/trace')) return; if (++bad >= 4) { console.error('Le lien ne répond plus, on en ouvre un autre.'); child?.kill(); } }, EVERY).unref();
}
export function closeTunnel() { stop = true; child?.kill(); }
