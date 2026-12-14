import {Component, OnInit, signal} from '@angular/core';
import {NotificationsService, ReglagesNotifications} from '../../services/notifications';

/** Rappels de révision : une notification par jour à l'heure choisie, avec le nombre de cartes à revoir. */
@Component({
    selector: 'app-rappels',
    template: `
        <main>
            <h1>Rappels de révision</h1>
            <p class="s">Une notification chaque jour à l'heure choisie, avec le nombre de cartes à réviser
                (grammaire et conjugaison). Rien n'est envoyé s'il n'y a rien à revoir.</p>

            @if (notifs.prise === 'ios-a-installer') {
                <div class="form-card">
                    <p>Sur iPhone et iPad, les notifications ne marchent que dans l'application installée :
                        dans Safari, touche <b>Partager</b> puis <b>Sur l'écran d'accueil</b>, et ouvre
                        l'application depuis son icône (iOS 16.4 minimum).</p>
                </div>
            } @else if (notifs.prise === 'non') {
                <div class="form-card"><p>Ce navigateur ne permet pas les notifications.</p></div>
            } @else if (chargement()) {
                <p class="s">Chargement…</p>
            } @else if (!reglages()) {
                <p class="erreur">Impossible de charger les réglages. Vérifie ta connexion puis recharge la page.</p>
            } @else {
                <div class="form-card">
                    <h2>Cet appareil</h2>
                    @if (notifs.actif()) {
                        <p class="succes">Les rappels sont activés sur cet appareil.</p>
                        <div class="boutons">
                            <button type="button" class="btn court" [disabled]="enCours()" (click)="tester()">
                                Envoyer un essai</button>
                            <button type="button" class="btn court secondaire" [disabled]="enCours()" (click)="desactiver()">
                                Désactiver</button>
                        </div>
                    } @else {
                        @if (notifs.permission() === 'denied') {
                            <p class="erreur">Les notifications sont bloquées pour ce site. Autorise-les dans les
                                réglages du navigateur (ou du téléphone), puis recharge la page.</p>
                        } @else {
                            <p>Les rappels ne sont pas activés sur cet appareil.</p>
                            <button type="button" class="btn" [disabled]="enCours()" (click)="activer()">
                                Activer les rappels sur cet appareil</button>
                        }
                    }
                </div>

                <div class="form-card">
                    <h2>À quelle heure ?</h2>
                    <label>
                        Heure
                        <input class="champ heure" type="time" step="300" [value]="reglages()!.heure"
                               (change)="changerHeure($any($event.target))"/>
                    </label>
                    <span class="hint">Pour tous tes appareils · fuseau horaire : {{ reglages()!.fuseau }}</span>
                </div>
            }
            @if (erreur()) {
                <p class="erreur">{{ erreur() }}</p>
            }
            @if (message()) {
                <p class="succes">{{ message() }}</p>
            }
        </main>
    `,
    styles: `
        .boutons { display: flex; gap: 10px; flex-wrap: wrap; }
        .boutons .btn { margin-top: 0; }
        /* 16 px : en dessous, Safari (iOS) zoome sur le champ. */
        .heure { width: auto; align-self: flex-start; font-size: 16px; }
        main > .erreur, main > .succes { margin-top: 12px; }
    `
})
export class Rappels implements OnInit {
    readonly chargement = signal(true);
    readonly enCours = signal(false);
    readonly erreur = signal<string | null>(null);
    readonly message = signal<string | null>(null);

    constructor(protected notifs: NotificationsService) {
    }

    get reglages() {
        return this.notifs.reglages;
    }

    async ngOnInit() {
        if (this.notifs.prise !== 'ok') {
            return;
        }
        try {
            await this.notifs.charger();
        } catch {
            // reglages() reste vide : message d'erreur affiché
        }
        this.chargement.set(false);
    }

    async activer() {
        await this.action(async () => {
            const erreur = await this.notifs.activer();
            if (erreur) {
                throw new Error(erreur);
            }
            return 'Rappels activés. Envoie-toi un essai pour vérifier.';
        });
    }

    async desactiver() {
        await this.action(async () => {
            await this.notifs.desactiver();
            return 'Rappels désactivés sur cet appareil.';
        });
    }

    async tester() {
        await this.action(async () => {
            if (!await this.notifs.tester()) {
                throw new Error('L\'essai n\'a pu être envoyé. Désactive puis réactive les rappels.');
            }
            return 'Notification d\'essai envoyée.';
        });
    }

    changerHeure(champ: HTMLInputElement) {
        if (/^\d{2}:\d{2}$/.test(champ.value)) {
            this.enregistrer({...this.reglages()!, heure: champ.value});
        } else {
            champ.value = this.reglages()!.heure;
        }
    }

    private async enregistrer(r: ReglagesNotifications) {
        await this.action(async () => {
            await this.notifs.enregistrer(r);
            return null;
        }, 'L\'enregistrement a échoué. Vérifie ta connexion et réessaie.');
    }

    /** Lance une action ; affiche son message (ou l'erreur). */
    private async action(f: () => Promise<string | null>, erreurParDefaut = 'Échec, réessaie plus tard.') {
        this.erreur.set(null);
        this.message.set(null);
        this.enCours.set(true);
        try {
            this.message.set(await f());
        } catch (e) {
            // Erreur à afficher telle quelle (Error) ou erreur réseau (HttpErrorResponse)
            this.erreur.set(e instanceof Error && e.message ? e.message : erreurParDefaut);
        } finally {
            this.enCours.set(false);
        }
    }
}
