import {Component} from '@angular/core';
import {Routes} from '@angular/router';
import {ConjAccueil} from './pages/accueil';
import {ConjComposes} from './pages/composes';
import {ConjFormes} from './pages/formes';
import {ConjProgression} from './pages/progression';
import {ConjSeance} from './pages/seance';
import {ConjTons} from './pages/tons';
import {preparerVerbes} from './formes';
import {chargerVerbes} from './verbes';

@Component({
    selector: 'app-conj-indisponible',
    template: `<main><p class="erreur">Impossible de charger la liste des verbes. Vérifie ta connexion puis
        recharge la page.</p>
        <button class="btn" (click)="recharger()">Recharger</button></main>`
})
class ConjIndisponible {
    /** Rechargement complet : le routeur garde en mémoire l'échec du chargement. */
    recharger() {
        location.reload();
    }
}

/** Chargées à la demande, avec la liste des verbes (public/data/verbes.json). */
export async function chargerRoutesConjugaison(): Promise<Routes> {
    try {
        await chargerVerbes();
    } catch {
        return [{path: '**', component: ConjIndisponible, title: '活用 · Conjugaison'}];
    }
    preparerVerbes();
    return ROUTES_CONJUGAISON;
}

const ROUTES_CONJUGAISON: Routes = [
    {path: '', component: ConjAccueil, title: '活用 · Conjugaison'},
    {path: 'formes', component: ConjFormes, title: 'Formes du verbe'},
    {path: 'tons', component: ConjTons, title: 'Tons et registres'},
    {path: 'composes', component: ConjComposes, title: 'Verbes composés'},
    {path: 'seance', component: ConjSeance, title: 'Révision de la conjugaison'},
    {path: 'progression', component: ConjProgression, title: 'Progression (conjugaison)'},
];
