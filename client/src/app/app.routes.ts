import {Routes} from '@angular/router';
import {Accueil} from './pages/accueil/accueil';
import {Choix} from './pages/choix/choix';
import {AdminNotion} from './pages/admin-notion/admin-notion';
import {AdminNotions} from './pages/admin-notions/admin-notions';
import {AdminUtilisateurs} from './pages/admin-utilisateurs/admin-utilisateurs';
import {Compte} from './pages/compte/compte';
import {Login} from './pages/login/login';
import {Notions} from './pages/notions/notions';
import {Progression} from './pages/progression/progression';
import {Rappels} from './pages/rappels/rappels';
import {SeancePage} from './pages/seance/seance';
import {adminGuard, connecteGuard, nonConnecteGuard} from './services/auth.guard';

export const routes: Routes = [
    {path: 'login', component: Login, title: 'Connexion', canActivate: [nonConnecteGuard]},
    {
        path: '',
        canActivateChild: [connecteGuard],
        children: [
            {path: '', component: Choix, title: 'Japonais'},
            {path: 'grammaire', component: Accueil, title: '文法 · Révision de grammaire'},
            {path: 'grammaire/notions', component: Notions, title: 'Choisir les notions'},
            {path: 'grammaire/seance', component: SeancePage, title: 'Révision'},
            {path: 'grammaire/progression', component: Progression, title: 'Progression'},
            {path: 'conjugaison', loadChildren: () => import('./conjugaison/routes').then(m => m.chargerRoutesConjugaison())},
            {path: 'compte', component: Compte, title: 'Mon compte'},
            {path: 'rappels', component: Rappels, title: 'Rappels de révision'},
            {path: 'admin', component: AdminNotions, title: 'Notions importées', canActivate: [adminGuard]},
            {path: 'admin/notion/:id', component: AdminNotion, title: 'Relire une notion', canActivate: [adminGuard]},
            {path: 'admin/utilisateurs', component: AdminUtilisateurs, title: 'Utilisateurs', canActivate: [adminGuard]}
        ]
    },
    {path: '**', redirectTo: ''}
];
