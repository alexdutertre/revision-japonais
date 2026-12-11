import {Component, HostListener} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {AuthService} from './services/auth';
import {RevisionService} from './services/revision';
import {SauvegardeService} from './services/sauvegarde';
import {Topbar} from './topbar/topbar';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet, Topbar],
    template: `
        @if (auth.connecte()) {
            <app-topbar/>
        }
        <router-outlet/>
        @if (sauvegarde.echec()) {
            <div class="hors-ligne" role="status">
                ⚠ Progression pas encore enregistrée (pas de réseau ?). Nouvel essai automatique…
            </div>
        }`,
    styles: `
        .hors-ligne {
            position: fixed; left: 12px; right: 12px; z-index: 50;
            bottom: calc(12px + env(safe-area-inset-bottom));
            max-width: 560px; margin: 0 auto; padding: 10px 14px;
            background: #8a5a00; color: #fff; border-radius: 10px;
            font-size: 14px; text-align: center; box-shadow: 0 4px 16px rgba(0, 0, 0, .25);
        }`
})
export class App {
    private dernierRafraichissement = Date.now();

    constructor(protected auth: AuthService, protected sauvegarde: SauvegardeService, _revision: RevisionService) {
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
