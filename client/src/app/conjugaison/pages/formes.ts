import {Component, computed} from '@angular/core';
import {ConjugaisonService} from '../conjugaison.service';
import {F, ap, cell, esc} from '../formes';
import {rule} from '../moteur-conj';
import {ConjOnglets} from './onglets';
import {ConjVerbe} from './verbe';

@Component({
    selector: 'app-conj-formes',
    imports: [ConjOnglets, ConjVerbe],
    template: `
        <main class="conj">
            <app-conj-onglets/>
            <app-conj-verbe/>
            <div [innerHTML]="fiche()"></div>
        </main>`
})
export class ConjFormes {
    readonly fiche = computed(() => {
        const v = this.conj.verbe(), W = [v[0], v[1], v[2]],
            P = ['Neutre (普通体)', 'Poli (丁寧語)'], ro = ['Présent', 'Passé', 'Négatif', 'Passé négatif'],
            ne = F.filter(f => f[0] == P[0]), po = F.filter(f => f[0] == P[1]);
        let h = `<div class="card"><div class="s" style="display:flex;gap:18px;flex-wrap:wrap"><span>Forme du dictionnaire (辞書形)<br><b>${cell(ap(W, 'w', ''))}</b><small>celle qu’on cherche dans un dictionnaire</small></span><span>Base en ます (連用形)<br><b>${cell(ap(W, 'i', ''))}</b><small>radical devant ます, たい, ながら, すぎる…</small></span></div></div>`
            + `<div class="card"><table class="etroit"><tr><th></th><th>Neutre 普通体</th><th>Poli 丁寧語</th></tr>${ro.map((r, i) => `<tr><td class="l">${r}</td><td><b>${cell(ap(W, ne[i][3], ne[i][4]))}</b></td><td><b>${cell(ap(W, po[i][3], po[i][4]))}</b></td></tr>`).join('')}</table></div>`;
        [...new Set(F.map(f => f[0]))].filter(G => G != 'Base' && !P.includes(G)).forEach(G => {
            h += `<div class="card"><div class="s"><b>${G}</b></div><div class="gr">${F.filter(f => f[0] == G)
                .map(f => `<div class="gc"><div class="s">${f[2]}</div><b>${cell(ap(W, f[3], f[4]))}</b><small>${esc(rule(f))}</small></div>`)
                .join('')}</div></div>`;
        });
        return h;
    });

    constructor(protected conj: ConjugaisonService) {
    }
}
