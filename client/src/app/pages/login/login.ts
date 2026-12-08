import {Component, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthService} from '../../services/auth';

@Component({
    selector: 'app-login',
    imports: [FormsModule],
    templateUrl: './login.html',
    styles: ['.logo { font-size: 40px; color: var(--ac); font-weight: 700; margin: 30px 0 0; }']
})
export class Login {
    readonly erreur = signal<string | null>(null);
    readonly enCours = signal(false);

    nom = '';
    motDePasse = '';

    constructor(private auth: AuthService,
                private router: Router,
                private route: ActivatedRoute) {
    }

    valider() {
        this.erreur.set(null);
        const nom = this.nom.trim();
        if (!nom || !this.motDePasse) {
            this.erreur.set('Renseigne ton nom et ton mot de passe.');
            return;
        }

        this.enCours.set(true);
        this.auth.connexion(nom, this.motDePasse).subscribe({
            next: () => {
                this.enCours.set(false);
                const retour = this.route.snapshot.queryParamMap.get('retour');
                // N'accepte qu'un chemin interne (pas d'URL externe)
                const cible = retour && retour.startsWith('/') && !retour.startsWith('//')
                    ? retour : '/';
                this.router.navigateByUrl(cible);
            },
            error: (err: unknown) => {
                this.enCours.set(false);
                this.erreur.set(this.messageErreur(err));
            }
        });
    }

    private messageErreur(err: unknown): string {
        if (!(err instanceof HttpErrorResponse) || err.status === 0) {
            return 'Serveur injoignable, réessaie plus tard.';
        }
        const detail = err.error?.detail;
        if (err.status === 401) {
            return 'Nom ou mot de passe incorrect.';
        }
        if (err.status === 429) {
            return 'Trop de tentatives : patiente une minute avant de réessayer.';
        }
        if (typeof detail === 'string') {
            return detail;
        }
        return 'Une erreur est survenue, réessaie plus tard.';
    }
}
