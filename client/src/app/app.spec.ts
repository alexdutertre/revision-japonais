import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';
import {App} from './app';

describe('App', () => {
    beforeEach(async () => {
        localStorage.clear();
        await TestBed.configureTestingModule({
            imports: [App],
            providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
        }).compileComponents();
    });

    it('se crée', () => {
        expect(TestBed.createComponent(App).componentInstance).toBeTruthy();
    });

    it('n\'affiche pas la barre de navigation sans utilisateur connecté', () => {
        const fixture = TestBed.createComponent(App);
        fixture.detectChanges();
        expect((fixture.nativeElement as HTMLElement).querySelector('app-topbar')).toBeNull();
    });
});
