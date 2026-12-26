// Micro, caméra et son : une seule demande, à l'arrivée sur le site
import { h, btn, ico, em, db, setg, unlock, app } from './core.js';
const K = 'copains-droits', lit = () => { try { return localStorage.getItem(K); } catch { return null; } }, garde = v => { try { v ? localStorage.setItem(K, v) : localStorage.removeItem(K); } catch { } };
export const possible = () => isSecureContext && !!navigator.mediaDevices?.getUserMedia;
/** ce qui est refusé n'est plus jamais redemandé pendant le jeu */
export const droits = { mic: lit() !== 'non' && lit() !== 'cam', cam: lit() !== 'non' && lit() !== 'mic' };
const note = (mic, cam) => { droits.mic = mic; droits.cam = cam; garde(mic && cam ? 'oui' : mic ? 'mic' : cam ? 'cam' : 'non'); };
const etat = async n => { try { return (await navigator.permissions.query({ name: n })).state; } catch { return '?'; } };
const essai = async c => { try { const s = await navigator.mediaDevices.getUserMedia(c); s.getTracks().forEach(t => t.stop()); return 'oui'; } catch (e) { return e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'non' : 'absent'; } };
export async function demander() { // une seule question du navigateur pour les deux
  unlock(); if (!possible()) return false; const cam = setg('camera'); let r = await essai({ audio: true, ...(cam ? { video: { facingMode: 'user' } } : {}) });
  if (r === 'oui') note(true, true); else if (r === 'non') note(false, false); else { const a = await essai({ audio: true }), v = a !== 'non' && cam ? await essai({ video: true }) : a; note(a === 'oui', v === 'oui'); }
  try { navigator.audioSession.type = 'playback'; } catch { } return droits.mic || droits.cam;
}
export const oublier = () => { garde(null); droits.mic = droits.cam = true; };
const W = { fr: ['Pour parler et faire des photos', 'Le navigateur va demander le micro et la caméra. Touchez « Autoriser », une seule fois.', 'Commencer', 'Jouer sans micro ni caméra'], en: ['To talk and take photos', 'The browser will ask for the microphone and camera. Tap “Allow”, just once.', 'Start', 'Play without microphone or camera'], id: ['Untuk berbicara dan berfoto', 'Browser akan meminta izin mikrofon dan kamera. Sentuh “Izinkan”, cukup sekali.', 'Mulai', 'Bermain tanpa mikrofon dan kamera'], es: ['Para hablar y hacer fotos', 'El navegador pedirá el micrófono y la cámara. Toca «Permitir», solo una vez.', 'Empezar', 'Jugar sin micrófono ni cámara'] };
export async function accueil() {
  if (!possible()) return; const [m, c] = await Promise.all([etat('microphone'), etat('camera')]), cam = setg('camera'), v = lit();
  if (m === 'granted' && (!cam || c === 'granted')) return note(true, true); if (m === 'denied' && c === 'denied') return note(false, false);
  if (v && v !== 'oui') return;
  if (v === 'oui') { // déjà accepté, mais ce navigateur oublie d'une visite à l'autre : tout de suite, pas au milieu d'un jeu
    addEventListener('click', () => demander(), { once: true, capture: true }); return; }
  const l = /^(id|ms|en|es)/.exec(navigator.language)?.[1]?.replace('ms', 'id') || 'fr', w = W[l], o = h('div.over.dr0', null, h('div.dr1', null, h('div.dr2', null, em('🎤'), em('📷'), em('🔊')), h('b', null, w[0]), h('p', null, w[1]), btn('go.beat', [ico('check-g'), h('span', null, w[2])], async () => { if (o.dataset.b) return; o.dataset.b = 1; await demander(); o.remove(); }, w[2]), btn('txt', w[3], () => { note(false, false); unlock(); o.remove(); }))); app.append(o);
}
void db;
