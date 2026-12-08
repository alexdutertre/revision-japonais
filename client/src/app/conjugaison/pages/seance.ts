import {Component, OnDestroy, Signal, computed, effect, signal, untracked} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {ConjugaisonService, SeanceConj} from '../conjugaison.service';
import {QuestionConj, TY, nomForme, nzj} from '../moteur-conj';
import {NOTES, quand} from '../../moteur/anki';

type Etape = 'question' | 'comparer' | 'fini';

@Component({
    selector: 'app-conj-seance',
    imports: [FormsModule, RouterLink],
    templateUrl: './seance.html'
})
export class ConjSeance implements OnDestroy {
    readonly TY = TY as Record<string, string>;
    readonly NOTES = NOTES;
    readonly quand = quand;
    readonly nomForme = nomForme;
    readonly etoiles = (w?: number) => '★'.repeat(w || 1);
    readonly s: Signal<SeanceConj | null>;
    readonly q = computed(() => this.s()?.q ?? null);
    readonly etape = signal<Etape>('question');
    readonly choix = signal(-1);
    readonly message = signal('');
    readonly restant = signal<number | null>(null);
    saisie = '';
    private minuterie: ReturnType<typeof setInterval> | undefined;

    readonly resultat = computed(() => {
        const s = this.s();
        if (!s?.fini) return null;
        if (s.anki) {
            const b = s.bilan ?? [], tw = b.reduce((a, x) => a + x.sw, 0), tp = b.reduce((a, x) => a + x.sp, 0);
            return {pct: tw ? Math.round(tp / tw * 100) : 0, tp, tw, aRevoir: [] as string[]};
        }
        const n = s.hist.length;
        return {pct: n ? Math.round(s.sc / n * 100) : 0, tp: s.sc, tw: n,
            aRevoir: [...new Set(s.hist.filter(h => !h.ok).map(h => h.q.v))]};
    });

    constructor(protected conj: ConjugaisonService, private router: Router) {
        this.s = conj.seance;
        if (!this.s()) {
            this.router.navigate(['/conjugaison']);
        }
        effect(() => {
            const q = this.q();
            untracked(() => this.preparer(q));
        });
    }

    ngOnDestroy() {
        clearInterval(this.minuterie);
    }

    private preparer(q: QuestionConj | null) {
        clearInterval(this.minuterie);
        this.etape.set('question');
        this.choix.set(-1);
        this.message.set('');
        this.saisie = '';
        this.restant.set(null);
        const tm = this.conj.reglages().tm;
        if (q && tm) {
            const fin = Date.now() + tm * 1000;
            const tic = () => {
                const r = Math.ceil((fin - Date.now()) / 1000);
                this.restant.set(Math.max(r, 0));
                if (r <= 0) this.expirer();
            };
            tic();
            this.minuterie = setInterval(tic, 250);
        }
    }

    get repondu() {
        return this.etape() === 'fini';
    }

    choisir(k: number) {
        const q = this.q();
        if (!q?.o || this.etape() !== 'question') return;
        clearInterval(this.minuterie);
        const ok = k >= 0 && !!q.o[k].ok;
        this.choix.set(k);
        this.conj.repondre(ok, k >= 0 ? q.o[k].h.replace(/<rt>.*?<\/rt>|<[^>]+>/g, '') : null);
        this.message.set(k < 0 ? '⏱ Temps écoulé.' : ok ? '✅ Correct !' : '❌ Raté.');
        this.etape.set('fini');
    }

    verifier() {
        const q = this.q();
        const v = this.saisie.trim();
        if (!q || this.etape() !== 'question' || !v) return;
        clearInterval(this.minuterie);
        if (q.acc && q.acc.some(a => nzj(a) == nzj(v))) return this.compter(true);
        if (!q.ai) return this.compter(false);
        this.etape.set('comparer');
    }

    compter(ok: boolean, prefixe = '') {
        this.conj.repondre(ok, this.saisie.trim() || null);
        this.message.set(prefixe + (ok ? '✅ Correct !' : '❌ Raté.'));
        this.etape.set('fini');
    }

    private expirer() {
        const q = this.q();
        if (!q || this.etape() !== 'question') return;
        clearInterval(this.minuterie);
        if (q.o) this.choisir(-1);
        else this.compter(false, '⏱ Temps écoulé. ');
    }

    suivant() {
        this.conj.suivant();
        window.scrollTo({top: 0});
    }

    arreter() {
        clearInterval(this.minuterie);
        this.conj.terminer();
    }

    rejouer() {
        if (this.s()?.anki) {
            if (this.conj.demarrerAnki() !== 'ok') this.router.navigate(['/conjugaison']);
        } else {
            this.conj.demarrer();
        }
        window.scrollTo({top: 0});
    }
}
