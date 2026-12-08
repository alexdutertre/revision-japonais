import {Component, computed, signal} from '@angular/core';
import {ConjugaisonService} from '../conjugaison.service';
import {nomForme} from '../moteur-conj';
import {JOUR, NOTES, quand} from '../../moteur/anki';
import {ConjOnglets} from './onglets';

@Component({
    selector: 'app-conj-progression',
    imports: [ConjOnglets],
    templateUrl: './progression.html'
})
export class ConjProgression {
    readonly NOTES = NOTES;
    readonly quand = quand;
    readonly confirmer = signal(false);
    readonly donnees = computed(() => {
        this.conj.version();
        const maintenant = Date.now(), cartes = this.conj.anki;
        const toutes = this.conj.formesSuivies().map(k => ({n: nomForme(k), a: cartes[k]})).sort((x, y) => x.a.due - y.a.due);
        const d0 = new Date();
        d0.setHours(0, 0, 0, 0);
        const cal = new Map<number, string[]>();
        for (const x of toutes) {
            const k = x.a.due <= maintenant ? 0 : Math.max(0, Math.floor((x.a.due - d0.getTime()) / JOUR));
            cal.set(k, [...(cal.get(k) ?? []), x.n]);
        }
        const jour = (k: number) => k === 0 ? 'Aujourd’hui (et en retard)' : k === 1 ? 'Demain'
            : new Date(d0.getTime() + k * JOUR).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'});
        return {
            nouvelles: this.conj.etatAnki().nouvelles.length,
            aRevoir: toutes.filter(x => x.a.due <= maintenant).length,
            apprentissage: toutes.filter(x => x.a.iv < 1).length,
            jeunes: toutes.filter(x => x.a.iv >= 1 && x.a.iv < 21).length,
            matures: toutes.filter(x => x.a.iv >= 21).length,
            calendrier: [...cal.keys()].sort((a, b) => a - b).map(k => ({jour: jour(k), formes: cal.get(k)!})),
            toutes: toutes.map(x => ({...x, note: x.a.h.length ? x.a.h[x.a.h.length - 1][2] : 0,
                historique: x.a.h.slice(-10).map(z => NOTES[z[2]].pastille + z[1] + '%').join('  ')})),
        };
    });

    constructor(protected conj: ConjugaisonService) {
    }

    reinitialiser() {
        if (!this.confirmer()) {
            this.confirmer.set(true);
            return;
        }
        this.conj.reinitialiserAnki();
        this.confirmer.set(false);
    }
}
