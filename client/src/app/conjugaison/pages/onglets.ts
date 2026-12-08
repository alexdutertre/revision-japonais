import {Component} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';

/** En-tête commun des pages de conjugaison. */
@Component({
    selector: 'app-conj-onglets',
    imports: [RouterLink, RouterLinkActive],
    template: `
        <h1>活用 · Conjugaison japonaise</h1>
        <nav class="chips">
            <a class="chip" routerLink="/conjugaison" routerLinkActive="on" [routerLinkActiveOptions]="{exact: true}">Réviser</a>
            <a class="chip" routerLink="/conjugaison/formes" routerLinkActive="on">Formes</a>
            <a class="chip" routerLink="/conjugaison/tons" routerLinkActive="on">Tons et registres</a>
            <a class="chip" routerLink="/conjugaison/composes" routerLinkActive="on">Composés</a>
            <a class="chip" routerLink="/conjugaison/progression" routerLinkActive="on">📈 Progression</a>
        </nav>`
})
export class ConjOnglets {
}
