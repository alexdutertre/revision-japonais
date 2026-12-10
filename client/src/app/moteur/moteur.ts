// Fabrication des questions (porté de l'artefact, sans l'affichage).
//
// Une question est un objet pur : l'interface Angular l'affiche, recueille la
// réponse et appelle les fonctions de correction de ce fichier.
import {R, pick, shuf} from './aleatoire';
import {ADJ, HUM, HUMOK, MOT, NEGRE, NOMOT, T as NOTIONS_ORIGINE, VERBS, ctx, mkA, mkV, negRep, pickVN} from './generateurs';
import {GAPX, OC, READ, UFORMS, UMD, USG} from './exercices';
import {rendreModele} from './modeles';

export type TypeQuestion = 'theme' | 'version' | 'notion' | 'sens' | 'usage' | 'gap' | 'order' | 'read';

export const TYPES: Record<TypeQuestion, string> = {
    theme: 'Thème (FR→JP)',
    version: 'Version (JP→FR)',
    notion: 'Reconnaître la notion',
    sens: 'Sens d\'une notion',
    usage: 'Utilisations (fiche)',
    gap: 'JLPT · phrase à trou',
    order: 'JLPT · ordre des mots (★)',
    read: 'JLPT · compréhension de texte',
};
export const TOUS_LES_TYPES = Object.keys(TYPES) as TypeQuestion[];
export const NIVEAUX = ['N5', 'N4', 'N3'];

/** [japonais, français, sens illustré ?] */
export type Phrase = [string, string, string?];
export type Generateur = (v?: any, w?: any) => Phrase;

export interface Notion {
    l: string;            // niveau
    n: string;            // nom (identifiant)
    s: string;            // sens
    f: Generateur | null; // phrases d'exemple (null : pas de phrase)
    f0?: Generateur;      // générateur principal seul (exercices JLPT)
    adj: number;          // 0 verbe, 1 adjectif, 2 contexte libre
    g: number;            // groupe de quasi-synonymes (-1 : aucun)
    c: number;            // 1 : notion importée d'une fiche
    u?: string[];         // utilisations (notions importées)
    note?: string;
}

/** Notion importée d'une fiche PDF, telle que renvoyée par l'API. */
export interface NotionImportee {
    id: string;
    niveau: string;
    nom: string;
    sens: string;
    note: string;
    utilisations: string[];
    exemples: { ja: string; fr: string }[];
    modeles: string[];
    publiee: boolean;
    fichier: string | null;
}

export interface Question {
    type: TypeQuestion;
    t: Notion;
    p: string;            // énoncé
    sub: string;          // consigne
    opts: string[];
    ans: string;
    ex: Phrase | null;    // phrase complète et traduction
    free?: boolean;       // réponse écrite (thème, version, utilisations)
    text?: string;        // texte de compréhension
    w?: number;           // difficulté (mode Anki)
    // ordre des mots
    chunks?: string[];
    k?: number;
    pre?: string;
    suf?: string;
    full?: string;
    // utilisations
    L?: string[];
}

export interface Reglages {
    lv: string[];
    ty: TypeQuestion[];
    n: number;
    mode?: 'mix' | 'qcm' | 'free';
    inf?: boolean;
    tm?: number;
    ex?: string[];   // notions décochées
    an?: number;     // nouvelles notions par séance Anki
    am?: number;     // notions à revoir au maximum par séance
    ix?: number;     // intervalle maximal entre deux révisions Anki, en jours (60 par défaut)
}

export const REGLAGES_DEFAUT: Reglages = {lv: [...NIVEAUX], ty: [...TOUS_LES_TYPES], n: 10, mode: 'mix', tm: 0};

/** Question imposée (mode Anki). */
export interface Specification {
    t: Notion;
    type: TypeQuestion;
    free?: boolean;
    w: number;
}

/** Marque des traductions pas encore connues (remplacées avant affichage). */
export const A_TRADUIRE = '⁣';

const fixFr = (s: string) => s
    .replace(/(?<![\p{L}])(de|que|Comme|Si) ([aeiouyéèêàâîôûh])/gu, (m, a, b) =>
        a == 'de' ? 'd\'' + b : a == 'que' ? 'qu\'' + b : m)
    .replace(/(?<![\p{L}])([Ss])i il(?![\p{L}])/gu, '$1\'il')
    .replace(NEGRE, negRep);

/** Normalisation pour comparer une réponse écrite à la réponse attendue. */
export const nz = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s。、，,.!?！？:：;；'’"«»]/g, '');
/** Nombre de points en français : 0,5. */
export const fm = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

// ---- Similarité (mauvaises réponses proches de la bonne) ---------------------
const bgm = (s: string) => {
    const t = s.replace(/[。、！？「」\s…]/g, ''), a = new Set<string>();
    for (let i = 0; i < t.length - 1; i++) {
        const b = t.slice(i, i + 2);
        if (/[゠-ヿ一-鿿]/.test(b)) a.add(b);
    }
    return a;
};
const wds = (s: string) => new Set(s.toLowerCase().match(/[a-zàâçéèêëîïôûùüÿœ]{4,}/g) || []);
const jac = (a: Set<string>, b: Set<string>) => {
    if (!a.size || !b.size) return 0;
    let i = 0;
    for (const x of a) if (b.has(x)) i++;
    return i / (a.size + b.size - i);
};
const simQ = (m: Phrase, c: Phrase) => jac(bgm(m[0]), bgm(c[0])) + jac(wds(m[1]), wds(c[1]));

function cands(list: Notion[], g: (x: Notion) => Phrase, mine: Phrase): Phrase[] {
    const r: [number, Phrase][] = [];
    for (const x of list) {
        let best: Phrase | null = null, bs = -1;
        for (let k = 0; k < 12; k++) {
            let c: Phrase;
            try {
                c = g(x);
            } catch {
                continue;
            }
            const s = simQ(mine, c);
            if (s > bs) {
                bs = s;
                best = c;
            }
        }
        if (best) r.push([bs, best]);
    }
    r.sort((a, b) => b[0] - a[0]);
    return shuf(r.slice(0, 8)).map(x => x[1]);
}

const pickVo = () => {
    let r: any;
    do {
        r = pick(VERBS);
    } while (!(r[0].endsWith('を') && !r[0].includes('に')));
    return r;
};
const gk = (t: Notion) => {
    const k = t.n.replace(/（.*?）/g, '').replace(/^〜/, '');
    return /[〜＋／]/.test(k) || k.length < 2 ? null : k;
};

function chunk(t: Notion, v: any, jp: string): string | null {
    const k = gk(t);
    if (!k) return null;
    const i = jp.indexOf(v.h);
    if (i < 0) return null;
    const st = i + v.o.length;
    for (let l = k.length; l >= 2; l--) {
        const x = jp.indexOf(k.slice(0, l), st);
        if (x >= 0) {
            let e = x + l;
            while (e < jp.length && /[ぁ-ゟー]/.test(jp[e])) e++;
            const ch = jp.slice(st, e);
            return ch.length >= 2 && ch.length <= 18 ? ch : null;
        }
    }
    return null;
}

// ---- Utilisations : mauvaises réponses fabriquées à partir des bonnes --------
const unz = (s: string) => s.replace(/\s+/g, ' ').trim();

export function uMut(L: string, all: string[]): string[] {
    const out = new Set<string>(), ok = new Set(all.map(unz)), txt = all.join(' '), blk = new Set<string>();
    for (const f of UFORMS) if (txt.includes(f)) blk.add(f);
    if (/forme (simple|normale|neutre)|base verbale/.test(txt))
        ['forme dictionnaire', 'forme た', 'forme ない', 'forme simple', 'forme ている'].forEach(x => blk.add(x));
    if (/forme dictionnaire ou ない|forme た ou ない|forme ない sans い/.test(txt))
        ['forme dictionnaire', 'forme ない', 'forme た'].forEach(x => blk.add(x));
    const add = (s: string) => {
        s = unz(s);
        if (s && !ok.has(s)) out.add(s);
    };
    const fmv = L.match(/([Vv]erbe(?: \d)?) \((forme [^)]*)\)/);
    if (fmv)
        for (const f of UFORMS) if (!blk.has(f) && f != fmv[2]) add(L.replace(fmv[0], fmv[1] + ' (' + f + ')'));
    const lf = L.match(/^Forme (simple|normale)/);
    if (lf) ['Forme て', 'Forme ます sans ます', 'Forme volitive'].forEach(f => add(L.replace(lf[0], f)));
    let m: RegExpMatchArray | null;
    if ((m = L.match(/^(.*Adjectif い)( \((sans い|\+ い|forme simple|forme normale|forme neutre)\))?( \+ .*)$/i)))
        add(m[1] + (m[3] == 'sans い' ? ' (+ い)' : ' (sans い)') + m[4]);
    if ((m = L.match(/^(.*Adjectif な)( \(([^)]*)\))?( \+ (.*))$/i))) {
        const k = m[3] || '', suf = m[5];
        if (/sans (な|だ)/.test(k)) add(m[1] + ' (+ ' + (k.includes('だ') ? 'だ' : 'な') + ')' + m[4]);
        else if (/^(で|だ)/.test(suf) && !k) add(m[1] + ' (+ な)' + m[4]);
        else add(m[1] + ' (sans な)' + m[4]);
    }
    if ((m = L.match(/^(.*Nom(?: \([^)]*\))?) \+ (の|な)(\S.*)$/))) {
        if (m[2] == 'の') {
            add(m[1] + ' + な' + m[3]);
            add(m[1] + ' + ' + m[3]);
        } else if (!/^ら/.test(m[3])) add(m[1] + ' + ' + m[3]);
    } else if ((m = L.match(/^(.*Nom) \+ ((?:で|に|だ|が|は|し|だけ|ばかり|って|を|ほど)\S*.*)$/)))
        add(m[1] + ' + の' + m[2]);
    if ((m = L.match(/^(.*Nom) \(sans だ\)( \+ .*)$/))) add(m[1] + ' (+ だ)' + m[2]);
    return [...out];
}

// ---- Moteur ----------------------------------------------------------------

export class Moteur {
    reglages: Reglages = structuredClone(REGLAGES_DEFAUT);
    /** Clés des dernières questions posées (pour ne pas les reposer trop vite). */
    vus: string[] = [];
    private importees: Notion[] = [];
    /** Traductions connues des phrases générées pour les notions importées. */
    readonly traductions = new Map<string, string>();
    /** Un service de traduction est disponible côté serveur. */
    traductionDisponible = false;
    private force: Specification | null = null;

    /** Remplace les notions importées (publiées) par celles de l'API. */
    definirImportees(liste: NotionImportee[]): void {
        const origine = new Set(NOTIONS_ORIGINE.map((t: Notion) => t.n));
        this.importees = liste.filter(x => !origine.has(x.nom)).map(x => this.versNotion(x));
    }

    /** Notion jouable à partir d'une notion importée (aussi pour l'aperçu). */
    versNotion(x: NotionImportee): Notion {
        const exemples: Phrase[] = x.exemples.filter(e => e.ja && e.fr).map(e => [e.ja, e.fr]);
        const modeles = x.modeles.filter(m => m.trim());
        const f: Generateur = (v, w) => {
            const parModele = modeles.length && this.traductionDisponible
                && (!exemples.length || Math.random() < 0.75);
            if (!parModele) {
                return pick(exemples);
            }
            const ja = rendreModele(pick(modeles), v, w);
            return [ja, this.traductions.get(ja) ?? A_TRADUIRE + ja, 'phrase générée, traduction automatique'];
        };
        const jouable = exemples.length || (modeles.length && this.traductionDisponible);
        return {l: x.niveau, n: x.nom, s: x.sens, adj: 0, g: -1, c: 1, u: x.utilisations, note: x.note,
            f: jouable ? f : null};
    }

    toutes(): Notion[] {
        return (NOTIONS_ORIGINE as Notion[]).concat(this.importees);
    }

    /** Notions des niveaux choisis, sauf celles décochées. */
    actives(): Notion[] {
        const ex = this.reglages.ex || [];
        return this.toutes().filter(t => this.reglages.lv.includes(t.l) && !ex.includes(t.n));
    }

    usages(t: Notion): string[] | null {
        const u = USG[t.n] ?? t.u;
        return u && u.length ? u : null;
    }

    private textesLecture() {
        return READ.filter((x: any) => this.reglages.lv.includes(x.l));
    }

    private reponseEcrite(): boolean {
        if (this.force && this.force.free != null) return this.force.free;
        const m = this.reglages.mode || 'mix';
        return m == 'free' || (m == 'mix' && Math.random() < 0.4);
    }

    sample(t: Notion): Phrase | null {
        if (!t.f) return null;
        const v = mkV(HUMOK.has(t.n) && Math.random() < 0.25 ? pick(HUM) : NOMOT.has(t.n) ? pickVN() : pick(VERBS));
        let w = mkV(pick(VERBS));
        while (w.d == v.d) w = mkV(pick(VERBS));
        return t.f(t.adj == 1 ? mkA(pick(ADJ)) : t.adj == 2 ? ctx(v, w) : v, w);
    }

    /** Question suivante (série ou infini), en évitant les questions récentes. */
    construire(): Question {
        let q!: Question;
        let cle = '';
        for (let k = 0; k < 20; k++) {
            q = this.build1();
            cle = q.type + '|' + q.p + (q.type == 'order' ? '|' + q.ex![0] : '');
            if (!this.vus.includes(cle)) break;
        }
        this.vus.push(cle);
        if (this.vus.length > 400) this.vus.splice(0, this.vus.length - 400);
        return q;
    }

    /** Question imposée par le mode Anki (notion, type, difficulté). */
    construireSpec(sp: Specification): Question {
        this.force = sp;
        try {
            const q = this.build1();
            q.w = sp.w;
            return q;
        } finally {
            this.force = null;
        }
    }

    private build1(): Question {
        const q = this.build0();
        if (q.type == 'usage') return q;
        q.free = (q.type == 'theme' || q.type == 'version') && this.reponseEcrite();
        if (q.free) q.sub = q.sub.replace('Traduis en', 'Écris en');
        return q;
    }

    private build0(): Question {
        const F = this.force;
        const pool = this.actives(),
            gens = pool.filter(t => t.f),
            ty = this.reglages.ty.filter(x =>
                x == 'sens' ? pool.length >= 4
                    : x == 'read' ? this.textesLecture().length > 0
                        : x == 'usage' ? pool.some(t => this.usages(t))
                            : x == 'gap' || x == 'order' ? gens.length >= 6
                                : gens.length >= 4);
        const type: TypeQuestion = F ? F.type : pick(ty.length ? ty : ['sens' as TypeQuestion]);
        if (type == 'gap') {
            const q = this.buildGap(pool, F?.t);
            if (q) return q;
        }
        if (type == 'order') {
            const q = this.buildOrder(pool, F?.t);
            if (q) return q;
        }
        if (type == 'read') {
            const q = this.buildRead();
            if (q) return q;
        }
        if (type == 'usage') {
            const q = this.buildUse(pool, F?.t);
            if (q) return q;
        }
        if (type == 'sens' || !gens.length || (F && !F.t.f)) {
            const t = F ? F.t : pick(pool);
            const o = shuf(pool.filter(x => x !== t && x.s != t.s)).slice(0, 3).map(x => x.s);
            return {type: 'sens', t, p: t.n, sub: 'Que signifie / exprime cette notion ?',
                opts: shuf([t.s, ...o]), ans: t.s, ex: this.sample(t)};
        }
        const t = F ? F.t : pick(gens), adj = t.adj;
        let sm: [Phrase, Phrase[]] | null = null, bs = -1;
        for (let k = 0; k < 24; k++) {
            const v = mkV(pick(VERBS)),
                vn = mkV(pickVN()),
                vh = HUMOK.has(t.n) && Math.random() < 0.25 ? mkV(pick(HUM)) : null;
            let w = mkV(pick(VERBS));
            while (w.d == v.d) w = mkV(pick(VERBS));
            const a = mkA(pick(ADJ));
            const c = ctx(v, w),
                g = (x: Notion) => x.f!(
                    x.adj == 1 ? a : x.adj == 2 ? c : vh && HUMOK.has(x.n) ? vh : NOMOT.has(x.n) && MOT.test(v.d) ? vn : v,
                    w);
            let mine: Phrase;
            try {
                mine = g(t);
            } catch {
                continue;
            }
            const oth = cands(gens.filter(x => x !== t && x.adj == adj && !(t.g >= 0 && x.g == t.g)), g, mine);
            const seen = new Set([mine[0], mine[1]]),
                ds = oth.filter(x => !seen.has(x[0]) && !seen.has(x[1]) && seen.add(x[0]) && seen.add(x[1])).slice(0, 3);
            if (ds.length >= 3) {
                const sc = ds.reduce((s, d) => s + (type == 'theme' ? jac(bgm(mine[0]), bgm(d[0]))
                    : type == 'version' ? jac(wds(mine[1]), wds(d[1])) : 1), 0) / 3;
                if (sc > bs) {
                    bs = sc;
                    sm = [mine, ds];
                }
                if (sc >= 0.2) break;
            }
        }
        if (!sm) {
            return {type: 'sens', t, p: t.n, sub: 'Que signifie cette notion ?',
                opts: shuf([t.s, ...shuf(pool.filter(x => x !== t)).slice(0, 3).map(x => x.s)]),
                ans: t.s, ex: this.sample(t)};
        }
        const [m, ds] = sm,
            weak = (type == 'theme' || type == 'version') && bs < 0.1 && this.reglages.mode != 'free' && !F?.free;
        if (type == 'theme' && !weak)
            return {type, t, p: m[1], sub: 'Traduis en japonais :', opts: shuf([m[0], ...ds.map(x => x[0])]),
                ans: m[0], ex: m};
        if (type == 'version' && !weak)
            return {type, t, p: m[0], sub: 'Traduis en français :', opts: shuf([m[1], ...ds.map(x => x[1])]),
                ans: m[1], ex: m};
        const names = shuf(pool.filter(x => x !== t && !(t.g >= 0 && x.g == t.g))).slice(0, 3).map(x => x.n);
        return {type: 'notion', t, p: m[0], sub: 'Quelle notion de grammaire est utilisée ici ?',
            opts: shuf([t.n, ...names]), ans: t.n, ex: m};
    }

    private buildGapX(pool: Notion[]): Question | null {
        const ok = GAPX.filter((g: any) => pool.some(t => t.n == g[4]));
        if (!ok.length) return null;
        const g = pick(ok), t = pool.find(x => x.n == g[4])!;
        return {type: 'gap', t, p: g[0],
            sub: 'Choisis la forme qui convient (sens voulu : ' + g[3].replace(/\.$/, '') + ') :',
            opts: shuf([g[1], ...g[2]]), ans: g[1], ex: [g[0].replace('（　　　）', g[1]), g[3], g[5]]};
    }

    private buildGap(pool: Notion[], ft?: Notion): Question | null {
        const gx = !ft && Math.random() < 0.25 ? this.buildGapX(pool) : null;
        if (gx) return gx;
        const el = pool.filter(t => t.adj == 0 && t.f0 && gk(t));
        if (el.length < 4 || (ft && !el.includes(ft))) return null;
        for (let a = 0; a < 40; a++) {
            const t = ft || pick(el), v = mkV(pickVo()), w = mkV(pickVo());
            if (v.d == w.d) continue;
            let r: Phrase;
            try {
                r = t.f0!(v, w);
            } catch {
                continue;
            }
            const ch = chunk(t, v, r[0]);
            if (!ch || r[0].split(ch).length != 2) continue;
            const seen = [ch], ds: string[] = [];
            for (const t2 of shuf(el)) {
                if (t2 === t || (t.g >= 0 && t2.g == t.g)) continue;
                let r2: Phrase;
                try {
                    r2 = t2.f0!(v, w);
                } catch {
                    continue;
                }
                const c2 = chunk(t2, v, r2[0]);
                if (!c2 || seen.some(s => s.includes(c2) || c2.includes(s))) continue;
                seen.push(c2);
                ds.push(c2);
                if (ds.length == 3) break;
            }
            if (ds.length < 3) continue;
            const fr = fixFr(r[1]);
            return {type: 'gap', t, p: r[0].replace(ch, '（　　　）'),
                sub: 'Choisis la forme qui convient (sens voulu : ' + fr.replace(/\.$/, '') + ') :',
                opts: shuf([ch, ...ds]), ans: ch, ex: [r[0], fr]};
        }
        return null;
    }

    private buildOrder(pool: Notion[], ft?: Notion): Question | null {
        const el = pool.filter(t => OC[t.n] && t.f0);
        if (!el.length || (ft && !el.includes(ft))) return null;
        for (let a = 0; a < 40; a++) {
            const t = ft || pick(el), v = mkV(pickVo()), w = mkV(pickVo());
            if (v.d == w.d || v.o == w.o) continue;
            let r: Phrase;
            try {
                r = t.f0!(v, w);
            } catch {
                continue;
            }
            const P: string[] = OC[t.n](v, w);
            if (P.join('') !== r[0] || new Set(P).size < P.length || P.some(x => !x)) continue;
            let mv: string[], pre = '', suf = '';
            if (P.length == 4) mv = P;
            else {
                const m = pick(['full', 'suf', 'pre']);
                if (m == 'full') mv = [P[0], P[1] + P[2], P[3], P[4]];
                else if (m == 'suf') {
                    mv = P.slice(0, 4);
                    suf = P[4];
                } else {
                    mv = P.slice(1);
                    pre = P[0];
                }
            }
            const k = R(4), fr = fixFr(r[1]);
            return {type: 'order', t,
                p: [pre, ...mv.map((_, i) => (i == k ? '★' : '＿＿＿')), suf].filter(Boolean).join('　'),
                sub: 'Remets les 4 morceaux dans l\'ordre pour former une phrase correcte. Quel morceau va à la place ★ ?'
                    + (pre || suf ? ' (une partie de la phrase est déjà donnée)' : ''),
                opts: shuf(mv.slice()), ans: mv[k], chunks: mv, k, pre, suf, full: r[0], ex: [r[0], fr]};
        }
        return null;
    }

    private buildRead(): Question | null {
        const b = this.textesLecture();
        if (!b.length) return null;
        const x = pick(b), k = pick<any>(x.qs);
        return {type: 'read', t: {n: 'Compréhension de texte', s: k[3], l: x.l, c: 0, f: null, adj: 0, g: -1},
            p: k[0], text: x.t, sub: 'Lis le texte (' + x.l + ') puis réponds :',
            opts: shuf(k[1].slice()), ans: k[1][k[2]], ex: null};
    }

    private buildUse(pool: Notion[], ft?: Notion): Question | null {
        const el = pool.filter(t => this.usages(t));
        if (!el.length || (ft && !this.usages(ft))) return null;
        const t = ft || pick(el), L = this.usages(t)!;
        const free = this.reponseEcrite();
        const ans = L.join(' · ');
        if (free)
            return {type: 'usage', t, p: t.n, free: true, L, ans, opts: [], ex: null,
                sub: `Écris toutes les utilisations de cette notion, telles qu'elles sont sur la fiche (une par ligne). Il y en a ${L.length}.`};
        let ds: string[] = shuf((UMD[t.n] || []).slice());
        for (const l of shuf(L.slice())) ds.push(...shuf(uMut(l, L)));
        ds = [...new Set(ds)].filter(x => !L.includes(x));
        const nd = Math.min(4, Math.max(3, L.length));
        if (ds.length < nd) {
            const autres = pool.filter(x => x !== t && this.usages(x)).map(x => this.usages(x)!);
            for (const o of shuf(autres))
                for (const l of o) {
                    if (ds.length >= nd * 2) break;
                    if (!L.includes(l) && !ds.includes(l)) ds.push(l);
                }
        }
        return {type: 'usage', t, p: t.n, free: false, L, ans, ex: null,
            opts: shuf([...L, ...ds.slice(0, nd)]),
            sub: `Coche toutes les utilisations de cette notion telles qu'elles sont sur la fiche (${L.length} à trouver).`};
    }

    // ---- Mode Anki : questions d'une notion -----------------------------------

    /** Questions d'une notion en séance Anki, de difficulté croissante. */
    specifications(t: Notion): Specification[] {
        const pool = this.actives(), L: Specification[] = [{t, type: 'sens', w: 1}];
        if (t.f) {
            L.push({t, type: 'notion', w: 1}, {t, type: 'version', free: false, w: 2},
                {t, type: 'theme', free: false, w: 2});
            if (t.adj == 0 && t.f0 && gk(t) && pool.filter(x => x.adj == 0 && x.f0 && gk(x)).length >= 4)
                L.push({t, type: 'gap', w: 3});
            if (OC[t.n] && t.f0) L.push({t, type: 'order', w: 3});
            L.push({t, type: 'theme', free: true, w: 3});
        }
        if (this.usages(t)) L.push({t, type: 'usage', free: false, w: 2}, {t, type: 'usage', free: true, w: 3});
        return L;
    }
}

// ---- Correction --------------------------------------------------------------

/** Points d'une liste d'utilisations cochées (1 si tout est juste). */
export function noterUtilisations(q: Question, cochees: string[]): { pts: number; bonnes: number; fausses: number } {
    const L = q.L ?? [];
    const bonnes = cochees.filter(o => L.includes(o)).length;
    const fausses = cochees.length - bonnes;
    const ok = bonnes == L.length && fausses == 0;
    return {pts: ok ? 1 : Math.max(0, (bonnes - fausses) / L.length), bonnes, fausses};
}

/** Points d'un ordre de morceaux : 1 si tout est en place, 0,5 si seul ★ l'est. */
export function noterOrdre(q: Question, places: (string | null)[]): number {
    const tout = places.every((x, j) => x == q.chunks![j]);
    return tout ? 1 : places[q.k!] == q.chunks![q.k!] ? 0.5 : 0;
}
