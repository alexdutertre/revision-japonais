import {Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {AuthService} from './services/auth';
import {RevisionService} from './services/revision';
import {Topbar} from './topbar/topbar';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, Topbar],
    template: `
        @if (auth.connecte()) {
            <app-topbar/>
        }
        <router-outlet/>`
})
export class App {
    constructor(protected auth: AuthService, _revision: RevisionService) {
        // Profil à jour (ex. droit admin donné depuis la dernière connexion).
        // RevisionService charge les données de l'utilisateur dès qu'il est connecté.
        this.auth.rafraichirProfil();
    }
}
