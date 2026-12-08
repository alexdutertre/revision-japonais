import {MoteurConj, TY, TypeConj} from './moteur-conj';

describe('MoteurConj', () => {
    it('fabrique des questions de tous les types avec une bonne réponse', () => {
        const m = new MoteurConj();
        m.reglages.ty = Object.keys(TY) as TypeConj[];
        const vus = new Set<string>();
        for (let i = 0; i < 300; i++) {
            const q = m.construire();
            vus.add(q.t);
            if (q.o) {
                expect(q.o.some(o => o.ok)).toBeTrue();
            } else {
                expect(q.acc?.length).toBeGreaterThan(0);
            }
        }
        expect(vus.size).toBe(Object.keys(TY).length);
    });

    it('prépare 4 questions par forme pour le mode Anki', () => {
        const m = new MoteurConj();
        const k = m.clesAnki()[0];
        const qs = m.specifications(k).map(sp => m.construireSpec(sp));
        expect(qs.map(q => q.w)).toEqual([1, 2, 2, 3]);
        expect(qs.every(q => q.key === k)).toBeTrue();
    });
});
