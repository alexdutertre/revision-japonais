import {Injectable, computed, effect, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {ApiService} from '../services/api';
import {AuthService} from '../services/auth';
import {DonneesAnki, ivMax, mettreAJour, etat as _etat} from '../moteur/anki';
import {shuf} from '../moteur/aleatoire';
import {F, MoteurConj, QuestionConj, REGLAGES_CONJ, ReglagesConj, SpecConj, TY, TypeConj, fkey} from './moteur-conj';
import {V} from './verbes';

export interface ReponseConj {
    q: QuestionConj;
    mine: string | null;
    ok: boolean;
}

export interface BilanForme {
    k: string;
    sw: number;
    sp: number;
    sc: number;
    qs: ReponseConj[];
    u: { g: number; iv: number; due: number };
}

export interface SeanceConj {
    anki: boolean;
    i: number;
    sc: number;
    hist: ReponseConj[];
    queue: SpecConj[] | null;
    q: QuestionConj | null;
    fini: boolean;
    bilan: BilanForme[] | null;
}

const ENREGISTREMENT_DIFFERE = 800;

/** Conjugaison : réglages, progression Anki (par forme verbale) et séance en cours. */
@Injectable({
    providedIn: 'root'
})
export class ConjugaisonService {
    readonly moteur = new MoteurConj();
    readonly pret = signal(false);
    readonly erreur = signal<string | null>(null);
    readonly version = signal(0);
    readonly seance = signal<SeanceConj | null>(null);
    /** Verbe affiché sur les fiches « Formes » et « Tons ». */
    readonly verbe = signal<any>(V[0]);
    anki: DonneesAnki = {};
    private chargePour: string | null = null;
    private minuteries = new Map<string, ReturnType<typeof setTimeout>>();

    readonly reglages = computed<ReglagesConj>(() => {
        this.version();
        return this.moteur.reglages;
    });

    constructor(private api: ApiService, auth: AuthService) {
        effect(() => {
            const id = auth.utilisateurId();
            if (id && id !== this.chargePour) {
                this.chargePour = id;
                this.charger();
            } else if (!id) {
                this.chargePour = null;
                this.pret.set(false);
                this.seance.set(null);
            }
        });
    }

    async charger(): Promise<void> {
        this.pret.set(false);
        try {
            const p = await firstValueFrom(this.api.progression());
            const r = (p['conj_reglages'] ?? {}) as Partial<ReglagesConj>;
            this.moteur.reglages = {...structuredClone(REGLAGES_CONJ), ...r};
            this.moteur.reglages.ty = this.moteur.reglages.ty.filter(t => t in TY);
            this.anki = (p['conj_anki'] ?? {}) as DonneesAnki;
            this.version.update(v => v + 1);
            this.pret.set(true);
        } catch {
            this.erreur.set('Impossible de charger tes données. Vérifie ta connexion puis recharge la page.');
        }
    }

    modifierReglages(modif: (r: ReglagesConj) => void): void {
        modif(this.moteur.reglages);
        this.version.update(v => v + 1);
        this.enregistrer('conj_reglages', () => this.moteur.reglages);
    }

    basculer(cle: 'g' | 'lv' | 'fam' | 'ty', valeur: number | string): void {
        this.modifierReglages(r => {
            const a = r[cle] as (number | string)[];
            const n = a.includes(valeur) ? a.filter(x => x !== valeur) : [...a, valeur];
            (r[cle] as (number | string)[]) = n.length ? n : [valeur];
        });
    }

    private enregistrer(cle: string, valeur: () => unknown): void {
        clearTimeout(this.minuteries.get(cle));
        this.minuteries.set(cle, setTimeout(() => {
            this.minuteries.delete(cle);
            this.api.enregistrerProgression(cle, valeur()).subscribe({error: () => undefined});
        }, ENREGISTREMENT_DIFFERE));
    }

    // ---- Anki ----

    etatAnki() {
        this.version();
        const cles = this.moteur.clesAnki().map(n => ({n}));
        const e = _etat(this.anki, cles as any);
        return {aRevoir: e.aRevoir.map(x => x.n), nouvelles: e.nouvelles.map(x => x.n), vues: e.vues.map(x => x.n)};
    }

    /** false : moins de 4 verbes, ou rien à revoir. */
    demarrerAnki(quandMeme = false): 'ok' | 'verbes' | 'rien' {
        if (this.moteur.pool().length < 4) return 'verbes';
        const r = this.moteur.reglages, s = this.etatAnki();
        const parDate = (a: string, b: string) => this.anki[a].due - this.anki[b].due;
        let choix = s.aRevoir.sort(parDate).slice(0, r.am || 10).concat(shuf(s.nouvelles).slice(0, r.an || 5));
        if (!choix.length && quandMeme) choix = s.vues.sort(parDate).slice(0, r.am || 10);
        if (!choix.length) return 'rien';
        const base = choix.flatMap(k => this.moteur.specifications(k));
        let meilleure = base, bc = 1e9;
        for (let a = 0; a < 40 && bc > 0; a++) {
            const reste = shuf(base), out: SpecConj[] = [];
            while (reste.length) {
                let i = reste.findIndex(x => !out.length || x.key !== out[out.length - 1].key);
                if (i < 0) i = 0;
                out.push(reste.splice(i, 1)[0]);
            }
            let c = 0;
            for (let i = 1; i < out.length; i++) if (out[i].key === out[i - 1].key) c++;
            if (c < bc) {
                bc = c;
                meilleure = out;
            }
        }
        this.seance.set({anki: true, i: 0, sc: 0, hist: [], queue: meilleure, fini: false, bilan: null,
            q: this.moteur.construireSpec(meilleure[0])});
        return 'ok';
    }

    demarrer(): void {
        this.seance.set({anki: false, i: 0, sc: 0, hist: [], queue: null, fini: false, bilan: null,
            q: this.moteur.construire()});
    }

    total(): number {
        const s = this.seance();
        return s?.queue ? s.queue.length : this.moteur.reglages.n;
    }

    infini(): boolean {
        return !this.seance()?.queue && !!this.moteur.reglages.inf;
    }

    derniere(): boolean {
        const s = this.seance();
        return !!s && !this.infini() && s.i + 1 >= this.total();
    }

    repondre(ok: boolean, mine: string | null): void {
        const s = this.seance();
        if (!s?.q) return;
        this.seance.set({...s, sc: s.sc + (ok ? 1 : 0), hist: [...s.hist, {q: s.q, mine, ok}]});
    }

    suivant(): void {
        const s = this.seance();
        if (!s) return;
        const i = s.i + 1;
        if ((s.queue && i >= s.queue.length) || (!s.queue && !this.infini() && i >= this.moteur.reglages.n)) {
            this.terminer();
            return;
        }
        this.seance.set({...s, i, q: s.queue ? this.moteur.construireSpec(s.queue[i]) : this.moteur.construire()});
    }

    terminer(): void {
        const s = this.seance();
        if (!s || s.fini) return;
        let bilan: BilanForme[] | null = null;
        if (s.anki) {
            const par: Record<string, { k: string; sw: number; sp: number; qs: ReponseConj[] }> = {};
            for (const r of s.hist) {
                const k = r.q.key!, w = r.q.w || 1, b = par[k] || (par[k] = {k, sw: 0, sp: 0, qs: []});
                b.sw += w;
                b.sp += r.ok ? w : 0;
                b.qs.push(r);
            }
            bilan = Object.values(par).map(b => {
                const sc = b.sp / b.sw;
                return {...b, sc, u: mettreAJour(this.anki, b.k, sc, Date.now(), ivMax(this.moteur.reglages.ix))};
            }).sort((a, b) => a.sc - b.sc);
            if (bilan.length) {
                this.enregistrer('conj_anki', () => this.anki);
                this.version.update(v => v + 1);
            }
        }
        this.seance.set({...s, fini: true, bilan});
    }

    reinitialiserAnki(): void {
        this.anki = {};
        this.version.update(v => v + 1);
        this.enregistrer('conj_anki', () => this.anki);
    }

    formesSuivies(): string[] {
        return Object.keys(this.anki).filter(k => F.some(x => fkey(x) == k));
    }
}

export type {TypeConj};
