/**
 * Verbes (base, paquets JLPT et JMdict).
 *
 * Les données sont dans public/data/verbes.json (un verbe par ligne) : elles sont
 * chargées une seule fois, à l'ouverture de la conjugaison (voir routes.ts), et
 * le fichier se traite facilement par script (traductions, corrections).
 */
export type Verbe = [
    kanji: string,
    kana: string,
    type: string,       // v1 (ichidan), gう… (godan et sa terminaison), suru, kuru, iku…
    sens: string,
    source: number,     // 0 base et paquets JLPT, 1 courants JMdict, 2 tous les verbes JMdict
    variantes: string,  // autres graphies, séparées par des espaces
    compose: number,    // 1 : verbe composé (追い付く…)
    aTraduire: number,  // 1 : sens encore en anglais (JMdict)
    niveau: number,     // niveau JLPT, 0 : sans niveau
] & { x?: string };     // texte normalisé pour la recherche (calculé au chargement)

/** Liste des verbes : vide tant que chargerVerbes() n'a pas abouti. */
export const V: Verbe[] = [];

let chargement: Promise<void> | null = null;

/** Charge la liste (une seule fois ; un nouvel essai est possible après un échec). */
export function chargerVerbes(url = 'data/verbes.json'): Promise<void> {
    chargement ??= fetch(url)
        .then(r => {
            if (!r.ok) throw new Error(`Liste des verbes indisponible (HTTP ${r.status})`);
            return r.json() as Promise<Verbe[]>;
        })
        .then(liste => {
            V.length = 0;
            for (const v of liste) V.push(v);
        })
        .catch(err => {
            chargement = null;
            throw err;
        });
    return chargement;
}
