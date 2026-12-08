import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';
import {Utilisateur} from '../entities/utilisateur';
import {NotionImportee} from '../moteur/moteur';

export interface NouvelUtilisateur {
    nom: string;
    email: string | null;
    mot_de_passe: string;
    admin: boolean;
}

export interface ModificationUtilisateur {
    admin?: boolean;
    mot_de_passe?: string;
}

export interface ResultatImport {
    notion: NotionImportee;
    creee: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private baseUrl = `${environment.apiUrl}/admin`;

    constructor(private http: HttpClient) {
    }

    // ---- Notions importées ----

    listerNotions(): Observable<NotionImportee[]> {
        return this.http.get<NotionImportee[]>(`${this.baseUrl}/notions`);
    }

    importerFiche(fichier: File, niveau: string): Observable<ResultatImport> {
        const donnees = new FormData();
        donnees.append('fichier', fichier, fichier.name);
        donnees.append('niveau', niveau);
        return this.http.post<ResultatImport>(`${this.baseUrl}/notions/import`, donnees);
    }

    modifierNotion(notion: NotionImportee): Observable<NotionImportee> {
        return this.http.put<NotionImportee>(`${this.baseUrl}/notions/${notion.id}`, notion);
    }

    supprimerNotion(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/notions/${id}`);
    }

    // ---- Utilisateurs ----

    listerUtilisateurs(): Observable<Utilisateur[]> {
        return this.http.get<Utilisateur[]>(`${this.baseUrl}/utilisateurs`);
    }

    creerUtilisateur(utilisateur: NouvelUtilisateur): Observable<Utilisateur> {
        return this.http.post<Utilisateur>(`${this.baseUrl}/utilisateurs`, utilisateur);
    }

    modifierUtilisateur(id: string, modif: ModificationUtilisateur): Observable<Utilisateur> {
        return this.http.put<Utilisateur>(`${this.baseUrl}/utilisateurs/${id}`, modif);
    }

    supprimerUtilisateur(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/utilisateurs/${id}`);
    }
}
