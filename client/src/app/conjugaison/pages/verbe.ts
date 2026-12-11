import {Component, computed, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ConjugaisonService} from '../conjugaison.service';
import {V} from '../verbes';
import {nz, pick, rb, esc, tl} from '../formes';

/** Recherche d'un verbe (kanji, kana ou français) et en-tête de sa fiche. */
@Component({
    selector: 'app-conj-verbe',
    imports: [FormsModule],
    template: `
        <input class="t" placeholder="Chercher un verbe (漢字, かな ou français)" [ngModel]="q()" (ngModelChange)="q.set($event)"/>
        <div class="chips">
            @for (x of resultats().liste; track x[0] + x[1]) {
                <button class="chip" [class.on]="x === conj.verbe()" (click)="choisir(x)">{{ x[0] }} <span class="s">{{ x[3].slice(0, 24) }}</span></button>
            }
            @if (resultats().plus) { <span class="s">+{{ resultats().plus }} résultats : précise la recherche</span> }
            @if (q() && !resultats().liste.length) { <span class="s">Aucun résultat</span> }
            <button class="chip" (click)="hasard()">🎲 Au hasard</button>
        </div>
        <div class="card" [innerHTML]="entete()"></div>`
})
export class ConjVerbe {
    readonly q = signal('');
    readonly resultats = computed(() => {
        const q = nz(this.q());
        const h = q ? V.filter(x => x.x?.includes(q)) : [];
        return {liste: h.slice(0, 12), plus: Math.max(0, h.length - 12)};
    });
    readonly entete = computed(() => {
        const v = this.conj.verbe();
        return `<div class="verbe">${rb(v[0], v[1])}</div><div><b>${esc(v[3])}</b></div><div class="s">${tl(v)}${v[8] ? ' · JLPT N' + v[8] : ''}</div>`;
    });

    constructor(protected conj: ConjugaisonService) {
    }

    choisir(v: any) {
        this.conj.verbe.set(v);
        this.q.set('');
    }

    hasard() {
        const p = this.conj.moteur.pool();
        this.choisir(pick(p.length ? p : V));
    }
}
