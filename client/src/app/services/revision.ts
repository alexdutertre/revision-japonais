import {Injectable, computed, effect, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {ApiService} from './api';
import {AuthService} from './auth';
import {
    A_TRADUIRE, Moteur, Notion, Question, REGLAGES_DEFAUT, Reglages, Specification, TOUS_LES_TYPES
} from '../moteur/moteur';
import {BilanNotion, DonneesAnki, Reponse, bilanSeance, choisirNotions, etat, fileDeQuestions, ivMax} from '../moteur/anki';

export interface Seance {
    anki: boolean;
    i: number;
    sc: number;
    hist: Reponse[];
    queue: Specification[] | null;
    q: Question | null;
    fini: boolean;
    bilan: BilanNotion[] | null;
}

const ENREGISTREMENT_DIFFERE = 800;  // ms

/**
 * État de l'application de révision : moteur de questions, réglages et
 * progression de l'utilisateur (gardés sur le serveur), séance en cours.
 */
@Injectable({
    providedIn: 'root'
})
export class RevisionService {
    readonly moteur = new Moteur();
    readonly pret = signal(false);
    readonly erreur = signal<string | null>(null);
    /** Incrémenté à chaque changement des réglages ou de la progression (pour l'affichage). */
    readonly version = signal(0);
    readonly seance = signal<Seance | null>(null);
    readonly chargement = signal(false);

    anki: DonneesAnki = {};
    private chargePour: string | null = null;
    private minuteries = new Map<string, ReturnType<typeof setTimeout>>();

    readonly reglages = computed<Reglages>(() => {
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

    /** Réglages, progression et notions importées de l'utilisateur connecté. */
    async charger(): Promise<void> {
        this.pret.set(false);
        this.erreur.set(null);
        try {
            const [progression, notions, service] = await Promise.all([
                firstValueFrom(this.api.progression()),
                firstValueFrom(this.api.notions()),
                firstValueFrom(this.api.serviceDeTraduction()),
            ]);
            const r = (progression['reglages'] ?? {}) as Partial<Reglages>;
            this.moteur.reglages = {...structuredClone(REGLAGES_DEFAUT), ...r};
            this.moteur.reglages.ty = this.moteur.reglages.ty.filter(t => TOUS_LES_TYPES.includes(t));
            this.moteur.vus = Array.isArray(progression['vus']) ? progression['vus'] as string[] : [];
            this.anki = (progression['anki'] ?? {}) as DonneesAnki;
            this.moteur.traductionDisponible = !!service;
            this.moteur.definirImportees(notions);
            this.version.update(v => v + 1);
            this.pret.set(true);
        } catch {
            this.erreur.set('Impossible de charger tes données. Vérifie ta connexion puis recharge la page.');
        }
    }

    // ---- Réglages ----

    modifierReglages(modif: (r: Reglages) => void): void {
        modif(this.moteur.reglages);
        this.version.update(v => v + 1);
        this.enregistrer('reglages', () => this.moteur.reglages);
    }

    basculer<K extends 'lv' | 'ty'>(cle: K, valeur: Reglages[K][number]): void {
        this.modifierReglages(r => {
            const liste = r[cle] as string[];
            const nouvelle = liste.includes(valeur) ? liste.filter(x => x !== valeur) : [...liste, valeur];
            (r[cle] as string[]) = cle === 'lv' && !nouvelle.length ? [valeur] : nouvelle;
        });
    }

    /** Enregistrement différé : plusieurs changements rapprochés = un seul envoi. */
    private enregistrer(cle: string, valeur: () => unknown): void {
        clearTimeout(this.minuteries.get(cle));
        this.minuteries.set(cle, setTimeout(() => {
            this.minuteries.delete(cle);
            this.api.enregistrerProgression(cle, valeur()).subscribe({error: () => undefined});
        }, ENREGISTREMENT_DIFFERE));
    }

    // ---- Séances ----

    etatAnki() {
        this.version();
        return etat(this.anki, this.moteur.actives());
    }

    /** Nouvelle série (la première question se prépare en arrière-plan). */
    demarrer(): void {
        this.seance.set({anki: false, i: 0, sc: 0, hist: [], queue: null, q: null, fini: false, bilan: null});
        void this.preparerQuestion();
    }

    /** Séance Anki ; false s'il n'y a rien à revoir. */
    demarrerAnki(quandMeme = false): boolean {
        const r = this.moteur.reglages;
        const notions = choisirNotions(this.anki, this.moteur.actives(), r.an || 5, r.am || 10, quandMeme);
        if (!notions.length) {
            return false;
        }
        const queue = fileDeQuestions(notions.flatMap(t => this.moteur.specifications(t)));
        this.seance.set({anki: true, i: 0, sc: 0, hist: [], queue, q: null, fini: false, bilan: null});
        void this.preparerQuestion();
        return true;
    }

    total(): number {
        const s = this.seance();
        return s?.queue ? s.queue.length : this.moteur.reglages.n;
    }

    infini(): boolean {
        const s = this.seance();
        return !s?.queue && !!this.moteur.reglages.inf;
    }

    derniere(): boolean {
        const s = this.seance();
        return !!s && !this.infini() && s.i + 1 >= this.total();
    }

    /** Enregistre la réponse à la question en cours. */
    repondre(ok: boolean, mine: string | null, pts?: number): void {
        const s = this.seance();
        if (!s?.q) {
            return;
        }
        const points = pts ?? (ok ? 1 : 0);
        this.seance.set({...s, sc: s.sc + points, hist: [...s.hist, {q: s.q, mine, ok, pts: points}]});
    }

    async suivant(): Promise<void> {
        const s = this.seance();
        if (!s) {
            return;
        }
        const i = s.i + 1;
        if ((s.queue && i >= s.queue.length) || (!s.queue && !this.infini() && i >= this.moteur.reglages.n)) {
            this.terminer();
            return;
        }
        this.seance.set({...s, i, q: null});
        await this.preparerQuestion();
    }

    terminer(): void {
        const s = this.seance();
        if (!s || s.fini) {
            return;
        }
        let bilan: BilanNotion[] | null = null;
        if (s.anki) {
            bilan = bilanSeance(this.anki, s.hist, ivMax(this.moteur.reglages.ix));
            if (bilan.length) {
                this.enregistrer('anki', () => this.anki);
                this.version.update(v => v + 1);
            }
        }
        this.seance.set({...s, fini: true, bilan});
    }

    reinitialiserAnki(): void {
        this.anki = {};
        this.version.update(v => v + 1);
        this.enregistrer('anki', () => this.anki);
    }

    notionsVues(): { n: string; t: Notion }[] {
        const pool = this.moteur.actives();
        return Object.keys(this.anki).map(n => ({n, t: pool.find(t => t.n === n)!})).filter(x => x.t);
    }

    private async preparerQuestion(): Promise<void> {
        const s = this.seance()!;
        this.chargement.set(true);
        let q = s.queue ? this.moteur.construireSpec(s.queue[s.i]) : this.moteur.construire();
        if (!s.queue) {
            this.enregistrer('vus', () => this.moteur.vus);
        }
        q = await this.traduire(q);
        this.chargement.set(false);
        const courante = this.seance();
        if (courante && courante.i === s.i) {
            this.seance.set({...courante, q});
        }
    }

    /** Remplace les traductions manquantes (phrases générées des notions importées). */
    private async traduire(q: Question): Promise<Question> {
        const textes = new Set<string>();
        const visiter = (x: unknown) => {
            if (typeof x === 'string' && x.startsWith(A_TRADUIRE)) textes.add(x.slice(1));
        };
        [q.p, q.ans, ...q.opts, ...(q.ex ?? [])].forEach(visiter);
        if (!textes.size) {
            return q;
        }
        try {
            const liste = [...textes];
            const trad = await firstValueFrom(this.api.traduire(liste));
            liste.forEach((ja, k) => this.moteur.traductions.set(ja, trad[k]));
        } catch {
            this.moteur.traductionDisponible = false;   // on s'en tient aux exemples des fiches
        }
        const remplacer = (x: string) => x.startsWith(A_TRADUIRE)
            ? this.moteur.traductions.get(x.slice(1)) ?? '(traduction indisponible)' : x;
        return {
            ...q, p: remplacer(q.p), ans: remplacer(q.ans), opts: q.opts.map(remplacer),
            ex: q.ex ? q.ex.map(x => (x === undefined ? x : remplacer(x))) as Question['ex'] : null
        };
    }
}
