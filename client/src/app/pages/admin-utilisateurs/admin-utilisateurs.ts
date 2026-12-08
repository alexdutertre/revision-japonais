import {Component, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {AdminService} from '../../services/admin';
import {AuthService} from '../../services/auth';
import {Utilisateur} from '../../entities/utilisateur';

function message(err: unknown, parDefaut: string): string {
    const detail = err instanceof HttpErrorResponse ? err.error?.detail : null;
    return typeof detail === 'string' ? detail : parDefaut;
}

@Component({
    selector: 'app-admin-utilisateurs',
    imports: [FormsModule, RouterLink, RouterLinkActive],
    templateUrl: './admin-utilisateurs.html',
    styleUrl: './admin-utilisateurs.scss'
})
export class AdminUtilisateurs {
    readonly utilisateurs = signal<Utilisateur[]>([]);
    readonly erreurListe = signal<string | null>(null);
    readonly succes = signal<string | null>(null);

    // Création d'un compte
    nom = '';
    email = '';
    motDePasse = '';
    admin = false;
    readonly enCours = signal(false);
    readonly erreur = signal<string | null>(null);

    // Réinitialisation du mot de passe (un compte à la fois)
    readonly reinitialisation = signal<string | null>(null);
    nouveauMotDePasse = '';

    constructor(private adminService: AdminService, protected auth: AuthService) {
        this.charger();
    }

    private charger() {
        this.adminService.listerUtilisateurs().subscribe({
            next: liste => this.utilisateurs.set(liste),
            error: () => this.erreurListe.set('Impossible de charger les utilisateurs.')
        });
    }

    estMoi(utilisateur: Utilisateur): boolean {
        return utilisateur.id === this.auth.utilisateurId();
    }

    creer() {
        this.erreur.set(null);
        this.succes.set(null);
        const nom = this.nom.trim();
        if (nom.length < 2) {
            this.erreur.set('Le nom doit faire au moins 2 caractères.');
            return;
        }
        if (this.motDePasse.length < 8) {
            this.erreur.set('Le mot de passe doit faire au moins 8 caractères.');
            return;
        }
        this.enCours.set(true);
        this.adminService.creerUtilisateur({
            nom, email: this.email.trim() || null, mot_de_passe: this.motDePasse, admin: this.admin
        }).subscribe({
            next: utilisateur => {
                this.enCours.set(false);
                this.succes.set(`Compte « ${utilisateur.nom} » créé. Transmets-lui son mot de passe : `
                    + 'il pourra le changer depuis « Changer le mot de passe ».');
                this.nom = this.email = this.motDePasse = '';
                this.admin = false;
                this.charger();
            },
            error: (err: unknown) => {
                this.enCours.set(false);
                this.erreur.set(message(err, 'La création a échoué, réessaie plus tard.'));
            }
        });
    }

    basculerAdmin(utilisateur: Utilisateur) {
        const devientAdmin = !utilisateur.admin;
        if (!confirm(devientAdmin
            ? `Donner les droits d'administration à « ${utilisateur.nom} » ?`
            : `Retirer les droits d'administration à « ${utilisateur.nom} » ?`)) {
            return;
        }
        this.succes.set(null);
        this.erreurListe.set(null);
        this.adminService.modifierUtilisateur(utilisateur.id, {admin: devientAdmin}).subscribe({
            next: () => this.charger(),
            error: (err: unknown) => this.erreurListe.set(message(err, 'La modification a échoué.'))
        });
    }

    ouvrirReinitialisation(utilisateur: Utilisateur) {
        this.reinitialisation.set(utilisateur.id);
        this.nouveauMotDePasse = '';
        this.erreurListe.set(null);
        this.succes.set(null);
    }

    reinitialiser(utilisateur: Utilisateur) {
        if (this.nouveauMotDePasse.length < 8) {
            this.erreurListe.set('Le mot de passe doit faire au moins 8 caractères.');
            return;
        }
        this.adminService.modifierUtilisateur(utilisateur.id, {mot_de_passe: this.nouveauMotDePasse})
            .subscribe({
                next: () => {
                    this.reinitialisation.set(null);
                    this.erreurListe.set(null);
                    this.succes.set(`Mot de passe de « ${utilisateur.nom} » réinitialisé. `
                        + 'Ses sessions ouvertes ont été fermées.');
                },
                error: (err: unknown) =>
                    this.erreurListe.set(message(err, 'La réinitialisation a échoué.'))
            });
    }

    supprimer(utilisateur: Utilisateur) {
        if (!confirm(`Supprimer le compte « ${utilisateur.nom} » ?\n\n`
            + 'Sa progression sera perdue.')) {
            return;
        }
        this.succes.set(null);
        this.erreurListe.set(null);
        this.adminService.supprimerUtilisateur(utilisateur.id).subscribe({
            next: () => {
                this.succes.set(`Compte « ${utilisateur.nom} » supprimé.`);
                this.charger();
            },
            error: (err: unknown) => this.erreurListe.set(message(err, 'La suppression a échoué.'))
        });
    }
}
