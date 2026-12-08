export interface Utilisateur {
    id: string;
    nom: string;
    email: string | null;
    admin: boolean;
    created_at: string;
    updated_at: string;
}

export interface Session {
    jeton: string;
    utilisateur: Utilisateur;
}
