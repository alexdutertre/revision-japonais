#!/usr/bin/python3
"""Traduction des phrases générées pour les notions importées (avec cache)."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError

import traducteur
from api.v1.auth import utilisateur_courant
from models import Traduction, Utilisateur, storage

router = APIRouter()


class Demande(BaseModel):
    textes: list[str] = Field(min_length=1, max_length=50)


@router.get("/traduction")
def etat(_: Utilisateur = Depends(utilisateur_courant)):
    return {"service": traducteur.service()}


@router.post("/traduction")
def traduire(demande: Demande, _: Utilisateur = Depends(utilisateur_courant)):
    textes = [t.strip() for t in demande.textes]
    if any(not t or len(t) > 500 for t in textes):
        raise HTTPException(422, "Chaque phrase doit faire entre 1 et 500 caractères")
    connues = {t.japonais: t.francais
               for t in storage.query(Traduction, Traduction.japonais.in_(textes))}
    manquantes = list(dict.fromkeys(t for t in textes if t not in connues))
    if manquantes:
        try:
            nom, resultats = traducteur.traduire(manquantes)
        except traducteur.TraductionIndisponible as exc:
            raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc))
        for ja, fr in zip(manquantes, resultats):
            connues[ja] = fr
            try:
                Traduction(japonais=ja, francais=fr, service=nom).new()
            except IntegrityError:  # même phrase traduite en parallèle
                pass
    return {"traductions": [connues[t] for t in textes]}
