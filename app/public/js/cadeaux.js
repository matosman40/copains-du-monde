// Ce que chaque examen réussi ajoute au jeu : des chapeaux, et des couleurs pour la carte
import { P } from './core.js';
export const CADEAUX = { lettres: [['hat', '🌈'], ['hat', '🦄'], ['hat', '🪄']], nombres: [['hat', '🍀'], ['hat', '🧁'], ['carte', 'neige']], mots: [['hat', '🍄'], ['hat', '🐙'], ['carte', 'corail']], pays: [['hat', '🌻'], ['hat', '✈'], ['carte', 'nuit']], histoire: [['hat', '🪶'], ['hat', '🦖'], ['hat', '🛡']], nature: [['hat', '🐣'], ['hat', '🌴'], ['hat', '🐬']], temps: [['hat', '⭐'], ['hat', '🌙'], ['carte', 'or']] };
export const E0 = () => P().exam ||= {};
export const etat = (m, n) => E0()[m + n] || null; // { d: jour de la première réussite, or: 1 }
export const cadeaux = t => Object.entries(CADEAUX).flatMap(([m, L]) => L.filter((x, i) => x[0] === t && etat(m, i + 1)).map(x => x[1]));
