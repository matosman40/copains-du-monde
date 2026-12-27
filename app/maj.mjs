// Une version plus récente existe-t-elle ? On compare la version installée à la dernière image construite avec succès sur GitHub. Rien n'est téléchargé ni installé.
const DEPOT = 'https://api.github.com/repos/matosman40/copains-du-monde', C = { t: 0, v: '', p: null };
const J = async u => { const r = await fetch(DEPOT + u, { headers: { 'user-agent': 'CopainsDuMonde', accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw Error('http ' + r.status); return r.json(); };
async function cherche(ici) {
  const [d] = (await J('/actions/workflows/image.yml/runs?branch=main&status=success&per_page=1')).workflow_runs || []; if (!d) throw Error('aucune image'); if (d.head_sha === ici) return { ok: true, neuf: false };
  const c = await J(`/compare/${ici}...${d.head_sha}`); if (c.status !== 'ahead') return { ok: true, neuf: false }; // jamais proposer de revenir en arrière
  return { ok: true, neuf: true, date: d.updated_at, l: (c.commits || []).map(x => String(x.commit?.message || '').split('\n')[0].trim()).filter(t => t && !/^(Photos? |Merge |Contrôle)/.test(t)).reverse().slice(0, 6).map(t => t.slice(0, 200)) };
}
/** réponse gardée six heures (dix minutes après un échec) ; « force » pour le bouton Vérifier, au plus une fois par minute */
export function maj(ici, force) {
  if (!/^[0-9a-f]{40}$/.test(ici || '')) return Promise.resolve({ ok: false });
  if (C.p && Date.now() < C.t - (force ? 6 * 36e5 - 6e4 : 0)) return C.p;
  C.t = Date.now() + 6 * 36e5; return C.p = cherche(ici).catch(() => { C.t = Date.now() + 6e5; return { ok: false }; });
}
