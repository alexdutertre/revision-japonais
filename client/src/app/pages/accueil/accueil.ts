import {Component, Signal, computed, signal} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {RevisionService} from '../../services/revision';
import {PlafondAnki} from '../plafond-anki/plafond-anki';
import {NIVEAUX, Reglages, TOUS_LES_TYPES, TYPES, TypeQuestion} from '../../moteur/moteur';

@Component({
    selector: 'app-accueil',
    imports: [RouterLink, PlafondAnki],
    templateUrl: './accueil.html'
})
export class Accueil {
    readonly types = TOUS_LES_TYPES.map(k => ({k, nom: TYPES[k]}));
    readonly niveaux = NIVEAUX;
    readonly modes = [['mix', 'Mixte (QCM ou écriture)'], ['qcm', 'QCM seulement'], ['free', 'Écriture seulement']] as const;
    readonly temps = [[0, 'Sans limite'], [10, '10 s'], [20, '20 s'], [30, '30 s'], [60, '60 s']] as const;
    readonly rienAReviser = signal(false);

    readonly r: Signal<Reglages>;
    readonly nbActives = computed(() => {
        this.rev.version();
        return this.rev.moteur.actives().length;
    });
    readonly nbToutes = computed(() => {
        this.rev.version();
        return this.rev.moteur.toutes().length;
    });
    readonly anki = computed(() => this.rev.etatAnki());

    constructor(protected rev: RevisionService, private router: Router) {
        this.r = rev.reglages;
    }

    basculerNiveau(n: string) {
        this.rev.basculer('lv', n);
    }

    basculerType(t: TypeQuestion) {
        this.rev.basculer('ty', t);
    }

    types_(liste: TypeQuestion[]) {
        this.rev.modifierReglages(r => r.ty = liste);
    }

    examen() {
        this.types_(['gap', 'order', 'read']);
    }

    tous() {
        this.types_([...TOUS_LES_TYPES]);
    }

    aucun() {
        this.types_([]);
    }

    regler<K extends 'mode' | 'inf' | 'n' | 'tm' | 'an' | 'am' | 'ix'>(cle: K, valeur: NonNullable<Reglages[K]>) {
        this.rev.modifierReglages(r => (r[cle] as unknown) = valeur);
    }

    commencer() {
        this.rev.demarrer();
        this.router.navigate(['/grammaire/seance']);
    }

    anki_(quandMeme = false) {
        this.rienAReviser.set(!this.rev.demarrerAnki(quandMeme));
        if (!this.rienAReviser()) {
            this.router.navigate(['/grammaire/seance']);
        }
    }
}
