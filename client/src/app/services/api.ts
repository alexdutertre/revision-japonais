import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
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

    progression(): Observable<Record<string, unknown>> {
        return this.http.get<Record<string, unknown>>(`${this.baseUrl}/progression`);
    }

    enregistrerProgression(cle: string, valeur: unknown): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/progression/${cle}`, valeur);
    }
}
