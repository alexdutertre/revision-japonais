#!/usr/bin/python3
"""Gestion des comptes par les administrateurs (pas d'inscription libre)."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from api.v1.auth import admin_requis, hacher_mot_de_passe, trouver_par_nom
from models import Jeton, Utilisateur, storage

router = APIRouter(prefix="/admin/utilisateurs")

DEJA_UTILISE = "Ce nom ou cet email est déjà utilisé"


class NouvelUtilisateur(BaseModel):
    nom: str = Field(min_length=2, max_length=128)
    email: str | None = Field(default=None, max_length=255)
    mot_de_passe: str = Field(min_length=8, max_length=128)
    admin: bool = False


class ModificationUtilisateur(BaseModel):
    admin: bool | None = None
    mot_de_passe: str | None = Field(default=None, min_length=8, max_length=128)


def get_utilisateur(id: str) -> Utilisateur:
    utilisateur = storage.get(Utilisateur, id)
    if utilisateur is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Utilisateur introuvable")
    return utilisateur


@router.get("")
def lister_utilisateurs(_: Utilisateur = Depends(admin_requis)):
    return sorted((u.to_dict() for u in storage.all(Utilisateur).values()),
                  key=lambda u: u["nom"].lower())


@router.post("", status_code=status.HTTP_201_CREATED)
def creer_utilisateur(donnees: NouvelUtilisateur, _: Utilisateur = Depends(admin_requis)):
    nom = donnees.nom.strip()
    email = (donnees.email or "").strip().lower() or None
    if len(nom) < 2:
        raise HTTPException(422, "Nom trop court")
    if trouver_par_nom(nom) or (email and storage.query(
            Utilisateur, func.lower(Utilisateur.email) == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, DEJA_UTILISE)
    utilisateur = Utilisateur(nom=nom, email=email, admin=donnees.admin,
                              mot_de_passe_hash=hacher_mot_de_passe(donnees.mot_de_passe))
    try:
        utilisateur.new()
    except IntegrityError:  # création simultanée du même nom
        raise HTTPException(status.HTTP_409_CONFLICT, DEJA_UTILISE)
    return utilisateur.to_dict()


@router.put("/{id}")
def modifier_utilisateur(id: str, modif: ModificationUtilisateur,
                         moi: Utilisateur = Depends(admin_requis)):
    utilisateur = get_utilisateur(id)
    if modif.admin is not None:
        if utilisateur.id == moi.id and not modif.admin:
            raise HTTPException(status.HTTP_400_BAD_REQUEST,
                                "Tu ne peux pas retirer ton propre droit d'administration")
        utilisateur.admin = modif.admin
    if modif.mot_de_passe is not None:
        utilisateur.mot_de_passe_hash = hacher_mot_de_passe(modif.mot_de_passe)
    utilisateur.save()
    if modif.mot_de_passe is not None and utilisateur.id != moi.id:
        # Mot de passe réinitialisé : ses sessions ouvertes ne valent plus
        storage.delete_where(Jeton, Jeton.utilisateur_id == utilisateur.id)
    return utilisateur.to_dict()


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_utilisateur(id: str, moi: Utilisateur = Depends(admin_requis)):
    utilisateur = get_utilisateur(id)
    if utilisateur.id == moi.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Tu ne peux pas supprimer ton propre compte")
    utilisateur.delete()  # sa progression et ses sessions partent avec (CASCADE)
