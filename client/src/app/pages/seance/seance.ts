import {Component, OnDestroy, Signal, computed, effect, signal, untracked} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {RevisionService, Seance} from '../../services/revision';
import {Question, TYPES, fm, noterOrdre, noterUtilisations, nz} from '../../moteur/moteur';
import {NOTES, quand} from '../../moteur/anki';

type Etape = 'question' | 'comparer' | 'auto' | 'fini';

@Component({
    selector: 'app-seance',
    imports: [FormsModule, RouterLink],
    templateUrl: './seance.html',
    styleUrl: './seance.scss'
})
export class SeancePage implements OnDestroy {
    readonly TYPES = TYPES;
    readonly NOTES = NOTES;
    readonly fm = fm;
    readonly quand = quand;
    readonly etoiles = (w?: number) => '★'.repeat(w || 1);

    readonly s: Signal<Seance | null>;
    readonly q = computed(() => this.s()?.q ?? null);

    // État de la question en cours
    readonly etape = signal<Etape>('question');
    readonly choix = signal(-1);
    readonly message = signal('');
    readonly tempsEcoule = signal(false);
    readonly restant = signal<number | null>(null);
    saisie = '';
    readonly places = signal<(number | null)[]>([null, null, null, null]);
    readonly cochees = signal<boolean[]>([]);
    readonly trouvees = signal<boolean[]>([]);
    readonly erreursSeules = signal(false);
    private minuterie: ReturnType<typeof setInterval> | undefined;

    readonly resultat = computed(() => {
        const s = this.s();
        if (!s?.fini) {
            return null;
        }
        if (s.anki) {
            const b = s.bilan ?? [];
            const tw = b.reduce((a, x) => a + x.sw, 0), tp = b.reduce((a, x) => a + x.sp, 0);
            return {pct: tw ? Math.round(tp / tw * 100) : 0, tp, tw, n: s.hist.length, aRevoir: [] as string[]};
        }
        const n = s.hist.length;
        return {pct: n ? Math.round(s.sc / n * 100) : 0, tp: s.sc, tw: n, n,
            aRevoir: [...new Set(s.hist.filter(h => h.pts < 1).map(h => h.q.t.n))]};
    });
    readonly revue = computed(() => (this.s()?.hist ?? []).map((r, i) => ({r, i}))
        .filter(x => !this.erreursSeules() || x.r.pts < 1));

    constructor(protected rev: RevisionService, private router: Router) {
        this.s = rev.seance;
        if (!this.s()) {
            this.router.navigate(['/grammaire']);
        }
        // Nouvelle question : on remet l'état à zéro et on lance le chrono
        effect(() => {
            const q = this.q();
            untracked(() => this.preparer(q));
        });
    }

    ngOnDestroy() {
        this.arreterChrono();
    }

    private preparer(q: Question | null) {
        this.arreterChrono();
        this.etape.set('question');
        this.choix.set(-1);
        this.message.set('');
        this.tempsEcoule.set(false);
        this.saisie = '';
        this.places.set([null, null, null, null]);
        this.cochees.set(q ? q.opts.map(() => false) : []);
        this.trouvees.set(q?.L ? q.L.map(() => false) : []);
        this.restant.set(null);
        const tm = this.rev.reglages().tm || 0;
        if (q && tm && q.type !== 'read') {
            const fin = Date.now() + tm * 1000;
            const tic = () => {
                const r = Math.ceil((fin - Date.now()) / 1000);
                this.restant.set(Math.max(r, 0));
                if (r <= 0) {
                    this.expirer();
                }
            };
            tic();
            this.minuterie = setInterval(tic, 250);
        }
    }

    private arreterChrono() {
        clearInterval(this.minuterie);
        this.minuterie = undefined;
    }

    get repondu(): boolean {
        return this.etape() === 'fini';
    }

    // ---- QCM ----

    choisir(k: number) {
        const q = this.q();
        if (!q || this.etape() !== 'question') return;
        this.arreterChrono();
        const ok = q.opts[k] === q.ans;
        this.choix.set(k);
        this.rev.repondre(ok, q.opts[k]);
        this.message.set(ok ? '✅ Correct !' : '❌ Raté.');
        this.etape.set('fini');
    }

    // ---- Réponse écrite (thème, version) ----

    verifierEcrit() {
        const q = this.q();
        if (!q || this.etape() !== 'question' || !this.saisie.trim()) return;
        this.arreterChrono();
        if (nz(this.saisie) === nz(q.ans)) {
            this.compter(true);
        } else {
            this.etape.set('comparer');
        }
    }

    compter(ok: boolean) {
        this.rev.repondre(ok, this.saisie);
        this.message.set(ok ? '✅ Correct !' : '❌ Raté.');
        this.etape.set('fini');
    }

    // ---- Utilisations ----

    basculerCase(k: number) {
        if (this.etape() !== 'question') return;
        this.cochees.update(c => c.map((x, i) => (i === k ? !x : x)));
    }

    validerUtilisations() {
        const q = this.q();
        if (!q || this.etape() !== 'question') return;
        this.arreterChrono();
        const cochees = q.opts.filter((_, k) => this.cochees()[k]);
        const {pts, bonnes, fausses} = noterUtilisations(q, cochees);
        const n = q.L!.length;
        this.rev.repondre(pts === 1, cochees.join(' · ') || null, pts);
        this.message.set((this.tempsEcoule() ? '⏱ Temps écoulé. ' : '') + (pts === 1
            ? '✅ Toutes trouvées : 1 point.'
            : `${pts > 0 ? '🟡' : '❌'} ${bonnes} / ${n} bonne(s) cochée(s)${fausses ? `, ${fausses} cochée(s) à tort` : ''} : ${fm(pts)} point.`));
        this.etape.set('fini');
    }

    ecrireUtilisations() {
        if (this.etape() !== 'question') return;
        this.arreterChrono();
        this.etape.set('auto');
    }

    basculerTrouvee(k: number) {
        this.trouvees.update(c => c.map((x, i) => (i === k ? !x : x)));
    }

    finirUtilisations() {
        const q = this.q()!;
        const g = this.trouvees().filter(Boolean).length, n = q.L!.length, pts = g / n;
        this.rev.repondre(g === n, this.saisie.trim() || null, pts);
        this.message.set(g === n ? '✅ Toutes trouvées : 1 point.'
            : `${g ? '🟡' : '❌'} ${g} / ${n} trouvée(s) : ${fm(pts)} point.`);
        this.etape.set('fini');
    }

    // ---- Ordre des mots ----

    placer(i: number) {
        if (this.etape() !== 'question') return;
        const p = this.places();
        const j = p.indexOf(null);
        if (j < 0 || p.includes(i)) return;
        this.places.set(p.map((x, k) => (k === j ? i : x)));
    }

    retirer(j: number) {
        if (this.etape() !== 'question') return;
        this.places.update(p => p.map((x, k) => (k === j ? null : x)));
    }

    morceau(j: number): string {
        const q = this.q()!, x = this.places()[j];
        return x == null ? (j === q.k ? '★' : '＿＿＿') : q.opts[x];
    }

    morceauJuste(j: number): boolean {
        const q = this.q()!, x = this.places()[j];
        return x != null && q.opts[x] === q.chunks![j];
    }

    validerOrdre() {
        const q = this.q();
        if (!q || this.etape() !== 'question') return;
        if (!this.tempsEcoule() && this.places().includes(null)) return;
        this.arreterChrono();
        const u = this.places().map(x => (x == null ? null : q.opts[x]));
        const pts = noterOrdre(q, u);
        const phrase = (q.pre || '') + u.map(x => x || '＿＿＿').join('') + (q.suf || '');
        this.rev.repondre(pts === 1, u.some(Boolean) ? phrase : null, pts);
        this.message.set((this.tempsEcoule() ? '⏱ Temps écoulé. ' : '') + (pts === 1 ? '✅ Parfait : 1 point.'
            : pts === 0.5 ? '🟡 La place ★ est correcte, mais l\'ordre des autres morceaux ne l\'est pas : 0,5 point.'
                : '❌ 0 point.'));
        this.saisie = phrase;
        this.etape.set('fini');
    }

    // ---- Temps écoulé ----

    private expirer() {
        const q = this.q();
        if (!q || this.etape() !== 'question') return;
        this.arreterChrono();
        this.tempsEcoule.set(true);
        if (q.type === 'order') return this.validerOrdre();
        if (q.type === 'usage') return q.free ? this.ecrireUtilisations() : this.validerUtilisations();
        if (q.free) {
            const ok = !!this.saisie.trim() && nz(this.saisie) === nz(q.ans);
            this.rev.repondre(ok, this.saisie || null);
            this.message.set('⏱ Temps écoulé. ' + (ok ? '✅ Ta réponse était correcte.' : '❌'));
        } else {
            this.rev.repondre(false, null);
            this.message.set('⏱ Temps écoulé.');
        }
        this.etape.set('fini');
    }

    // ---- Navigation ----

    async suivant() {
        await this.rev.suivant();
        window.scrollTo({top: 0});
    }

    arreter() {
        this.arreterChrono();
        this.rev.terminer();
    }

    rejouer() {
        if (this.s()?.anki) {
            if (!this.rev.demarrerAnki()) {
                this.router.navigate(['/grammaire']);
            }
        } else {
            this.rev.demarrer();
        }
        window.scrollTo({top: 0});
    }

    pastille(pts: number): string {
        return pts === 1 ? '✅' : pts > 0 ? '🟡' : '❌';
    }
}
