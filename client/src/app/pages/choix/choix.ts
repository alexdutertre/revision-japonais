import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {AuthService} from '../../services/auth';

@Component({
    selector: 'app-choix',
    imports: [RouterLink],
    template: `
        <main>
            <h1>Bonjour {{ auth.utilisateur()?.nom }} !</h1>
            <p class="s">Que veux-tu réviser ?</p>
            <div class="choix">
                <a routerLink="/grammaire">
                    <div class="card"><div class="kanji">文法</div><b>Grammaire</b>
                        <div class="fb">Notions N5 à N3 : thème, version, sens, utilisations des fiches, exercices type
                            JLPT et révision espacée.</div></div>
                </a>
                <a routerLink="/conjugaison">
                    <div class="card"><div class="kanji">活用</div><b>Conjugaison</b>
                        <div class="fb">Formes des verbes, groupes, registres (poli, honorifique, humble), verbes
                            composés, fiches de formes et révision espacée.</div></div>
                </a>
            </div>
        </main>`
})
export class Choix {
    constructor(protected auth: AuthService) {
    }
}
