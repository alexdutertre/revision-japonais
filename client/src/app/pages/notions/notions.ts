import {Component, computed, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {RevisionService} from '../../services/revision';
import {NIVEAUX, Notion} from '../../moteur/moteur';

const nzs = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[〜～\s]/g, '');

@Component({
    selector: 'app-notions',
    imports: [FormsModule, RouterLink],
    templateUrl: './notions.html'
})
export class Notions {
    readonly niveau = signal('N5');
    readonly recherche = signal('');

    readonly toutes = computed(() => {
        this.rev.version();
        return this.rev.moteur.toutes();
    });
    readonly exclues = computed(() => new Set(this.rev.reglages().ex ?? []));
    readonly niveaux = computed(() => {
        const autres = [...new Set(this.toutes().map(t => t.l))].filter(l => !NIVEAUX.includes(l)).sort().reverse();
        return [...NIVEAUX, ...autres].map(l => {
            const xs = this.toutes().filter(t => t.l === l);
            return {l, actives: xs.filter(t => !this.exclues().has(t.n)).length, total: xs.length,
                desactive: !this.rev.reglages().lv.includes(l)};
        }).filter(x => x.total);
    });
    readonly visibles = computed(() => {
        const q = nzs(this.recherche());
        return this.toutes().filter(t => t.l === this.niveau() && (!q || nzs(t.n + t.s).includes(q)));
    });
    readonly nbActives = computed(() => {
        this.rev.version();
        return this.rev.moteur.actives().length;
    });
    readonly desactive = computed(() => !this.rev.reglages().lv.includes(this.niveau()));

    constructor(protected rev: RevisionService) {
    }

    choisirNiveau(l: string) {
        this.niveau.set(l);
        this.recherche.set('');
    }

    cocher(t: Notion, on: boolean) {
        this.rev.modifierReglages(r => {
            const e = r.ex ?? [];
            r.ex = on ? e.filter(x => x !== t.n) : e.includes(t.n) ? e : [...e, t.n];
        });
    }

    tout(on: boolean) {
        const noms = this.visibles().map(t => t.n);
        this.rev.modifierReglages(r => {
            r.ex = (r.ex ?? []).filter(x => !noms.includes(x));
            if (!on) {
                r.ex = r.ex.concat(noms);
            }
        });
    }
}
