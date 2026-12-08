import {Component, computed, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {firstValueFrom} from 'rxjs';
import {AdminService} from '../../services/admin';
import {ApiService} from '../../services/api';
import {RevisionService} from '../../services/revision';
import {NotionImportee} from '../../moteur/moteur';
import {proposerModeles, rendreModele, verifierModele} from '../../moteur/modeles';
import {messageErreur} from '../admin-notions/admin-notions';

interface Apercu {
    modele: string;
    phrases: { ja: string; fr: string }[];
    erreur?: string;
}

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
    readonly apercu = signal<Apercu[]>([]);
    readonly proposes = signal(false);

    // Champs du formulaire
    utilisations = '';
    modeles = signal('');
    exemples: { ja: string; fr: string }[] = [];

    readonly erreursModeles = computed(() => this.lignes(this.modeles())
        .map(m => ({m, e: verifierModele(m)})).filter(x => x.e.length));

    constructor(route: ActivatedRoute, private admin: AdminService, private api: ApiService,
                private rev: RevisionService, private router: Router) {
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
        if (!n.modeles.length) {
            const p = proposerModeles(n.utilisations);
            this.modeles.set(p.join('\n'));
            this.proposes.set(p.length > 0);
        } else {
            this.modeles.set(n.modeles.join('\n'));
            this.proposes.set(false);
        }
        this.apercu.set([]);
    }

    private lignes(texte: string): string[] {
        return texte.split('\n').map(l => l.trim()).filter(Boolean);
    }

    proposer() {
        const existants = this.lignes(this.modeles());
        const nouveaux = proposerModeles(this.lignes(this.utilisations)).filter(m => !existants.includes(m));
        this.modeles.set([...existants, ...nouveaux].join('\n'));
        this.succes.set(nouveaux.length ? `${nouveaux.length} modèle(s) proposé(s) : relis-les avec l'aperçu.`
            : 'Aucun nouveau modèle : les constructions de la fiche ne se laissent pas compléter automatiquement.');
    }

    ajouterExemple() {
        this.exemples.push({ja: '', fr: ''});
    }

    retirerExemple(i: number) {
        this.exemples.splice(i, 1);
    }

    async genererApercu() {
        this.apercu.set([]);
        const resultats: Apercu[] = this.lignes(this.modeles()).map(modele => {
            if (verifierModele(modele).length) {
                return {modele, phrases: [], erreur: verifierModele(modele).join(' ')};
            }
            const ja = new Set<string>();
            for (let k = 0; k < 12 && ja.size < 3; k++) {
                ja.add(rendreModele(modele));
            }
            return {modele, phrases: [...ja].map(j => ({ja: j, fr: '…'}))};
        });
        this.apercu.set(resultats);
        const textes = resultats.flatMap(r => r.phrases.map(p => p.ja)).slice(0, 50);
        if (!textes.length) {
            return;
        }
        try {
            const trad = await firstValueFrom(this.api.traduire(textes));
            const carte = new Map(textes.map((t, k) => [t, trad[k]]));
            this.apercu.set(resultats.map(r => ({...r, phrases: r.phrases.map(p => ({...p, fr: carte.get(p.ja) ?? '…'}))})));
        } catch (err) {
            this.apercu.set(resultats.map(r => ({...r, phrases: r.phrases.map(p => ({...p, fr: '(traduction indisponible)'}))})));
            this.erreur.set(messageErreur(err, 'Traduction indisponible.'));
        }
    }

    enregistrer(publier?: boolean) {
        const n = this.notion();
        if (!n) return;
        if (this.erreursModeles().length) {
            this.erreur.set('Corrige d\'abord les modèles signalés.');
            return;
        }
        this.erreur.set(null);
        this.succes.set(null);
        this.enCours.set(true);
        const modif: NotionImportee = {
            ...n,
            utilisations: this.lignes(this.utilisations),
            exemples: this.exemples.filter(e => e.ja.trim()),
            modeles: this.lignes(this.modeles()),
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
