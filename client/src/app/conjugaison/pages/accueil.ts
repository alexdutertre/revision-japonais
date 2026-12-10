import {Component, computed, signal} from '@angular/core';
import {Router} from '@angular/router';
import {ConjugaisonService} from '../conjugaison.service';
import {FAMS, GN, TY, TypeConj, V} from '../moteur-conj';
import {ConjOnglets} from './onglets';
import {PlafondAnki} from '../../pages/plafond-anki/plafond-anki';

@Component({
    selector: 'app-conj-accueil',
    imports: [ConjOnglets, PlafondAnki],
    templateUrl: './accueil.html'
})
export class ConjAccueil {
    readonly types = (Object.keys(TY) as TypeConj[]).map(k => ({k, nom: TY[k] as string}));
    readonly familles = FAMS;
    readonly groupes = [1, 2, 3].map(g => ({g, nom: GN[g]}));
    readonly niveaux = [5, 4, 3, 2, 1, 0];
    readonly nbVerbes = V.length;
    readonly nbBase = V.filter(v => v[4] == 0).length;
    readonly message = signal<string | null>(null);
    readonly r;
    readonly nbPool = computed(() => {
        this.conj.version();
        return this.conj.moteur.pool().length;
    });
    readonly anki = computed(() => this.conj.etatAnki());

    constructor(protected conj: ConjugaisonService, private router: Router) {
        this.r = conj.reglages;
    }

    readonly tousLesTypes = Object.keys(TY);

    set(cle: string, valeur: unknown) {
        this.conj.modifierReglages(r => (r as any)[cle] = valeur);
    }

    composes() {
        this.conj.modifierReglages(r => {
            r.ty = ['comp'];
            r.cp = 1;
        });
    }

    commencer() {
        this.conj.demarrer();
        this.router.navigate(['/conjugaison/seance']);
    }

    anki_(quandMeme = false) {
        const r = this.conj.demarrerAnki(quandMeme);
        this.message.set(r === 'verbes' ? 'Il faut au moins 4 verbes sélectionnés (voir les réglages ci-dessous).'
            : r === 'rien' ? 'Rien à revoir pour le moment. Tu peux lancer une séance quand même avec « Réviser quand même ».'
                : null);
        if (r === 'ok') {
            this.router.navigate(['/conjugaison/seance']);
        }
    }
}
