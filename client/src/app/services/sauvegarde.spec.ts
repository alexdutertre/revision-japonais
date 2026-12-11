import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';
import {environment} from '../../environments/environment';
import {SauvegardeService} from './sauvegarde';

describe('SauvegardeService', () => {
    let sauvegarde: SauvegardeService;
    let http: HttpTestingController;
    const url = `${environment.apiUrl}/progression/anki`;

    beforeEach(() => {
        jasmine.clock().install();
        localStorage.clear();
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
        });
        sauvegarde = TestBed.inject(SauvegardeService);
        http = TestBed.inject(HttpTestingController);
        TestBed.tick();  // effet initial (compte courant)
    });

    afterEach(() => {
        http.verify();
        jasmine.clock().uninstall();
    });

    it('regroupe les changements rapprochés en un seul envoi de la dernière valeur', () => {
        let valeur = {a: 1};
        sauvegarde.enregistrer('anki', () => valeur);
        valeur = {a: 2};
        sauvegarde.enregistrer('anki', () => valeur);
        expect(sauvegarde.enAttente(['anki'])).toBeTrue();
        jasmine.clock().tick(800);
        const req = http.expectOne(url);
        expect(req.request.body).toEqual({a: 2});
        req.flush(null);
        expect(sauvegarde.enAttente(['anki'])).toBeFalse();
    });

    it('après un échec, prévient et réessaie jusqu\'à la réussite', () => {
        sauvegarde.enregistrer('anki', () => ({a: 1}));
        jasmine.clock().tick(800);
        http.expectOne(url).flush(null, {status: 0, statusText: 'Réseau'});
        expect(sauvegarde.echec()).toBeTrue();
        expect(sauvegarde.enAttente(['anki'])).toBeTrue();

        jasmine.clock().tick(15_000);
        http.expectOne(url).flush(null);
        expect(sauvegarde.echec()).toBeFalse();
        expect(sauvegarde.enAttente(['anki'])).toBeFalse();
    });

    it('ne renvoie pas une donnée refusée par le serveur', () => {
        sauvegarde.enregistrer('anki', () => ({a: 1}));
        jasmine.clock().tick(800);
        http.expectOne(url).flush(null, {status: 413, statusText: 'Trop gros'});
        expect(sauvegarde.echec()).toBeFalse();
        expect(sauvegarde.enAttente(['anki'])).toBeFalse();
        jasmine.clock().tick(20_000);
        http.expectNone(url);
    });
});
