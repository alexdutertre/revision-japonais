import {Injectable, effect, signal} from '@angular/core';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiService} from './api';
import {AuthService} from './auth';

const ENREGISTREMENT_DIFFERE = 800;   // ms : plusieurs changements rapprochés = un seul envoi
const NOUVEL_ESSAI = 15_000;          // ms entre deux essais après un échec

/**
 * Enregistrement de la progression sur le serveur (grammaire et conjugaison).
 *
 * Une donnée modifiée reste « à envoyer » tant que le serveur ne l'a pas reçue :
 * en cas d'échec (pas de réseau), elle est renvoyée toutes les 15 s, au retour
 * du réseau et au retour dans l'application, et un bandeau prévient
 * l'utilisateur. Quand l'application passe en arrière-plan, tout ce qui
 * attend est envoyé sans délai.
 */
@Injectable({
    providedIn: 'root'
})
export class SauvegardeService {
    /** Au moins un envoi a échoué et n'a pas encore réussi depuis. */
    readonly echec = signal(false);

    /** Données à envoyer : clé → lecture de la valeur à jour. */
    private aEnvoyer = new Map<string, () => unknown>();
    /** Numéro du dernier changement de chaque clé (une réponse ancienne ne vaut pas pour un changement récent). */
    private changements = new Map<string, number>();
    private differes = new Map<string, ReturnType<typeof setTimeout>>();
    private essai: ReturnType<typeof setTimeout> | undefined;
    private enCours = new Set<string>();
    private aRelancer = new Set<string>();
    /** Change à chaque changement de compte : les réponses arrivées après sont ignorées. */
    private generation = 0;

    constructor(private api: ApiService, auth: AuthService) {
        // Changement de compte : rien de l'ancien compte ne doit partir avec le nouveau jeton.
        effect(() => {
            auth.utilisateurId();
            this.oublier();
        });
        document.addEventListener('visibilitychange', () => this.toutEnvoyer());
        window.addEventListener('online', () => this.toutEnvoyer());
    }

    /** Des modifications de ces clés ne sont pas encore reçues par le serveur. */
    enAttente(cles: string[]): boolean {
        return cles.some(k => this.aEnvoyer.has(k));
    }

    /** Enregistre la clé après un court délai. */
    enregistrer(cle: string, valeur: () => unknown): void {
        this.aEnvoyer.set(cle, valeur);
        this.changements.set(cle, (this.changements.get(cle) ?? 0) + 1);
        clearTimeout(this.differes.get(cle));
        this.differes.set(cle, setTimeout(() => this.envoyer(cle), ENREGISTREMENT_DIFFERE));
    }

    /** Envoie tout de suite tout ce qui attend. */
    toutEnvoyer(): void {
        for (const cle of this.aEnvoyer.keys()) {
            this.envoyer(cle);
        }
    }

    private envoyer(cle: string): void {
        clearTimeout(this.differes.get(cle));
        this.differes.delete(cle);
        const valeur = this.aEnvoyer.get(cle);
        if (!valeur) {
            return;
        }
        if (this.enCours.has(cle)) {
            // Un seul envoi à la fois par clé : un envoi ancien ne doit pas arriver après un récent
            this.aRelancer.add(cle);
            return;
        }
        const numero = this.changements.get(cle), generation = this.generation;
        this.enCours.add(cle);
        this.api.enregistrerProgression(cle, valeur()).subscribe({
            next: () => {
                if (generation !== this.generation) return;
                this.enCours.delete(cle);
                if (this.changements.get(cle) === numero) {
                    this.aEnvoyer.delete(cle);
                }
                if (this.aRelancer.delete(cle)) {
                    this.envoyer(cle);
                }
                if (!this.aEnvoyer.size) {
                    clearTimeout(this.essai);
                    this.essai = undefined;
                    this.echec.set(false);
                }
            },
            error: (err: unknown) => {
                if (generation !== this.generation) return;
                this.enCours.delete(cle);
                this.aRelancer.delete(cle);
                if (err instanceof HttpErrorResponse && [401, 404, 413].includes(err.status)) {
                    // Session expirée (l'intercepteur ramène à la connexion), ou donnée refusée :
                    // la renvoyer telle quelle ne servirait à rien.
                    this.aEnvoyer.delete(cle);
                    return;
                }
                this.echec.set(true);
                this.essai ??= setTimeout(() => {
                    this.essai = undefined;
                    this.toutEnvoyer();
                }, NOUVEL_ESSAI);
            }
        });
    }

    private oublier(): void {
        this.generation++;
        this.enCours.clear();
        this.aRelancer.clear();
        this.differes.forEach(t => clearTimeout(t));
        this.differes.clear();
        clearTimeout(this.essai);
        this.essai = undefined;
        this.aEnvoyer.clear();
        this.echec.set(false);
    }
}
