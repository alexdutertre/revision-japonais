import {Component, computed, input, output} from '@angular/core';
import {ivMax} from '../../moteur/anki';

/** Réglage de l'intervalle maximal entre deux révisions Anki (en jours), commun à la grammaire et à la conjugaison. */
@Component({
    selector: 'app-plafond-anki',
    template: `
        <div class="fb">Intervalle maximal entre deux révisions (en jours) :</div>
        <div class="chips">
            @for (x of choix; track x[0]) {
                <button class="chip sm" [class.on]="jours() === x[0]" (click)="changer.emit(x[0])">{{ x[1] }}</button>
            }
            <label class="chip sm libre" [class.on]="!estProposee()">
                <input type="number" min="1" max="3650" step="1" inputmode="numeric" aria-label="Intervalle maximal en jours"
                       [value]="jours()" (change)="saisir($any($event.target))"> jours
            </label>
        </div>
    `,
    styles: `
        .libre { display: inline-flex; align-items: center; gap: 6px; padding-top: 3px; padding-bottom: 3px; cursor: text; }
        /* 16 px : en dessous, Safari (iOS) zoome sur le champ. */
        input { width: 4.5em; font: inherit; font-size: 16px; padding: 2px 6px; border: 1px solid var(--bd);
                border-radius: 8px; background: var(--card); color: var(--fg); }
    `
})
export class PlafondAnki {
    readonly valeur = input<number | undefined>();
    readonly changer = output<number>();

    readonly choix = [[30, '1 mois'], [60, '2 mois'], [90, '3 mois'], [180, '6 mois'], [365, '1 an']] as const;
    readonly jours = computed(() => ivMax(this.valeur()));
    readonly estProposee = computed(() => this.choix.some(x => x[0] === this.jours()));

    saisir(champ: HTMLInputElement) {
        const n = Math.round(Number(champ.value));
        if (n >= 1 && n <= 3650) {
            this.changer.emit(n);
        } else {
            champ.value = String(this.jours());
        }
    }
}
