// Révision espacée (type Anki) : une notion = plusieurs questions de
// difficulté croissante (★ à ★★★), mélangées avec celles des autres notions.
// À la fin de la séance, chaque notion reçoit une note et sa prochaine date.
import {shuf} from './aleatoire';
import {Notion, Question, Specification} from './moteur';

export const JOUR = 864e5;
/** Intervalle maximal par défaut entre deux révisions, en jours (réglable). */
export const IV_MAX = 60;

/** Intervalle maximal valide (entier ≥ 1) à partir d'un réglage éventuellement absent. */
export const ivMax = (ix?: number) => (ix && ix >= 1 ? Math.round(ix) : IV_MAX);

export interface Carte {
    e: number;      // facilité (≥ 1,3)
    iv: number;     // intervalle en jours
    due: number;    // prochaine révision (ms)
    reps: number;   // réussites d'affilée
    lap: number;    // échecs
    h: [number, number, number][];   // [date, score %, note]
}

export type DonneesAnki = Record<string, Carte>;

export const NOTES: { nom: string; couleur: string; pastille: string }[] = [
    {nom: 'À revoir', couleur: '#d9534f', pastille: '🔴'},
    {nom: 'Difficile', couleur: '#d98a1c', pastille: '🟠'},
    {nom: 'Correct', couleur: '#2f9e5e', pastille: '🟢'},
    {nom: 'Facile', couleur: '#3b82c4', pastille: '🔵'},
];

export const noteDe = (score: number) => (score < 0.5 ? 0 : score < 0.75 ? 1 : score < 0.9 ? 2 : 3);

/** « dans 3 jours », « demain », « maintenant »... */
export function quand(ts: number, maintenant = Date.now()): string {
    const d = ts - maintenant;
    if (d <= 0) return 'maintenant';
    if (d < 36e5) return 'dans ' + Math.max(1, Math.round(d / 6e4)) + ' min';
    if (d < JOUR) return 'dans ' + Math.round(d / 36e5) + ' h';
    const j = Math.round(d / JOUR);
    return j == 1 ? 'demain' : j < 14 ? 'dans ' + j + ' jours'
        : j < 60 ? 'dans ' + Math.round(j / 7) + ' semaines' : 'dans ' + Math.round(j / 30) + ' mois';
}

/** Enregistre le score (0 à 1) d'une notion et planifie sa prochaine révision,
 *  au plus tard dans max jours. */
export function mettreAJour(cartes: DonneesAnki, n: string, score: number, maintenant = Date.now(),
                            max = IV_MAX) {
    const g = noteDe(score),
        a = cartes[n] || (cartes[n] = {e: 2.5, iv: 0, due: 0, reps: 0, lap: 0, h: []});
    if (g == 0) {
        a.lap++;
        a.reps = 0;
        a.iv = 0;
        a.e = Math.max(1.3, a.e - 0.2);
        a.due = maintenant + 6e5;   // dans 10 minutes
    } else {
        if (g == 1) {
            a.iv = a.iv ? Math.max(1, Math.round(a.iv * 1.2)) : 1;
            a.e = Math.max(1.3, a.e - 0.15);
        } else if (g == 2) {
            a.iv = a.reps == 0 ? 1 : a.reps == 1 ? 3 : Math.round(a.iv * a.e);
        } else {
            a.iv = a.iv ? Math.round(a.iv * a.e * 1.3) : 4;
            a.e += 0.15;
        }
        a.iv = Math.min(a.iv, max);
        a.reps++;
        a.due = maintenant + a.iv * JOUR;
    }
    a.h.push([maintenant, Math.round(score * 100), g]);
    if (a.h.length > 30) a.h.shift();
    return {g, iv: a.iv, due: a.due};
}

export function etat(cartes: DonneesAnki, pool: Notion[], maintenant = Date.now()) {
    const vues = pool.filter(t => cartes[t.n]);
    return {
        vues,
        aRevoir: vues.filter(t => cartes[t.n].due <= maintenant),
        nouvelles: pool.filter(t => !cartes[t.n]),
    };
}

/** Notions d'une séance : celles à revoir, puis des nouvelles. */
export function choisirNotions(cartes: DonneesAnki, pool: Notion[], nouvelles: number, maxRevues: number,
                               quandMeme = false): Notion[] {
    const s = etat(cartes, pool);
    const parDate = (a: Notion, b: Notion) => cartes[a.n].due - cartes[b.n].due;
    let choix = s.aRevoir.slice().sort(parDate).slice(0, maxRevues).concat(shuf(s.nouvelles).slice(0, nouvelles));
    if (!choix.length && quandMeme) choix = s.vues.slice().sort(parDate).slice(0, maxRevues);
    return choix;
}

/** Mélange les questions en évitant deux questions de suite sur la même notion
 *  (ou la même forme verbale : `cle` dit à quoi appartient une question). */
export function fileDeQuestions<T>(specs: T[], cle: (s: T) => unknown = s => (s as Specification).t): T[] {
    let meilleure: T[] = specs, bc = 1e9;
    for (let a = 0; a < 40 && bc > 0; a++) {
        const reste = shuf(specs.slice()), out: T[] = [];
        while (reste.length) {
            let k = reste.findIndex(s => !out.length || cle(s) !== cle(out[out.length - 1]));
            if (k < 0) k = 0;
            out.push(reste.splice(k, 1)[0]);
        }
        let c = 0;
        for (let i = 1; i < out.length; i++) if (cle(out[i]) === cle(out[i - 1])) c++;
        if (c < bc) {
            bc = c;
            meilleure = out;
        }
    }
    return meilleure;
}

export interface Reponse {
    q: Question;
    mine: string | null;
    ok: boolean;
    pts: number;
}

export interface BilanNotion {
    n: string;
    sw: number;    // points possibles (pondérés)
    sp: number;    // points obtenus
    sc: number;    // score 0 à 1
    qs: Reponse[];
    u: { g: number; iv: number; due: number };
}

/** Bilan d'une séance : score pondéré par notion, et mise à jour des cartes. */
export function bilanSeance(cartes: DonneesAnki, historique: Reponse[], max = IV_MAX): BilanNotion[] {
    const par: Record<string, { n: string; sw: number; sp: number; qs: Reponse[] }> = {};
    for (const r of historique) {
        const n = r.q.t.n, w = r.q.w || 1, b = par[n] || (par[n] = {n, sw: 0, sp: 0, qs: []});
        b.sw += w;
        b.sp += w * r.pts;
        b.qs.push(r);
    }
    return Object.values(par).map(b => {
        const sc = b.sp / b.sw;
        return {...b, sc, u: mettreAJour(cartes, b.n, sc, Date.now(), max)};
    }).sort((a, b) => a.sc - b.sc);
}
