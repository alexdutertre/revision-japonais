import {A_TRADUIRE, Moteur, NotionImportee, TOUS_LES_TYPES, noterOrdre, noterUtilisations} from './moteur';
import {proposerModeles, rendreModele, verifierModele} from './modeles';
import {bilanSeance, ivMax, mettreAJour, DonneesAnki} from './anki';

const IMPORTEE: NotionImportee = {
    id: 'x', niveau: 'N3', nom: '〜ために（essai）', sens: 'But d\'une action', note: '', publiee: true, fichier: null,
    utilisations: ['Verbe (forme dictionnaire) + ために', 'Nom + のために'],
    exemples: [{ja: '健康のために毎日ジョギングをしています。', fr: 'Je fais du footing pour ma santé.'}],
    modeles: ['{v.d}ために、{w.s}ます。'],
};

describe('Moteur', () => {
    it('fabrique des questions valides de tous les types', () => {
        const m = new Moteur();
        const vus = new Set<string>();
        for (let i = 0; i < 400; i++) {
            const q = m.construire();
            vus.add(q.type);
            if (!q.free && q.type !== 'usage') {
                expect(q.opts).toContain(q.ans);
            }
        }
        expect([...vus].sort()).toEqual([...TOUS_LES_TYPES].sort());
    });

    it('intègre une notion importée (exemples sans traduction automatique)', () => {
        const m = new Moteur();
        m.definirImportees([IMPORTEE]);
        const t = m.toutes().find(x => x.n === IMPORTEE.nom)!;
        expect(t.l).toBe('N3');
        expect(m.usages(t)).toEqual(IMPORTEE.utilisations);
        for (const sp of m.specifications(t)) {
            const q = m.construireSpec(sp);
            expect(JSON.stringify(q)).not.toContain(A_TRADUIRE);
        }
    });

    it('marque les phrases générées à traduire quand la traduction est disponible', () => {
        const m = new Moteur();
        m.traductionDisponible = true;
        m.definirImportees([{...IMPORTEE, exemples: []}]);
        const t = m.toutes().find(x => x.n === IMPORTEE.nom)!;
        expect(t.f!()[1].startsWith(A_TRADUIRE)).toBeTrue();
    });

    it('ignore une notion importée qui porte le nom d\'une notion d\'origine', () => {
        const m = new Moteur();
        const avant = m.toutes().length;
        m.definirImportees([{...IMPORTEE, nom: '〜ために'}]);
        expect(m.toutes().length).toBe(avant);
    });
});

describe('Notation', () => {
    it('utilisations : points partiels, pénalité des fausses', () => {
        const q: any = {L: ['a', 'b']};
        expect(noterUtilisations(q, ['a', 'b']).pts).toBe(1);
        expect(noterUtilisations(q, ['a']).pts).toBe(0.5);
        expect(noterUtilisations(q, ['a', 'c']).pts).toBe(0);
    });

    it('ordre des mots : 1, 0,5 si seule la place ★ est juste', () => {
        const q: any = {chunks: ['A', 'B', 'C', 'D'], k: 1};
        expect(noterOrdre(q, ['A', 'B', 'C', 'D'])).toBe(1);
        expect(noterOrdre(q, ['C', 'B', 'A', 'D'])).toBe(0.5);
        expect(noterOrdre(q, ['B', 'A', 'C', 'D'])).toBe(0);
    });
});

describe('Modèles de phrases', () => {
    it('propose des modèles à partir des constructions de la fiche', () => {
        expect(proposerModeles(['Verbe (forme て) + から'])).toEqual(['{v.te}から、{w.s}ます。']);
        expect(proposerModeles(['Nom + が欲しい'])).toEqual(['{n}が欲しいです。']);
        expect(proposerModeles(['Verbe (forme ない) + ないで'])).toEqual(['{v.nai}ないで、{w.s}ます。']);
        expect(proposerModeles(['Verbe (forme dictionnaire) + つもりだ'])).toEqual(['{v.d}つもりです。']);
        expect(proposerModeles(['Partie 1 + から + partie 2'])).toEqual([]);
    });

    it('vérifie et remplit les emplacements', () => {
        expect(verifierModele('{v.te}から、{w.s}ます。')).toEqual([]);
        expect(verifierModele('{v.xx}です。').length).toBe(1);
        const phrase = rendreModele('{v.te}から、{w.s}ます。');
        expect(phrase).not.toContain('{');
        expect(phrase.endsWith('ます。')).toBeTrue();
    });
});

describe('Anki', () => {
    it('planifie selon la note', () => {
        const c: DonneesAnki = {};
        expect(mettreAJour(c, 'n', 0.3, 0).due).toBe(6e5);
        expect(mettreAJour(c, 'n', 1, 0).iv).toBe(4);
        expect(c['n'].h.length).toBe(2);
    });

    it('plafonne l\'intervalle (60 jours par défaut, réglable)', () => {
        const c: DonneesAnki = {};
        let iv = 0;
        for (let k = 0; k < 8; k++) iv = mettreAJour(c, 'n', 1, 0).iv;
        expect(iv).toBe(60);
        expect(c['n'].due).toBe(60 * 864e5);
        const d: DonneesAnki = {};
        for (let k = 0; k < 8; k++) iv = mettreAJour(d, 'n', 1, 0, 14).iv;
        expect(iv).toBe(14);
        expect(ivMax(undefined)).toBe(60);
        expect(ivMax(0)).toBe(60);
        expect(ivMax(45)).toBe(45);
    });

    it('pondère le bilan par la difficulté', () => {
        const t: any = {n: 'x'};
        const b = bilanSeance({}, [
            {q: {t, w: 1} as any, mine: null, ok: true, pts: 1},
            {q: {t, w: 3} as any, mine: null, ok: false, pts: 0},
        ]);
        expect(b[0].sc).toBeCloseTo(0.25);
    });
});
