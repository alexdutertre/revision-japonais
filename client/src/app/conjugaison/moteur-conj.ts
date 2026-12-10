// Questions de conjugaison (porté de l'artefact « Conjugaison japonaise »).
// Les énoncés et explications sont du HTML (furigana en <ruby>) affiché tel quel.
import {V} from './verbes';
import {
    B2, CT, COLS, F, FAMS, KS, SP, SUF, TY, ap, cell, esc, grp, gx, pick, rows, sufOf, vfind, wr
} from './formes';
import {KN} from './formes';
import {shuf as sh} from '../moteur/aleatoire';

export {TY, FAMS, CT, F, V};

export const GN: Record<number, string> = {1: 'Groupe 1 · godan', 2: 'Groupe 2 · ichidan', 3: 'Groupe 3 · irrégulier'};
export const rule = (f: any[]) => KN[f[3]] + (f[4] ? ' + ' + f[4] : '');
export const fkey = (f: any[]) => f[0] + '|' + f[1];
export const nomForme = (k: string) => {
    const f = F.find(x => fkey(x) == k);
    return f ? (f[2].includes(f[1]) ? f[2] : f[2] + ' (' + f[1] + ')') : k;
};

export type TypeConj = 'name' | 'form' | 'group' | 'odd' | 'comp' | 'regid' | 'tone' | 'version' | 'theme';

export interface ReglagesConj {
    g: number[];        // groupes 1, 2, 3
    fam: string[];      // familles de formes
    ty: TypeConj[];
    lv: number[];       // niveaux JLPT (0 : sans niveau)
    src: number;        // 0 base, 1 courants JMdict, 2 tous
    cp: number;         // composés seulement
    sp: number;         // verbes à registre spécial seulement
    mode: 'mix' | 'qcm' | 'free';
    inf: number;
    n: number;
    tm: number;
    an?: number;
    am?: number;
    ix?: number;        // intervalle maximal entre deux révisions Anki, en jours
}

export const REGLAGES_CONJ: ReglagesConj = {
    g: [1, 2, 3], fam: [...FAMS], ty: (Object.keys(TY) as TypeConj[]).filter(k => !CT.includes(k)),
    lv: [5, 4, 3, 2, 1, 0], src: 0, cp: 0, sp: 0, mode: 'mix', inf: 0, n: 10, tm: 0,
};

export interface Option {
    h: string;     // HTML
    ok?: boolean | number;
}

export interface QuestionConj {
    t: TypeConj;
    sub: string;           // HTML
    p: string;             // HTML
    o?: Option[];          // choix (sinon réponse écrite)
    acc?: string[] | null; // réponses écrites acceptées
    ai?: number;           // réponse écrite à juger soi-même (version)
    e: string;             // explication (HTML)
    v: string;             // verbe concerné
    w?: number;
    key?: string;
    fix?: number;
    vv?: string;
}

export interface SpecConj {
    key: string;
    f: any[];
    t: TypeConj;
    free?: boolean;
    g?: number[];
    w: number;
}

/** Comparaison d'une réponse écrite (ponctuation, accents et espaces ignorés). */
export const nzj = (s: string) => s.replace(/[\s。、！？!?.,「」…’']/g, '').normalize('NFKD')
    .replace(/[̀-ͯ]/g, '').toLowerCase();

export class MoteurConj {
    reglages: ReglagesConj = structuredClone(REGLAGES_CONJ);
    private buf: any[] = [];

    pool(): any[] {
        const c = this.reglages;
        let p = V.filter(v => v[4] <= c.src && c.lv.includes(v[8]) && c.g.includes(grp(v)));
        if (c.sp) p = p.filter(v => SP[v[0]]);
        if (c.cp) p = p.filter(v => v[6]);
        return p;
    }

    familles(): any[] {
        return F.filter(f => this.reglages.fam.includes(f[0]));
    }

    construire(): QuestionConj {
        for (let k = 0; k < 8; k++) {
            const ty = this.reglages.ty;
            try {
                return this.mk(pick(ty.length ? ty : ['name']));
            } catch {
                // on retente avec un autre type
            }
        }
        return this.mk('name');
    }

    construireSpec(sp: SpecConj): QuestionConj {
        const q = this.mk(sp.t, sp);
        q.w = sp.w;
        q.key = sp.key;
        return q;
    }

    specifications(k: string): SpecConj[] {
        const f = F.find(x => fkey(x) == k);
        return [
            {key: k, f, t: 'name', w: 1},
            {key: k, f, t: 'form', free: false, g: [2], w: 2},
            {key: k, f, t: 'form', free: false, g: [1], w: 2},
            {key: k, f, t: 'form', free: true, g: [1, 3], w: 3},
        ];
    }

    /** Clés des formes suivies par le mode Anki (familles cochées). */
    clesAnki(): string[] {
        return this.familles().filter(f => f[0] != 'Base').map(fkey);
    }

    mk(t: TypeConj, FORCE: SpecConj | null = null): QuestionConj {
        const cfg = this.reglages;
        const P = this.pool(),
            PG = FORCE && FORCE.g ? P.filter(x => FORCE.g!.includes(grp(x))) : P,
            v = pick(PG.length ? PG : P),
            W = v.slice(0, 3),
            FL = this.familles();
        let q: any;
        if (t == 'name') {
            let fs = sh(FL).slice(0, 4);
            if (FORCE && FORCE.f) {
                const c0 = ap(W, FORCE.f[3], FORCE.f[4])[0], u = new Set([FORCE.f[2]]);
                fs = [FORCE.f, ...sh(F.filter(x => x[0] != 'Base' && x !== FORCE.f)).filter(x => {
                    if (u.has(x[2]) || ap(W, x[3], x[4])[0] == c0) return false;
                    u.add(x[2]);
                    return true;
                }).slice(0, 3)];
            }
            const c = ap(W, fs[0][3], fs[0][4]);
            q = {
                sub: `Forme de ${esc(v[0])} (${esc(v[3])}). Laquelle est-ce ?`, p: `<b>${cell(c)}</b>`,
                o: fs.map((x, i) => ({h: esc(x[2]), ok: !i})),
                e: `${cell(c)} = ${esc(fs[0][2])} · ${esc(rule(fs[0]))}`,
            };
        } else if (t == 'form') {
            const f = FORCE && FORCE.f ? FORCE.f : pick(FL),
                c = ap(W, f[3], f[4]),
                fr = FORCE && FORCE.free != null ? FORCE.free
                    : cfg.mode == 'free' || (cfg.mode == 'mix' && Math.random() < 0.4);
            if (fr)
                q = {
                    sub: `Écris la forme (kanji ou kana). Verbe : ${esc(v[3])}.`,
                    p: `${esc(v[0])} → <b>${esc(f[2])}</b>`, acc: c,
                    e: `${esc(f[1])} : ${cell(c)}<br>${esc(f[2])} : ${esc(rule(f))}`,
                };
            else {
                const d: any[] = [], seen = new Set([c[0]]);
                sh((FORCE ? F.filter(x => x[0] != 'Base') : FL).filter(x => x != f)).forEach(x => {
                    const y = ap(W, x[3], x[4]);
                    if (d.length < 3 && !seen.has(y[0])) {
                        seen.add(y[0]);
                        d.push(y);
                    }
                });
                q = {
                    sub: `Verbe : ${esc(v[3])}. Quelle est la bonne forme ?`, p: `${esc(v[0])} → <b>${esc(f[2])}</b>`,
                    o: [{h: cell(c), ok: 1}, ...d.map(y => ({h: cell(y)}))],
                    e: `${esc(f[1])} : ${cell(c)}<br>${esc(f[2])} : ${esc(rule(f))}`,
                };
            }
        } else if (t == 'group') {
            const g = grp(v);
            if (g == 3 || Math.random() < 0.55)
                q = {
                    sub: 'À quel groupe appartient ce verbe ?',
                    p: `<b>${esc(v[0])}</b> <span class="s">${v[0] != v[1] ? esc(v[1]) : ''} · ${esc(v[3])}</span>`,
                    o: [1, 2, 3].map(x => ({h: GN[x], ok: x == g})), fix: 1, e: `${GN[g]}. ${gx(v)}`,
                };
            else {
                const k = pick(['a', 'te']), c = ap(W, k, k == 'a' ? 'ない' : ''), d = sh(wr(W, k)).slice(0, 3);
                q = {
                    sub: `Verbe ${esc(v[0])} (${esc(v[3])}) — ${GN[g].toLowerCase()}. Bonne forme ?`,
                    p: `${k == 'a' ? 'Négatif neutre (〜ない)' : 'Forme en て'}`,
                    o: [{h: cell(c), ok: 1}, ...d.map((y: any) => ({h: cell(y)}))], e: `${esc(c[0])}. ${gx(v)}`,
                };
            }
        } else if (t == 'odd') {
            const A = pick([1, 2]), B = pick([1, 2, 3].filter(x => x != A)),
                G = (g: number, n: number) => {
                    const a = P.filter(x => grp(x) == g);
                    return a.length >= n ? a : V.filter(x => grp(x) == g);
                },
                as = sh(G(A, 3)).slice(0, 3), b = pick(G(B, 1));
            q = {
                sub: 'Un seul de ces verbes n’est pas du même groupe que les trois autres. Lequel ?', p: 'Trouve l’intrus',
                o: [...as.map(x => ({h: cell([x[0], x[1]])})), {h: cell([b[0], b[1]]), ok: 1}],
                e: `${cell([b[0], b[1]])} : ${GN[B]} ; les autres : ${GN[A]}.`,
            };
        } else if (t == 'regid') {
            const rs = rows(v).filter((r: any) => !/passif|させ/.test(r[0])), r = pick(rs), ci = pick([0, 1, 2]),
                c = r[2][ci],
                m = r[0].startsWith('Hon') ? 2 : r[0].startsWith('Hum') ? 3 : r[0] == 'Poli' ? 1 : 0,
                O = ['Familier ou neutre', 'Poli (丁寧語)', 'Honorifique : action de l’autre', 'Humble : mon action'];
            q = {
                sub: `Forme de ${esc(v[0])} (${COLS[ci].toLowerCase()}). Quel registre ?`, p: `<b>${cell(c)}</b>`,
                o: O.map((x, i) => ({h: x, ok: i == m})), fix: 1, e: `${esc(c[0])} = ${O[m]}`,
            };
        } else if (t == 'tone') {
            let u: any, rs: any;
            for (let k = 0; k < 40; k++) {
                u = pick(P);
                rs = rows(u);
                if (rs.some((x: any) => x[0].startsWith('Honorifique')) && rs.some((x: any) => x[0].startsWith('Humble 謙')))
                    break;
            }
            const H = rs.find((x: any) => x[0].startsWith('Honorifique 尊')) || rs.find((x: any) => x[0].startsWith('Honorifique')),
                U = rs.find((x: any) => x[0].startsWith('Humble 謙'));
            if (!H || !U) throw new Error('pas de registre spécial');
            const o = [
                    [rs[0][2][0], 'familier', `Entre amis : « ${u[3]} ».`],
                    [rs[2][2][0], 'poli', `À un inconnu, vous décrivez votre propre action : « ${u[3]} ».`],
                    [H[2][0], 'honorifique', `Votre client (ou supérieur) fait l’action : « ${u[3]} ». Vous lui parlez.`],
                    [U[2][0], 'humble', `Vous faites vous-même l’action « ${u[3]} » devant votre client.`],
                ],
                a = pick(o);
            q = {sub: 'Quelle forme (présent) convient ?', p: esc(a[2]), o: o.map(x => ({h: cell(x[0]), ok: x == a})),
                e: `Registre <b>${a[1]}</b> : ${cell(a[0])}.`, vv: u[0]};
        } else if (t == 'comp') {
            const cs = P.filter(sufOf), cands = cs.length >= 4 ? cs : V.filter(x => x[6] && x[4] == 0 && sufOf(x)),
                u = pick(cands), sf = sufOf(u), k = pick(['mean', 'build', 'find']),
                sk = u[0].slice(0, -sf[0].length), sff = u[1].slice(0, -sf[1].length), uc = cell([u[0], u[1]]);
            if (k == 'mean') {
                const o = [sf[2], ...sh([...new Set(SUF.map(x => x[2]))].filter(x => x != sf[2])).slice(0, 3)];
                q = {
                    sub: `${esc(u[3])}. Que signifie ou apporte le second élément ?`,
                    p: `${uc} <span class="s">= ${esc(sk)} + ${esc(sf[0])}</span>`,
                    o: o.map((x, i) => ({h: esc(x), ok: !i})), e: `${uc} = ${esc(sk)} (base en ます) + ${esc(sf[0])} : ${esc(sf[2])}`,
                };
            } else if (k == 'build') {
                const ks = KS(), d: string[][] = [];
                sh(SUF).forEach(x => {
                    if (d.length < 3 && x[0] != sf[0] && !ks.has(sk + x[0]) && !d.some(y => y[0] == sk + x[0]))
                        d.push([sk + x[0], sff + x[1]]);
                });
                q = {sub: `Quel composé de « ${esc(sk)} » signifie « ${esc(u[3])} » ?`, p: `${esc(sk)} + ?`,
                    o: [{h: uc, ok: 1}, ...d.map(x => ({h: cell(x)}))], e: `${uc} : ${esc(u[3])}`};
            } else {
                const ds = sh(cands.filter(x => x[3] != u[3])).slice(0, 3);
                q = {sub: 'Quel verbe composé correspond à ce sens ?', p: `« ${esc(u[3])} »`,
                    o: [{h: uc, ok: 1}, ...ds.map(x => ({h: cell([x[0], x[1]])}))], e: `${uc} : ${esc(u[3])}`};
            }
            q.vv = u[0];
        } else {
            if (!this.buf.length) this.buf.push(...sh(B2));
            const x = this.buf.shift();
            const th = t == 'theme', dv = vfind(x.dict), i0 = x.jp.indexOf(x.chunk),
                pre = esc(x.jp.slice(0, i0)), suf = esc(x.jp.slice(i0 + x.chunk.length)),
                acc = [x.chunk, x.ck].filter(Boolean), sens = x.sens || (dv ? dv[3] : ''),
                dkk = dv ? dv[1] : x.dkana, dk = dkk ? cell([x.dict, dkk]) : esc(x.dict),
                full = `${esc(x.jp)}<small>${esc(x.kana)}</small>${esc(x.fr)}<br>${esc(x.reg)} (${esc(x.ctx)}) : ${esc(x.note)}${x.why ? `<br><b>Pourquoi cette forme</b> : ${esc(x.why)}` : ''}`,
                j = x.fr.indexOf(x.frv), UL = '<u class="souligne">',
                frh = j >= 0 ? `${esc(x.fr.slice(0, j))}${UL}${esc(x.frv)}</u>${esc(x.fr.slice(j + x.frv.length))}` : esc(x.fr);
            if (th) {
                q = {
                    sub: 'Le verbe français souligné indique la forme (temps, voix, demande…) : écris le verbe japonais dans cette forme, kanji ou kana.',
                    p: `« ${frh} »<div class="s">${esc(x.ctx)}</div><div class="trou-ligne">${pre}<span class="trou">&nbsp;</span>${suf}</div><div class="s">Verbe : <b>${dk}</b> · ${esc(sens)}</div>`,
                    acc, e: `<b>${esc(x.chunk)}</b> = ${esc(x.forme)}<br>${full}`,
                };
                if (cfg.mode == 'qcm' && dv) {
                    const W2 = [x.dict, dv[1], dv[2]], ds: any[] = [], sn = new Set([x.chunk]);
                    sh(F).forEach(f => {
                        const c = ap(W2, f[3], f[4]);
                        if (ds.length < 3 && !sn.has(c[0])) {
                            sn.add(c[0]);
                            ds.push(c);
                        }
                    });
                    q.acc = null;
                    q.o = [{h: cell([x.chunk, x.ck || x.chunk]), ok: 1}, ...ds.map(c => ({h: cell(c)}))];
                }
            } else {
                q = {
                    sub: 'Écris en français le verbe souligné dans la bonne forme (temps, mode, voix, demande…).',
                    p: `<div>${pre}${UL}${esc(x.chunk)}</u>${suf}</div><div class="s">Verbe : <b>${dk}</b> · ${esc(sens)}</div>`,
                    acc: [x.frv], ai: 1, e: `<b>${esc(x.frv)}</b> = ${esc(x.forme)} (${esc(x.chunk)})<br>${full}`,
                };
                if (cfg.mode == 'qcm') {
                    const ds = sh(B2.filter((y: any) => y.frv && y.frv != x.frv)).slice(0, 3);
                    q.acc = null;
                    q.ai = 0;
                    q.o = [{h: esc(x.frv), ok: 1}, ...ds.map((y: any) => ({h: esc(y.frv)}))];
                }
            }
            q.ai = q.ai || 0;
        }
        q.t = t;
        q.v = q.vv || v[0];
        if (q.o && !q.fix) q.o = sh(q.o);
        return q as QuestionConj;
    }
}
