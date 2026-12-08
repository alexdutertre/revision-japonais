import {Component, computed, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {firstValueFrom} from 'rxjs';
import {AdminService} from '../../services/admin';
import {ApiService} from '../../services/api';
import {RevisionService} from '../../services/revision';
import {NotionImportee} from '../../moteur/moteur';

export function messageErreur(err: unknown, parDefaut: string): string {
    const detail = err instanceof HttpErrorResponse ? err.error?.detail : null;
    return typeof detail === 'string' ? detail : parDefaut;
}

@Component({
    selector: 'app-admin-notions',
    imports: [FormsModule, RouterLink, RouterLinkActive],
    templateUrl: './admin-notions.html',
    styleUrl: './admin-notions.scss'
})
export class AdminNotions {
    readonly niveaux = ['N5', 'N4', 'N3', 'N2', 'N1'];
    readonly notions = signal<NotionImportee[]>([]);
    readonly service = signal<string | null | undefined>(undefined);
    readonly erreur = signal<string | null>(null);
    readonly messages = signal<string[]>([]);
    readonly enCours = signal(false);
    niveau = 'N3';
    fichiers: File[] = [];

    /** Noms des notions d'origine (une notion importée du même nom est ignorée). */
    private readonly origine = computed(() => new Set(this.rev.moteur.toutes().filter(t => !t.c).map(t => t.n)));

    constructor(private admin: AdminService, api: ApiService, private rev: RevisionService,
                private router: Router) {
        this.charger();
        api.serviceDeTraduction().subscribe({next: s => this.service.set(s), error: () => this.service.set(null)});
    }

    charger() {
        this.admin.listerNotions().subscribe({
            next: n => this.notions.set(n),
            error: () => this.erreur.set('Impossible de charger les notions.')
        });
    }

    doublon(n: NotionImportee): boolean {
        return this.origine().has(n.nom);
    }

    choisir(event: Event) {
        this.fichiers = Array.from((event.target as HTMLInputElement).files ?? []);
    }

    async importer() {
        if (!this.fichiers.length) {
            this.erreur.set('Choisis une ou plusieurs fiches PDF.');
            return;
        }
        this.erreur.set(null);
        this.messages.set([]);
        this.enCours.set(true);
        const importees: NotionImportee[] = [];
        for (const f of this.fichiers) {
            try {
                const r = await firstValueFrom(this.admin.importerFiche(f, this.niveau));
                importees.push(r.notion);
                this.messages.update(m => [...m, `${f.name} : « ${r.notion.nom} » ${r.creee ? 'ajoutée' : 'mise à jour'}.`]);
            } catch (err) {
                this.messages.update(m => [...m, `${f.name} : ${messageErreur(err, 'import impossible.')}`]);
            }
        }
        this.enCours.set(false);
        this.fichiers = [];
        this.charger();
        if (importees.length === 1 && this.messages().length === 1) {
            this.router.navigate(['/admin/notion', importees[0].id]);
        }
    }
}
