import {Component, ElementRef, HostListener, computed, signal} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {AuthService} from '../services/auth';

@Component({
    selector: 'app-topbar',
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './topbar.html',
    styleUrl: './topbar.scss'
})
export class Topbar {
    readonly menuOuvert = signal(false);
    readonly nom = computed(() => this.auth.utilisateur()?.nom ?? '');
    readonly initiale = computed(() => (Array.from(this.nom())[0] ?? '?').toLocaleUpperCase('fr'));

    constructor(protected auth: AuthService, private el: ElementRef<HTMLElement>) {
    }

    basculerMenu() {
        this.menuOuvert.update(o => !o);
    }

    deconnexion() {
        this.menuOuvert.set(false);
        this.auth.deconnexion();
    }

    @HostListener('document:click', ['$event'])
    clicAilleurs(event: MouseEvent) {
        if (this.menuOuvert() && !this.el.nativeElement.querySelector('.user')?.contains(event.target as Node)) {
            this.menuOuvert.set(false);
        }
    }

    @HostListener('document:keydown.escape')
    echap() {
        this.menuOuvert.set(false);
    }
}
