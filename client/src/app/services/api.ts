import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable, map} from 'rxjs';
import {environment} from '../../environments/environment';
import {NotionImportee} from '../moteur/moteur';

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private baseUrl = environment.apiUrl;

    constructor(private http: HttpClient) {
    }

    /** Notions importées publiées (les notions d'origine sont dans le front). */
    notions(): Observable<NotionImportee[]> {
        return this.http.get<NotionImportee[]>(`${this.baseUrl}/notions`);
    }

    /** Nom du service de traduction configuré sur le serveur, ou null. */
    serviceDeTraduction(): Observable<string | null> {
        return this.http.get<{ service: string | null }>(`${this.baseUrl}/traduction`)
            .pipe(map(r => r.service));
    }

    /** Traductions japonais → français, dans l'ordre (50 phrases au plus). */
    traduire(textes: string[]): Observable<string[]> {
        return this.http.post<{ traductions: string[] }>(`${this.baseUrl}/traduction`, {textes})
            .pipe(map(r => r.traductions));
    }

    progression(): Observable<Record<string, unknown>> {
        return this.http.get<Record<string, unknown>>(`${this.baseUrl}/progression`);
    }

    enregistrerProgression(cle: string, valeur: unknown): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/progression/${cle}`, valeur);
    }
}
