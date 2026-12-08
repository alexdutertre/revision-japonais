#!/usr/bin/python3
"""Réglages et progression de chaque utilisateur, pour tous ses appareils."""
import json

from fastapi import APIRouter, Body, Depends, HTTPException, Path

from api.v1.auth import utilisateur_courant
from models import Progression, Utilisateur, storage

router = APIRouter(prefix="/progression")

# Documents connus du front (voir client/src/app/services/progression.ts)
CLES = {"reglages", "anki", "vus", "conj_reglages", "conj_anki"}
TAILLE_MAX = 2_000_000  # octets


@router.get("")
def lire(utilisateur: Utilisateur = Depends(utilisateur_courant)):
    return {p.cle: p.valeur for p in storage.find(Progression, utilisateur_id=utilisateur.id)}


@router.put("/{cle}", status_code=204)
def ecrire(cle: str = Path(), valeur: dict | list = Body(),
           utilisateur: Utilisateur = Depends(utilisateur_courant)):
    if cle not in CLES:
        raise HTTPException(404, "Clé inconnue")
    if len(json.dumps(valeur, ensure_ascii=False).encode()) > TAILLE_MAX:
        raise HTTPException(413, "Données trop volumineuses")
    Progression(utilisateur_id=utilisateur.id, cle=cle, valeur=valeur).save()
