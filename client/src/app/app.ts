import {Component, HostListener} from '@angular/core';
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
    private dernierRafraichissement = Date.now();

    constructor(protected auth: AuthService, _revision: RevisionService) {
        // Profil à jour (ex. droit admin donné depuis la dernière connexion).
        // RevisionService charge les données de l'utilisateur dès qu'il est connecté.
        this.auth.rafraichirProfil();
    }

    /**
     * Application installée : elle peut rester ouverte en arrière-plan des jours
     * durant. À son retour (au plus deux fois par jour), le profil est relu, ce
     * qui prolonge la connexion.
     */
    @HostListener('document:visibilitychange')
    onRetour() {
        if (document.visibilityState === 'visible' && Date.now() - this.dernierRafraichissement > 12 * 3600 * 1000) {
            this.dernierRafraichissement = Date.now();
            this.auth.rafraichirProfil();
        }
    }
}
