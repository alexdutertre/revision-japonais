// Modèles de phrases des notions importées depuis une fiche PDF.
//
// Un modèle est une phrase japonaise avec des emplacements remplis au hasard :
//   {v.te}から、{w.s}ます。  →  本を読んでから、お茶を飲みます。
//
// Emplacements reconnus :
//   {v.X} / {w.X}  deux verbes différents (avec leur complément), X parmi
//                   d (dictionnaire), s (forme ます sans ます), te, ta,
//                   nai (forme ない sans ない), ba (forme ば), vol (volitive),
//                   ps (potentielle sans る), cau (causative en て)
//   {a.X}          un adjectif (い ou な), X parmi j, n (devant un nom),
//                   pl (forme simple), te, neg, k (adverbe), ba
//   {ai.X}         un adjectif en い (X parmi j, r = sans い, te, neg, k, ba)
//   {ana.X}        un adjectif en な (X parmi j = sans な, n, pl, te, neg, k, ba)
//   {n}            un nom d'objet          {lieu}  un nom de lieu
import {pick} from './aleatoire';
import {ADJ, NOUNS, PLACES, VERBS, mkA, mkV} from './generateurs';

export const CHAMPS_VERBE = ['d', 's', 'te', 'ta', 'nai', 'ba', 'vol', 'ps', 'cau'];
const CHAMPS_ADJ = ['j', 'r', 'n', 'pl', 'te', 'neg', 'k', 'ba'];
const EMPLACEMENT = /\{(\w+)(?:\.(\w+))?\}/g;

export class ModeleInvalide extends Error {
}

/** Liste des problèmes d'un modèle (vide s'il est utilisable). */
export function verifierModele(modele: string): string[] {
    const erreurs: string[] = [];
    if (!/[぀-ヿ一-鿿]/.test(modele)) {
        erreurs.push('Le modèle ne contient pas de japonais.');
    }
    for (const [tout, quoi, champ] of modele.matchAll(EMPLACEMENT)) {
        const ok = (quoi === 'v' || quoi === 'w') ? CHAMPS_VERBE.includes(champ ?? '')
            : (quoi === 'a' || quoi === 'ai' || quoi === 'ana') ? CHAMPS_ADJ.includes(champ ?? '')
                && !(quoi === 'ana' && champ === 'r')
                : (quoi === 'n' || quoi === 'lieu') && !champ;
        if (!ok) {
            erreurs.push(`Emplacement inconnu : ${tout}`);
        }
    }
    if (/[{}]/.test(modele.replace(EMPLACEMENT, ''))) {
        erreurs.push('Accolade mal fermée.');
    }
    return erreurs;
}

/**
 * Remplit un modèle. `v` et `w` sont des verbes déjà préparés par mkV (ceux de
 * la question en cours, pour que les mauvaises réponses se ressemblent).
 */
export function rendreModele(modele: string, v?: any, w?: any): string {
    const vv = v?.d ? v : mkV(pick(VERBS));
    let ww = w?.d ? w : mkV(pick(VERBS));
    while (ww.d === vv.d) {
        ww = mkV(pick(VERBS));
    }
    const adj = mkA(pick(ADJ));
    const adjI = mkA(pick(ADJ.filter((a: any) => a[1] === 0)));
    const adjNa = mkA(pick(ADJ.filter((a: any) => a[1] === 1)));
    const nom = pick(NOUNS)[0];
    const lieu = pick(PLACES)[0];
    return modele.replace(EMPLACEMENT, (tout, quoi: string, champ?: string) => {
        const source: any = {v: vv, w: ww, a: adj, ai: adjI, ana: adjNa}[quoi];
        if (quoi === 'n' && !champ) {
            return nom;
        }
        if (quoi === 'lieu' && !champ) {
            return lieu;
        }
        const valeur = source && champ ? source[champ] : undefined;
        if (typeof valeur !== 'string') {
            throw new ModeleInvalide(`Emplacement inconnu : ${tout}`);
        }
        return valeur;
    });
}

// ---- Proposition de modèles à partir des constructions de la fiche ----------

/** Formes verbales des fiches → emplacement. */
const FORMES: [RegExp, string][] = [
    [/forme ます sans ます|forme continuative/, '{v.s}'],
    [/forme ます sans す/, '{v.s}ま'],
    [/forme て de la forme causative/, '{v.cau}'],
    [/forme ていない/, '{v.te}いない'],
    [/forme ている/, '{v.te}いる'],
    [/forme て/, '{v.te}'],
    [/forme た/, '{v.ta}'],
    [/forme ない sans い/, '{v.nai}な'],
    [/forme ない sans ない/, '{v.nai}'],
    [/forme ない/, '{v.nai}ない'],
    [/forme ば/, '{v.ba}'],
    [/forme volitive/, '{v.vol}'],
    [/forme potentielle/, '{v.ps}る'],
    [/forme (dictionnaire|simple|normale?|neutre)|base verbale/, '{v.d}'],
];

/** Liaisons qui introduisent une 2e partie de phrase (sinon, fin de phrase). */
const LIAISON = /(から|ので|のに|ても|でも|ば|なら|たら|と|とき|間|間に|前に|あとで|後で|ながら|ために|し|けど|が|かどうか|か|うちに|おかげで|せいで|まま|ように|ずに|ないで|て|で|上に|までに|一方で)$/;
/** Constructions inachevées (particule finale) : impossible à compléter seul. */
const PARTICULE_FINALE = /(は|を|に|へ|より|まで|しか|ほど|の|も)$/;
/** Liaisons acceptables après un nom (les autres donnent des phrases bancales). */
const LIAISON_NOM = /^(の|で|なら|でも|だと|だから|だし|だけど|なのに|なので)/;
/** Suffixes de な-adjectif qui demandent な (devant un nom ou une liaison nominale). */
const NA_DEVANT = /^(とき|間|ので|のに|の|はず|よう|ため|まま|うちに)/;
/** Suffixes qui demandent だ après un nom ou un な-adjectif à la forme simple. */
const DA_DEVANT = /^(と|と思う|と言う|から|けど|し|が)$/;

function sujet(construction: string, suite: string): string | null {
    const c = construction.toLowerCase();
    if (/^verbe/.test(c)) {
        const forme = FORMES.find(([re]) => re.test(construction));
        return forme ? forme[1] : (/^verbe\s*\+/.test(c) ? '{v.d}' : null);
    }
    if (/^adjectif い/.test(c)) {
        return /sans い/.test(c) ? '{ai.r}' : '{ai.j}';
    }
    if (/^adjectif な/.test(c)) {
        if (/\(\+ ?な\)/.test(c)) return '{ana.n}';
        if (/\(\+ ?だ\)/.test(c)) return '{ana.pl}';
        if (DA_DEVANT.test(suite) && !/sans だ/.test(c)) return '{ana.pl}';
        if (NA_DEVANT.test(suite) && !/sans な/.test(c)) return '{ana.n}';
        return '{ana.j}';
    }
    if (/^nom/.test(c)) {
        return DA_DEVANT.test(suite) && !/sans だ/.test(c) && !/^(が|と$)/.test(suite) ? '{n}だ' : '{n}';
    }
    return null;
}

/** Termine une phrase : だ → です, adjectif en い → + です, verbe laissé à la forme simple. */
function finDePhrase(debut: string, suite: string): string {
    if (/(です|ます|でしょう|ください|なさい|ません|か)$/.test(debut + suite)) return debut + suite + '。';
    if (/だ$/.test(suite)) return debut + suite.slice(0, -1) + 'です。';
    if (/い$/.test(suite)) return debut + suite + 'です。';
    if (/[うくぐすつぬぶむる]$/.test(suite)) return debut + suite + '。';
    return debut + suite + 'です。';
}

/**
 * Propose un modèle par construction reconnue, ex. :
 *   « Verbe (forme て) + から »  →  « {v.te}から、{w.s}ます。 »
 *   « Nom + が欲しい »           →  « {n}が欲しいです。 »
 * Ce n'est qu'une proposition : l'administrateur la relit avec l'aperçu.
 */
export function proposerModeles(utilisations: string[]): string[] {
    const modeles: string[] = [];
    for (const brut of utilisations) {
        const construction = brut.normalize('NFKC');   // だ des PDF : た + ゛
        const morceaux = construction.split(/\s+\+\s+/);
        if (morceaux.length < 2) {
            continue;
        }
        // Suffixe japonais : premier élément d'une alternative « A / B », sans 〜
        const brute = morceaux.slice(1).join('').split(/\s*\/\s*/)[0];
        if (/.[〜～]/.test(brute)) {
            continue;   // « ほど〜ない », « は〜だ » : construction en deux morceaux
        }
        const suite = brute
            .replace(/[〜～]/g, '').replace(/\s*\(.*?\)\s*/g, '').replace(/[、。]+$/, '').trim();
        if (!/^[぀-ヿ一-鿿]+$/.test(suite) || /方$/.test(suite)) {
            continue;   // « + partie 2 », « + verbe »..., ou 〜方 (groupe nominal)
        }
        let debut = sujet(morceaux[0], suite);
        if (!debut) {
            continue;
        }
        // « forme ない » + « ないで » : une seule fois ない
        let reste = suite;
        if (debut.endsWith('ない') && /^な[いくけ]/.test(reste)) {
            debut = debut.slice(0, -2);
        }
        if (debut === '{v.te}' && reste === 'も') {
            reste = 'も、';
        }
        if (/[しら]く$/.test(reste)) {
            continue;   // forme adverbiale seule (らしく...) : phrase incomplète
        }
        let phrase: string;
        const finale = /です|ます|ましょう|ません/.test(debut + reste) && /か$/.test(reste);
        if (reste.endsWith('、')) {
            phrase = `${debut}${reste}{w.s}ます。`;
        } else if (!finale && LIAISON.test(reste) && !/^(と思う|と言う)$/.test(reste)) {
            if (debut.startsWith('{n}') && !LIAISON_NOM.test(debut.slice(3) + reste)) {
                continue;
            }
            phrase = `${debut}${reste}、{w.s}ます。`;
        } else if (PARTICULE_FINALE.test(reste)) {
            continue;
        } else {
            phrase = finDePhrase(debut, reste);
        }
        if (!verifierModele(phrase).length && !modeles.includes(phrase)) {
            modeles.push(phrase);
        }
    }
    return modeles;
}
