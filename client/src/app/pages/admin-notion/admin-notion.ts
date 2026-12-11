import {Component, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {AdminService} from '../../services/admin';
import {RevisionService} from '../../services/revision';
import {NotionImportee} from '../../moteur/moteur';
import {messageErreur} from '../admin-notions/admin-notions';

@Component({
    selector: 'app-admin-notion',
    imports: [FormsModule, RouterLink],
    templateUrl: './admin-notion.html',
    styleUrl: './admin-notion.scss'
})
export class AdminNotion {
    readonly niveaux = ['N5', 'N4', 'N3', 'N2', 'N1'];
    readonly notion = signal<NotionImportee | null>(null);
    readonly erreur = signal<string | null>(null);
    readonly succes = signal<string | null>(null);
    readonly enCours = signal(false);

    // Champs du formulaire
    utilisations = '';
    exemples: { ja: string; fr: string }[] = [];

    constructor(route: ActivatedRoute, private admin: AdminService, private rev: RevisionService, private router: Router) {
        const id = route.snapshot.paramMap.get('id');
        admin.listerNotions().subscribe({
            next: liste => {
                const n = liste.find(x => x.id === id);
                if (!n) {
                    this.erreur.set('Notion introuvable.');
                    return;
                }
                this.remplir(n);
            },
            error: () => this.erreur.set('Impossible de charger la notion.')
        });
    }

    private remplir(n: NotionImportee) {
        this.notion.set({...n});
        this.utilisations = n.utilisations.join('\n');
        this.exemples = n.exemples.map(e => ({...e}));
    }

    private lignes(texte: string): string[] {
        return texte.split('\n').map(l => l.trim()).filter(Boolean);
    }

    ajouterExemple() {
        this.exemples.push({ja: '', fr: ''});
    }

    retirerExemple(i: number) {
        this.exemples.splice(i, 1);
    }

    enregistrer(publier?: boolean) {
        const n = this.notion();
        if (!n) return;
        this.erreur.set(null);
        this.succes.set(null);
        this.enCours.set(true);
        const modif: NotionImportee = {
            ...n,
            utilisations: this.lignes(this.utilisations),
            exemples: this.exemples.filter(e => e.ja.trim()),
            publiee: publier ?? n.publiee,
        };
        this.admin.modifierNotion(modif).subscribe({
            next: enregistree => {
                this.enCours.set(false);
                this.remplir(enregistree);
                this.succes.set(enregistree.publiee ? 'Enregistrée et publiée : elle est posée à tous les comptes.'
                    : 'Enregistrée (brouillon, pas encore posée).');
                this.rev.charger();   // la notion apparaît (ou disparaît) tout de suite
            },
            error: err => {
                this.enCours.set(false);
                this.erreur.set(messageErreur(err, 'L\'enregistrement a échoué.'));
            }
        });
    }

    supprimer() {
        const n = this.notion();
        if (!n || !confirm(`Supprimer la notion « ${n.nom} » ? La progression des élèves sur cette notion ne sera plus utilisée.`)) {
            return;
        }
        this.admin.supprimerNotion(n.id).subscribe({
            next: () => {
                this.rev.charger();
                this.router.navigate(['/admin']);
            },
            error: err => this.erreur.set(messageErreur(err, 'La suppression a échoué.'))
        });
    }
}
