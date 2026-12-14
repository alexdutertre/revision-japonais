import {Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {firstValueFrom} from 'rxjs';
import {environment} from '../../environments/environment';

/** Réglages des rappels (communs à tous les appareils de l'utilisateur). */
export interface ReglagesNotifications {
    heure: string;     // « HH:MM »
    fuseau: string;
}

/** Ce que permet le navigateur actuel. */
export type Prise = 'ok' | 'ios-a-installer' | 'non';

/** Désabonne l'appareil côté navigateur (le serveur l'oublie à la déconnexion). */
export async function oublierAbonnementLocal(): Promise<void> {
    try {
        const reg = await navigator.serviceWorker?.getRegistration();
        await (await reg?.pushManager.getSubscription())?.unsubscribe();
    } catch {
        // rien à faire : pas de service worker ou de notification ici
    }
}

/**
 * Rappels de révision par notification (Web Push, voir public/sw.js et
 * server/push.py). Les réglages sont ceux de l'utilisateur ; l'abonnement
 * est propre à chaque appareil.
 */
@Injectable({
    providedIn: 'root'
})
export class NotificationsService {
    private baseUrl = `${environment.apiUrl}/notifications`;
    private cle = '';

    readonly prise: Prise = NotificationsService.detecterPrise();
    readonly reglages = signal<ReglagesNotifications | null>(null);
    /** Cet appareil reçoit les rappels. */
    readonly actif = signal(false);
    readonly permission = signal<NotificationPermission>(
        typeof Notification === 'undefined' ? 'denied' : Notification.permission);

    constructor(private http: HttpClient) {
    }

    private static detecterPrise(): Prise {
        if ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) {
            return 'ok';
        }
        // Sur iPhone et iPad, seule l'application ajoutée à l'écran d'accueil y a droit
        const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
            || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        return ios ? 'ios-a-installer' : 'non';
    }

    /** Fuseau horaire de l'appareil (ex. Europe/Paris). */
    static fuseauLocal(): string {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris';
    }

    async charger(): Promise<void> {
        const r = await firstValueFrom(this.http.get<ReglagesNotifications & { cle: string; fuseau: string | null }>(
            this.baseUrl));
        this.cle = r.cle;
        this.reglages.set({heure: r.heure, fuseau: r.fuseau ?? NotificationsService.fuseauLocal()});
        if (this.prise !== 'ok') {
            return;
        }
        this.permission.set(Notification.permission);
        const abonnement = await this.abonnementLocal();
        if (abonnement && Notification.permission === 'granted') {
            if (!this.memeCle(abonnement)) {
                // Clé du serveur changée : l'ancien abonnement ne marche plus, on en refait un
                await abonnement.unsubscribe();
                await this.abonner();
            } else {
                // Renvoyé à chaque ouverture : le serveur l'a peut-être oublié (déconnexion...)
                await firstValueFrom(this.http.post(`${this.baseUrl}/abonnements`, abonnement.toJSON()));
            }
            this.actif.set(true);
        } else {
            this.actif.set(false);
        }
    }

    /**
     * Active les rappels sur cet appareil. À appeler directement depuis un clic :
     * Safari ne demande l'autorisation que lors d'une action de l'utilisateur.
     * Renvoie un message d'erreur, ou null si tout va bien.
     */
    async activer(): Promise<string | null> {
        const permission = await Notification.requestPermission();
        this.permission.set(permission);
        if (permission !== 'granted') {
            return 'Les notifications ont été refusées. Autorise-les dans les réglages du navigateur '
                + '(ou du téléphone) pour ce site, puis réessaie.';
        }
        try {
            await this.abonner();
            // Le fuseau de l'appareil qui active les rappels devient celui des rappels
            const r = this.reglages();
            if (r && r.fuseau !== NotificationsService.fuseauLocal()) {
                await this.enregistrer({...r, fuseau: NotificationsService.fuseauLocal()});
            }
            this.actif.set(true);
            return null;
        } catch {
            return 'L\'activation a échoué. Vérifie ta connexion et réessaie.';
        }
    }

    async desactiver(): Promise<void> {
        const abonnement = await this.abonnementLocal();
        if (abonnement) {
            await firstValueFrom(this.http.delete(`${this.baseUrl}/abonnements`,
                {body: {endpoint: abonnement.endpoint}}));
            await abonnement.unsubscribe();
        }
        this.actif.set(false);
    }

    async enregistrer(reglages: ReglagesNotifications): Promise<void> {
        await firstValueFrom(this.http.put(this.baseUrl, reglages));
        this.reglages.set(reglages);
    }

    /** Envoie une notification d'essai ; renvoie le nombre d'appareils atteints. */
    async tester(): Promise<number> {
        const r = await firstValueFrom(this.http.post<{ envoyes: number }>(`${this.baseUrl}/test`, null));
        return r.envoyes;
    }

    private async abonnementLocal(): Promise<PushSubscription | null> {
        const reg = await navigator.serviceWorker.getRegistration();
        return reg ? reg.pushManager.getSubscription() : null;
    }

    private async abonner(): Promise<void> {
        await navigator.serviceWorker.register('/sw.js');
        const reg = await navigator.serviceWorker.ready;
        let abonnement = await reg.pushManager.getSubscription();
        if (abonnement && !this.memeCle(abonnement)) {
            await abonnement.unsubscribe();
            abonnement = null;
        }
        abonnement ??= await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: base64UrlEnOctets(this.cle),
        });
        await firstValueFrom(this.http.post(`${this.baseUrl}/abonnements`, abonnement.toJSON()));
    }

    private memeCle(abonnement: PushSubscription): boolean {
        const cle = abonnement.options.applicationServerKey;
        if (!cle) {
            return true;  // navigateur qui ne la donne pas : on suppose que c'est la bonne
        }
        const a = new Uint8Array(cle), b = base64UrlEnOctets(this.cle);
        return a.length === b.length && a.every((x, i) => x === b[i]);
    }
}

function base64UrlEnOctets(texte: string): Uint8Array<ArrayBuffer> {
    const b64 = (texte + '='.repeat((4 - texte.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    const brut = atob(b64);
    const octets = new Uint8Array(new ArrayBuffer(brut.length));
    for (let i = 0; i < brut.length; i++) {
        octets[i] = brut.charCodeAt(i);
    }
    return octets;
}
