import {Routes} from '@angular/router';
import {ConjAccueil} from './pages/accueil';
import {ConjComposes} from './pages/composes';
import {ConjFormes} from './pages/formes';
import {ConjProgression} from './pages/progression';
import {ConjSeance} from './pages/seance';
import {ConjTons} from './pages/tons';

/** Chargées à la demande : la liste des verbes est volumineuse. */
export const ROUTES_CONJUGAISON: Routes = [
    {path: '', component: ConjAccueil, title: '活用 · Conjugaison'},
    {path: 'formes', component: ConjFormes, title: 'Formes du verbe'},
    {path: 'tons', component: ConjTons, title: 'Tons et registres'},
    {path: 'composes', component: ConjComposes, title: 'Verbes composés'},
    {path: 'seance', component: ConjSeance, title: 'Révision de la conjugaison'},
    {path: 'progression', component: ConjProgression, title: 'Progression (conjugaison)'},
];
