import {Component} from '@angular/core';
import {Router} from '@angular/router';
import {ConjugaisonService} from '../conjugaison.service';
import {SUF, cell, sufOf} from '../formes';
import {V} from '../verbes';
import {ConjOnglets} from './onglets';

@Component({
    selector: 'app-conj-composes',
    imports: [ConjOnglets],
    template: `
        <main class="conj">
            <app-conj-onglets/>
            <p class="s">Verbe composé = base en ます du 1er verbe + un 2e verbe qui précise le sens. Touche un verbe
                pour ouvrir sa fiche.</p>
            @for (g of groupes; track g.suf[0]) {
                <div class="card">
                    <div class="s"><b style="font-size:18px">〜{{ g.suf[0] }}</b> · {{ g.suf[2] }}</div>
                    @for (v of g.verbes; track v[0] + v[1]) {
                        <div class="fr" style="cursor:pointer" (click)="ouvrir(v)">
                            <b [innerHTML]="html(v)"></b><span>{{ v[3] }}</span></div>
                    }
                </div>
            }
            <div class="card">
                <div class="s"><b>Autres composés</b></div>
                @for (v of autres; track v[0] + v[1]) {
                    <div class="fr" style="cursor:pointer" (click)="ouvrir(v)"><b [innerHTML]="html(v)"></b><span>{{ v[3] }}</span></div>
                }
            </div>
        </main>`
})
export class ConjComposes {
    readonly groupes = SUF.map(suf => ({suf, verbes: V.filter(v => v[4] == 0 && v[6] && sufOf(v) == suf)}))
        .filter(x => x.verbes.length);
    readonly autres = V.filter(v => v[4] == 0 && v[6] && !sufOf(v));

    constructor(private conj: ConjugaisonService, private router: Router) {
    }

    html(v: any): string {
        return cell([v[0], v[1]]);
    }

    ouvrir(v: any) {
        this.conj.verbe.set(v);
        this.router.navigate(['/conjugaison/formes']);
    }
}
