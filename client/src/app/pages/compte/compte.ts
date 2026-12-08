import {Component, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {AuthService} from '../../services/auth';

@Component({
    selector: 'app-compte',
    imports: [FormsModule],
    templateUrl: './compte.html'
})
export class Compte {
    readonly enCours = signal(false);
    readonly erreur = signal<string | null>(null);
    readonly succes = signal<string | null>(null);

    ancien = '';
    nouveau = '';
    confirmation = '';

    constructor(protected auth: AuthService) {
    }

    valider() {
        this.erreur.set(null);
        this.succes.set(null);
        if (!this.ancien || !this.nouveau) {
            this.erreur.set('Renseigne ton mot de passe actuel et le nouveau.');
            return;
        }
        if (this.nouveau.length < 8) {
            this.erreur.set('Le nouveau mot de passe doit faire au moins 8 caractères.');
            return;
        }
        if (this.nouveau !== this.confirmation) {
            this.erreur.set('Les deux nouveaux mots de passe ne correspondent pas.');
            return;
        }

        this.enCours.set(true);
        this.auth.changerMotDePasse(this.ancien, this.nouveau).subscribe({
            next: () => {
                this.enCours.set(false);
                this.ancien = this.nouveau = this.confirmation = '';
                this.succes.set('Mot de passe modifié. Tes autres appareils ont été déconnectés.');
            },
            error: (err: unknown) => {
                this.enCours.set(false);
                const detail = err instanceof HttpErrorResponse ? err.error?.detail : null;
                this.erreur.set(err instanceof HttpErrorResponse && err.status === 429
                    ? 'Trop de tentatives : patiente une minute avant de réessayer.'
                    : typeof detail === 'string'
                        ? detail
                        : 'Le changement a échoué, réessaie plus tard.');
            }
        });
    }
}
