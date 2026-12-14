import {Injectable, computed, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {Observable, map, tap} from 'rxjs';
import {environment} from '../../environments/environment';
import {Session, Utilisateur} from '../entities/utilisateur';
import {oublierAbonnementLocal} from './notifications';

const CLE_STOCKAGE = 'japonais.session';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private baseUrl = environment.apiUrl;
    private readonly session = signal<Session | null>(this.lireSession());

    readonly utilisateur = computed<Utilisateur | null>(() => this.session()?.utilisateur ?? null);
    /** Ne change qu'en cas de changement de compte (pas au rechargement du profil). */
    readonly utilisateurId = computed(() => this.session()?.utilisateur.id ?? null);
    readonly connecte = computed(() => this.session() !== null);
    readonly admin = computed(() => this.session()?.utilisateur.admin === true);

    constructor(private http: HttpClient, private router: Router) {
    }

    get jeton(): string | null {
        return this.session()?.jeton ?? null;
    }

    /**
     * Recharge le profil depuis le serveur (ex. droit admin accordé depuis).
     * À appeler hors du constructeur : l'intercepteur dépend de ce service.
     */
    rafraichirProfil(): void {
        if (!this.jeton) {
            return;
        }
        this.http.get<Utilisateur>(`${this.baseUrl}/auth/moi`).subscribe({
            next: utilisateur => {
                const session = this.session();
                if (session) {
                    this.ouvrirSession({...session, utilisateur});
                }
            },
            error: () => undefined  // 401 : géré par l'intercepteur
        });
    }

    connexion(nom: string, motDePasse: string): Observable<void> {
        return this.http.post<Session>(`${this.baseUrl}/auth/connexion`,
            {nom, mot_de_passe: motDePasse}
        ).pipe(tap(s => this.ouvrirSession(s)), map(() => undefined));
    }

    /** Les autres appareils connectés à ce compte sont déconnectés. */
    changerMotDePasse(ancien: string, nouveau: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/auth/mot-de-passe`, {ancien, nouveau});
    }

    /** Déconnexion volontaire : invalide le jeton côté serveur. */
    deconnexion(): void {
        const jeton = this.jeton;
        if (jeton) {
            this.http.post(`${this.baseUrl}/auth/deconnexion`, null,
                {headers: {Authorization: `Bearer ${jeton}`}}
            ).subscribe({error: () => undefined});
        }
        this.fermerSession();
    }

    /** Jeton refusé par le serveur (expiré, révoqué...) : retour à la connexion. */
    sessionExpiree(): void {
        this.fermerSession(this.router.url);
    }

    private ouvrirSession(session: Session): void {
        localStorage.setItem(CLE_STOCKAGE, JSON.stringify(session));
        this.session.set(session);
    }

    private fermerSession(retour?: string): void {
        localStorage.removeItem(CLE_STOCKAGE);
        // Plus de rappels sur cet appareil (le serveur a oublié son abonnement avec
        // le jeton) : le prochain utilisateur connecté ici ne recevra pas ceux d'un autre.
        oublierAbonnementLocal();
        this.session.set(null);
        const queryParams = retour && retour !== '/' && !retour.startsWith('/login')
            ? {retour} : {};
        this.router.navigate(['/login'], {queryParams});
    }

    private lireSession(): Session | null {
        try {
            const brut = localStorage.getItem(CLE_STOCKAGE);
            return brut ? JSON.parse(brut) as Session : null;
        } catch {
            return null;
        }
    }
}
