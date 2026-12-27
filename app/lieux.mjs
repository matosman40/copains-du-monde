// Photos des lieux du voyage : prises une fois sur Wikipédia, puis gardées sur le serveur de la maison
import fs from 'node:fs'; import fsp from 'node:fs/promises'; import path from 'node:path';
const UA = 'CopainsDuMonde/2.2 (https://github.com/matosman40/copains-du-monde)', enCours = new Map(), rate = new Map(); let DIR = '', LIEUX = {};
const J = async u => { const r = await fetch(u, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error('http ' + r.status); return r.json(); }, net = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 120);
export const fichier = k => path.join(DIR, k + '.img');
async function prendre(k) {
  const api = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=query&redirects=1', a = await J(`${api}&prop=pageimages&piprop=thumbnail|name&pithumbsize=1280&titles=${encodeURIComponent(LIEUX[k])}`), p = a.query?.pages?.[0]; if (!p?.thumbnail?.source || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(p.thumbnail.source)) throw Error('pas d’image');
  const r = await fetch(p.thumbnail.source, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(25000) }), t = (r.headers.get('content-type') || '').split(';')[0]; if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(t)) throw Error('image ' + r.status); const d = Buffer.from(await r.arrayBuffer()); if (d.length < 4000 || d.length > 6e6) throw Error('taille');
  let c = {}; try { const m = await J(`https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&action=query&prop=imageinfo&iiprop=extmetadata&titles=${encodeURIComponent('File:' + p.pageimage)}`), x = m.query?.pages?.[0]?.imageinfo?.[0]?.extmetadata || {}; c = { a: net(x.Artist?.value), l: net(x.LicenseShortName?.value) }; } catch { }
  await fsp.writeFile(fichier(k) + '.tmp', d); await fsp.rename(fichier(k) + '.tmp', fichier(k)); await fsp.writeFile(path.join(DIR, k + '.json'), JSON.stringify({ f: p.pageimage, t, ...c }));
}
export function ouvrir(data, lieux) {
  DIR = path.join(data, 'lieux'); LIEUX = lieux; fs.mkdirSync(DIR, { recursive: true }); if (process.env.LIEUX === 'off') return;
  // peu à peu, pour que tout soit prêt avant d'en avoir besoin
  let i = 0; const L = Object.keys(LIEUX), suite = async () => { while (i < L.length && fs.existsSync(fichier(L[i]))) i++; if (i >= L.length) return; const k = L[i++]; await avoir(k).catch(() => { }); setTimeout(suite, 2500).unref(); }; setTimeout(suite, 8000).unref();
}
/** la photo d'un lieu : du disque, sinon de Wikipédia (une seule demande à la fois par lieu) */
export async function avoir(k) {
  if (!Object.hasOwn(LIEUX, k)) return null; if (!fs.existsSync(fichier(k))) { if (process.env.LIEUX === 'off' || (rate.get(k) || 0) > Date.now()) return null; if (!enCours.has(k)) enCours.set(k, prendre(k).catch(e => { rate.set(k, Date.now() + 6e5); throw e; }).finally(() => enCours.delete(k))); try { await enCours.get(k); } catch (e) { return null; } }
  let t = 'image/jpeg'; try { t = JSON.parse(await fsp.readFile(path.join(DIR, k + '.json'), 'utf8')).t; } catch { } return { f: fichier(k), t };
}
export async function credits() { const o = {}; for (const k in LIEUX) try { const x = JSON.parse(await fsp.readFile(path.join(DIR, k + '.json'), 'utf8')); o[k] = { f: x.f, a: x.a, l: x.l || 'Wikimedia Commons' }; } catch { } return o; }
/** les photos déjà sur le disque : elles partent avec le jeu quand on le garde hors ligne */
export const liste = () => Object.keys(LIEUX).map(k => [k, fichier(k)]).filter(x => fs.existsSync(x[1]));
