import {Component, computed, signal} from '@angular/core';
import {RouterLink} from '@angular/router';
import {RevisionService} from '../../services/revision';
import {JOUR, NOTES, quand} from '../../moteur/anki';

@Component({
    selector: 'app-progression',
    imports: [RouterLink],
    templateUrl: './progression.html',
    styles: ['.ligne { display: flex; justify-content: space-between; gap: 8px; align-items: center; } .card.court { padding: 10px 14px; }']
})
export class Progression {
    readonly NOTES = NOTES;
    readonly quand = quand;
    readonly confirmer = signal(false);

    readonly donnees = computed(() => {
        this.rev.version();
        const maintenant = Date.now(), cartes = this.rev.anki;
        const toutes = this.rev.notionsVues().map(x => ({n: x.n, a: cartes[x.n]}))
            .sort((x, y) => x.a.due - y.a.due);
        const d0 = new Date();
        d0.setHours(0, 0, 0, 0);
        const cal = new Map<number, string[]>();
        for (const x of toutes) {
            const k = x.a.due <= maintenant ? 0 : Math.max(0, Math.floor((x.a.due - d0.getTime()) / JOUR));
            cal.set(k, [...(cal.get(k) ?? []), x.n]);
        }
        const jour = (k: number) => k === 0 ? 'Aujourd\'hui (et en retard)' : k === 1 ? 'Demain'
            : new Date(d0.getTime() + k * JOUR).toLocaleDateString('fr-FR', {weekday: 'long', day: 'numeric', month: 'long'});
        return {
            nouvelles: this.rev.moteur.actives().filter(t => !cartes[t.n]).length,
            aRevoir: toutes.filter(x => x.a.due <= maintenant).length,
            apprentissage: toutes.filter(x => x.a.iv < 1).length,
            jeunes: toutes.filter(x => x.a.iv >= 1 && x.a.iv < 21).length,
            matures: toutes.filter(x => x.a.iv >= 21).length,
            calendrier: [...cal.keys()].sort((a, b) => a - b).map(k => ({jour: jour(k), notions: cal.get(k)!})),
            toutes: toutes.map(x => ({...x, note: x.a.h.length ? x.a.h[x.a.h.length - 1][2] : 0,
                historique: x.a.h.slice(-10).map(z => NOTES[z[2]].pastille + z[1] + '%').join('  ')})),
        };
    });

    constructor(protected rev: RevisionService) {
    }

    reinitialiser() {
        if (!this.confirmer()) {
            this.confirmer.set(true);
            return;
        }
        this.rev.reinitialiserAnki();
        this.confirmer.set(false);
    }
}
