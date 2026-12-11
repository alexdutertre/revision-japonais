import {Injectable, computed, effect, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {SauvegardeService} from './sauvegarde';
import {ApiService} from './api';
import {AuthService} from './auth';
import {
    Moteur, Notion, Question, REGLAGES_DEFAUT, Reglages, Specification, TOUS_LES_TYPES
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

/** Clés de progression de ce service (voir server/api/v1/progression.py). */
const CLES = ['reglages', 'anki', 'vus'];
/** Relecture de la progression au retour dans l'application : au plus une fois par minute. */
const RELECTURE_MIN = 60_000;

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

    anki: DonneesAnki = {};
    private chargePour: string | null = null;
    private chargeLe = 0;

    readonly reglages = computed<Reglages>(() => {
        this.version();
        return this.moteur.reglages;
    });

    constructor(private api: ApiService, private sauvegarde: SauvegardeService, auth: AuthService) {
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
        document.addEventListener('visibilitychange', () => this.rafraichir());
    }

    /** Réglages, progression et notions importées de l'utilisateur connecté. */
    async charger(silencieux = false): Promise<void> {
        if (!silencieux) {
            this.pret.set(false);
            this.erreur.set(null);
        }
        this.chargeLe = Date.now();
        try {
            const [progression, notions] = await Promise.all([
                firstValueFrom(this.api.progression()),
                firstValueFrom(this.api.notions()),
            ]);
            if (silencieux && (this.sauvegarde.enAttente(CLES) || this.seanceEnCours())) {
                return;  // modifié ici pendant la relecture : on garde la version locale
            }
            const r = (progression['reglages'] ?? {}) as Partial<Reglages>;
            this.moteur.reglages = {...structuredClone(REGLAGES_DEFAUT), ...r};
            this.moteur.reglages.ty = this.moteur.reglages.ty.filter(t => TOUS_LES_TYPES.includes(t));
            this.moteur.vus = Array.isArray(progression['vus']) ? progression['vus'] as string[] : [];
            this.anki = (progression['anki'] ?? {}) as DonneesAnki;
            this.moteur.definirImportees(notions);
            this.version.update(v => v + 1);
            this.pret.set(true);
        } catch {
            if (silencieux) return;  // on garde les données déjà chargées
            this.erreur.set('Impossible de charger tes données. Vérifie ta connexion puis recharge la page.');
        }
    }

    /**
     * Retour dans l'application (installée, elle reste ouverte des jours) : la
     * progression est relue, car elle a pu avancer sur un autre appareil. Pas
     * pendant une séance, ni si des modifications d'ici attendent encore d'être
     * envoyées (elles sont plus récentes que celles du serveur).
     */
    private rafraichir(): void {
        if (document.visibilityState !== 'visible' || !this.chargePour || !this.pret()
            || this.seanceEnCours() || this.sauvegarde.enAttente(CLES)
            || Date.now() - this.chargeLe < RELECTURE_MIN) {
            return;
        }
        this.charger(true);
    }

    private seanceEnCours(): boolean {
        const s = this.seance();
        return !!s && !s.fini;
    }

    // ---- Réglages ----

    modifierReglages(modif: (r: Reglages) => void): void {
        modif(this.moteur.reglages);
        this.version.update(v => v + 1);
        this.sauvegarde.enregistrer('reglages', () => this.moteur.reglages);
    }

    basculer<K extends 'lv' | 'ty'>(cle: K, valeur: Reglages[K][number]): void {
        this.modifierReglages(r => {
            const liste = r[cle] as string[];
            const nouvelle = liste.includes(valeur) ? liste.filter(x => x !== valeur) : [...liste, valeur];
            (r[cle] as string[]) = cle === 'lv' && !nouvelle.length ? [valeur] : nouvelle;
        });
    }

    // ---- Séances ----

    etatAnki() {
        this.version();
        return etat(this.anki, this.moteur.actives());
    }

    /** Nouvelle série (la première question se prépare en arrière-plan). */
    demarrer(): void {
        this.seance.set({anki: false, i: 0, sc: 0, hist: [], queue: null, q: null, fini: false, bilan: null});
        this.preparerQuestion();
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
        this.preparerQuestion();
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

    suivant(): void {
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
        this.preparerQuestion();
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
                this.sauvegarde.enregistrer('anki', () => this.anki);
                this.version.update(v => v + 1);
            }
        }
        this.seance.set({...s, fini: true, bilan});
    }

    reinitialiserAnki(): void {
        this.anki = {};
        this.version.update(v => v + 1);
        this.sauvegarde.enregistrer('anki', () => this.anki);
    }

    notionsVues(): { n: string; t: Notion }[] {
        const pool = this.moteur.actives();
        return Object.keys(this.anki).map(n => ({n, t: pool.find(t => t.n === n)!})).filter(x => x.t);
    }

    private preparerQuestion(): void {
        const s = this.seance()!;
        const q = s.queue ? this.moteur.construireSpec(s.queue[s.i]) : this.moteur.construire();
        if (!s.queue) {
            this.sauvegarde.enregistrer('vus', () => this.moteur.vus);
        }
        this.seance.set({...s, q});
    }
}
