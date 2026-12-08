import {Component, computed} from '@angular/core';
import {ConjugaisonService} from '../conjugaison.service';
import {COLS, cell, rows} from '../formes';
import {ConjOnglets} from './onglets';
import {ConjVerbe} from './verbe';

@Component({
    selector: 'app-conj-tons',
    imports: [ConjOnglets, ConjVerbe],
    templateUrl: './tons.html'
})
export class ConjTons {
    readonly tableau = computed(() => {
        const rs = rows(this.conj.verbe());
        return `<table><tr><th>Registre</th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr>${rs.map(([n, d, c]: any) =>
            `<tr><td class="l"><b>${n}</b><i>${d}</i></td>${c.map((x: any) => `<td>${cell(x)}</td>`).join('')}</tr>`).join('')}</table>`;
    });

    constructor(protected conj: ConjugaisonService) {
    }
}
