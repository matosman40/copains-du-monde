// Adresse fixe facultative. Le lien Cloudflare gratuit change ; une page GitHub Pages, elle, ne change pas.
// Le serveur dépose l'adresse du moment, signée, dans une boîte ntfy.sh au nom aléatoire ; la page la lit, vérifie la signature et y mène.
// Rien d'autre n'est déposé : ni clé d'accès, ni prénom.
import { createHash, generateKeyPairSync, createPrivateKey, createPublicKey, sign } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
const PAGE = process.env.PAGE_FIXE || 'https://matosman40.github.io/copains-du-monde/'; let o = null, key, pub = '', topic = '', last = '', at = 0;
export const stable = () => topic ? `${PAGE}#t=${topic}` : '';
export async function fixe(now) {
  if (!o?.on() || !o.host()) return false; const h = o.host(); if (!now && h === last && Date.now() - at < 3 * 36e5) return true;
  const u = `https://${h}`, t = Date.now(), s = sign('sha256', Buffer.from(u + '|' + t), { key, dsaEncoding: 'ieee-p1363' }).toString('base64');
  try { const r = await fetch('https://ntfy.sh/' + topic, { method: 'POST', body: JSON.stringify({ u, t, p: pub, s }), signal: AbortSignal.timeout(12000) }); if (r.ok) { last = h; at = Date.now(); } return r.ok; } catch { return false; }
}
export function startFixe(x) {
  o = x; const f = path.join(x.data, 'adresse.pem'); if (!fs.existsSync(f)) fs.writeFileSync(f, generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  key = createPrivateKey(fs.readFileSync(f)); pub = createPublicKey(key).export({ type: 'spki', format: 'der' }).toString('base64'); topic = 'cdm' + createHash('sha256').update(pub).digest('hex').slice(0, 40); setInterval(() => fixe(), 30000).unref();
}
