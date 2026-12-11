#!/usr/bin/python3
"""Connexion et identification par jeton (en-tête Bearer).

Pas de cookie : l'API n'accepte que l'en-tête Authorization, donc aucune
requête forgée depuis un autre site ne peut agir au nom d'un utilisateur.

Il n'y a pas d'inscription libre : les comptes sont créés par un administrateur
(voir admin_utilisateurs.py et creer_admin.py).
"""
import hashlib
import hmac
import secrets
import threading
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field
from sqlalchemy import func

from models import Jeton, Utilisateur, storage

# Connexion glissante : chaque utilisation repousse l'expiration à 30 jours ;
# on n'est déconnecté qu'après 30 jours sans ouvrir l'application.
DUREE_JETON = timedelta(days=30)
# Au plus une écriture par jeton et par jour pour le prolonger
INTERVALLE_PROLONGATION = timedelta(days=1)

# Paramètres scrypt (≈ 16 Mo de mémoire par hash)
SCRYPT_N, SCRYPT_R, SCRYPT_P = 2 ** 14, 8, 1
# Nombre maximal de hachages simultanés : borne la mémoire utilisée par une
# rafale de tentatives de connexion (en plus de la limite de débit de nginx).
_LIMITE_SCRYPT = threading.BoundedSemaphore(4)


def _scrypt(mot_de_passe: str, sel: bytes, n: int, r: int, p: int) -> bytes:
    with _LIMITE_SCRYPT:
        return hashlib.scrypt(mot_de_passe.encode(), salt=sel, n=n, r=r, p=p)


def hacher_mot_de_passe(mot_de_passe: str) -> str:
    sel = secrets.token_bytes(16)
    cle = _scrypt(mot_de_passe, sel, SCRYPT_N, SCRYPT_R, SCRYPT_P)
    return f"scrypt${SCRYPT_N}${SCRYPT_R}${SCRYPT_P}${sel.hex()}${cle.hex()}"


def verifier_mot_de_passe(mot_de_passe: str, hash_stocke: str | None) -> bool:
    if not hash_stocke:
        return False
    _, n, r, p, sel, cle = hash_stocke.split("$")
    calcul = _scrypt(mot_de_passe, bytes.fromhex(sel), int(n), int(r), int(p))
    return hmac.compare_digest(calcul.hex(), cle)


# Sert à faire le même calcul quand le nom est inconnu, pour que le temps de
# réponse ne révèle pas quels noms d'utilisateur existent.
_HASH_FACTICE = hacher_mot_de_passe(secrets.token_hex(16))


def hacher_jeton(jeton: str) -> str:
    return hashlib.sha256(jeton.encode()).hexdigest()


def trouver_par_nom(nom: str) -> Utilisateur | None:
    """Les noms d'utilisateur ne tiennent pas compte de la casse."""
    trouves = storage.query(Utilisateur, func.lower(Utilisateur.nom) == nom.strip().lower())
    return trouves[0] if trouves else None


def creer_jeton(utilisateur: Utilisateur) -> str:
    jeton = secrets.token_urlsafe(32)
    Jeton(hash=hacher_jeton(jeton), utilisateur_id=utilisateur.id,
          expire_le=datetime.now() + DUREE_JETON).new()
    return jeton


_bearer = HTTPBearer(auto_error=False)


def utilisateur_du_jeton(brut: str) -> Utilisateur | None:
    """Utilisateur d'un jeton valide, sinon None (un jeton expiré est supprimé)."""
    jeton = storage.get(Jeton, hacher_jeton(brut))
    if jeton is None:
        return None
    maintenant = datetime.now()
    if jeton.expire_le < maintenant:
        jeton.delete()
        return None
    if jeton.expire_le < maintenant + DUREE_JETON - INTERVALLE_PROLONGATION:
        jeton.expire_le = maintenant + DUREE_JETON
        jeton.save()
    return storage.get(Utilisateur, jeton.utilisateur_id)


def utilisateur_optionnel(
    cred: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> Utilisateur | None:
    """Utilisateur du jeton envoyé ; None sans jeton ; 401 si jeton invalide."""
    if cred is None:
        return None
    utilisateur = utilisateur_du_jeton(cred.credentials)
    if utilisateur is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expirée ou invalide",
                            headers={"WWW-Authenticate": "Bearer"})
    return utilisateur


def utilisateur_courant(
    utilisateur: Utilisateur | None = Depends(utilisateur_optionnel),
) -> Utilisateur:
    """Comme utilisateur_optionnel, mais la connexion est obligatoire."""
    if utilisateur is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Connexion requise",
                            headers={"WWW-Authenticate": "Bearer"})
    return utilisateur


def admin_requis(utilisateur: Utilisateur = Depends(utilisateur_courant)) -> Utilisateur:
    """Connexion obligatoire avec un compte administrateur."""
    if not utilisateur.admin:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Réservé aux administrateurs")
    return utilisateur


class Connexion(BaseModel):
    nom: str
    mot_de_passe: str


def reponse_session(utilisateur: Utilisateur) -> dict:
    return {"jeton": creer_jeton(utilisateur), "utilisateur": utilisateur.to_dict()}


router = APIRouter(prefix="/auth")


@router.post("/connexion")
def connexion(donnees: Connexion):
    storage.delete_where(Jeton, Jeton.expire_le < datetime.now())  # ménage
    utilisateur = trouver_par_nom(donnees.nom)
    hash_stocke = utilisateur.mot_de_passe_hash if utilisateur else _HASH_FACTICE
    if not verifier_mot_de_passe(donnees.mot_de_passe, hash_stocke) or utilisateur is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Nom ou mot de passe incorrect")
    return reponse_session(utilisateur)


@router.post("/deconnexion", status_code=status.HTTP_204_NO_CONTENT)
def deconnexion(cred: HTTPAuthorizationCredentials | None = Depends(_bearer)):
    if cred is not None:
        jeton = storage.get(Jeton, hacher_jeton(cred.credentials))
        if jeton is not None:
            jeton.delete()


class ChangementMotDePasse(BaseModel):
    ancien: str
    nouveau: str = Field(min_length=8, max_length=128)


@router.post("/mot-de-passe", status_code=status.HTTP_204_NO_CONTENT)
def changer_mot_de_passe(
    donnees: ChangementMotDePasse,
    utilisateur: Utilisateur = Depends(utilisateur_courant),
    cred: HTTPAuthorizationCredentials = Depends(_bearer),
):
    """Change le mot de passe et déconnecte les autres appareils.

    Erreur 400 (et non 401) si l'ancien mot de passe est faux : la session
    reste valide, le front ne doit pas déconnecter l'utilisateur.
    """
    if not verifier_mot_de_passe(donnees.ancien, utilisateur.mot_de_passe_hash):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Mot de passe actuel incorrect")
    if donnees.nouveau == donnees.ancien:
        raise HTTPException(status.HTTP_400_BAD_REQUEST,
                            "Le nouveau mot de passe doit être différent de l'actuel")
    utilisateur.mot_de_passe_hash = hacher_mot_de_passe(donnees.nouveau)
    utilisateur.save()

    jeton_actuel = hacher_jeton(cred.credentials)
    for jeton in storage.find(Jeton, utilisateur_id=utilisateur.id):
        if jeton.hash != jeton_actuel:
            jeton.delete()


@router.get("/moi")
def moi(utilisateur: Utilisateur = Depends(utilisateur_courant)):
    return utilisateur.to_dict()
