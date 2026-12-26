// Services de langue gratuits, sans clé, appelés par le serveur de la maison (jamais par la tablette).
// Seul le texte tapé ou dicté dans « Les langues » part ; ni voix, ni photo, ni prénom. Se coupe dans ⚙ → Réglages.
import fs from 'node:fs'; import fsp from 'node:fs/promises'; import path from 'node:path';
const UA = 'CopainsDuMonde/2.1 (https://github.com/matosman40/copains-du-monde)', I3 = { fr: 'fra', en: 'eng', id: 'ind', es: 'spa' }, I2 = { fra: 'fr', eng: 'en', ind: 'id', spa: 'es' }, LT = { fr: 'fr', en: 'en-GB', es: 'es' };
let C = {}, F = ''; let w = Promise.resolve(); const hits = [];
export function openCache(dir) { F = path.join(dir, 'langue.json'); try { C = JSON.parse(fs.readFileSync(F, 'utf8')); } catch { C = {}; } }
const keep = (k, v) => { C[k] = v; const ks = Object.keys(C); for (const x of ks.slice(0, Math.max(0, ks.length - 1500))) delete C[x]; w = w.then(() => fsp.writeFile(F, JSON.stringify(C))).catch(() => { }); return v; };
const get = async (u, o = {}) => { const r = await fetch(u, { ...o, headers: { 'user-agent': UA, accept: 'application/json', ...(o.headers || {}) }, signal: AbortSignal.timeout(12000) }); if (r.status === 429) throw Error('quota'); if (!r.ok) throw Error('http ' + r.status); return r.json(); };
const strip = s => String(s || '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export async function langue(b) {
  const op = b.op, q = String(b.q || '').normalize('NFC').trim().slice(0, op === 'fix' ? 2000 : op === 'tr' ? 450 : 60), l = b.l, to = b.to; if (!q || !I3[l] || (to && !I3[to])) return { error: 'demande' };
  const k = [op, l, to || '', q].join('|'); if (C[k]) return C[k]; const now = Date.now(); while (hits.length && now - hits[0] > 60000) hits.shift(); if (hits.length >= 18) return { error: 'quota' }; hits.push(now);
  try {
    if (op === 'tr') { const r = await get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${l}|${to}&mt=1`); if (+r.responseStatus !== 200) return { error: /limit|quota|429/i.test(r.responseDetails + r.responseStatus) ? 'quota' : 'service' }; const t = strip(r.responseData?.translatedText); if (/MYMEMORY WARNING/i.test(t)) return { error: 'quota' }; return t ? keep(k, { t }) : { error: 'vide' }; }
    if (op === 'ex') { const r = await get(`https://api.tatoeba.org/v1/sentences?lang=${I3[l]}&q=${encodeURIComponent(q.replace(/["()|\\^$=!~*@]/g, ' '))}&trans:lang=${I3[to]}&word_count=2-14&sort=relevance&limit=8`); return keep(k, { l: (r.data || []).map(s => ({ a: s.text, by: s.owner || '', i: s.id, b: (s.translations || []).flat().find(t => t.lang === I3[to])?.text || '' })).filter(s => s.b) }); }
    if (op === 'def') { const r = await get(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(q.toLowerCase().replace(/ /g, '_'))}`); return keep(k, { d: (r[l] || []).slice(0, 4).map(x => ({ p: x.partOfSpeech, l: (x.definitions || []).map(d => strip(d.definition)).filter(Boolean).slice(0, 4) })).filter(x => x.l.length) }); }
    if (op === 'fix') { if (!LT[l]) return { error: 'langue' }; const r = await get('https://api.languagetool.org/v2/check', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ text: q, language: LT[l] }) }); return keep(k, { m: (r.matches || []).slice(0, 30).map(m => ({ o: m.offset, n: m.length, m: m.message, r: (m.replacements || []).slice(0, 3).map(x => x.value) })) }); }
    return { error: 'demande' };
  } catch (e) { return { error: e.message === 'quota' ? 'quota' : e.message === 'http 404' ? 'vide' : 'service' }; }
}
