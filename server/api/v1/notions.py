#!/usr/bin/python3
"""Notions importées depuis les fiches PDF.

Un administrateur dépose une fiche : le serveur en lit le titre, le sens, les
constructions et les exemples, et crée une notion non publiée.
L'administrateur relit les exemples (japonais et français) puis publie la
notion pour tous les comptes.
"""
import re

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from pydantic import BaseModel, Field

from api.v1.auth import admin_requis, utilisateur_courant
from fiche_pdf import FicheIllisible, lire_fiche
from models import Notion, Utilisateur, storage

TAILLE_MAX_PDF = 10 * 1024 * 1024
TITRE_MAX = 64   # longueur de la colonne Notion.nom
NIVEAU = re.compile(r"^N[1-5]$")

router = APIRouter()


def triees(notions) -> list[dict]:
    return [n.to_dict() for n in sorted(notions, key=lambda n: (n.niveau, n.nom))]


def get_notion(id: str) -> Notion:
    notion = storage.get(Notion, id)
    if notion is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notion introuvable")
    return notion


@router.get("/notions")
def notions_publiees(_: Utilisateur = Depends(utilisateur_courant)):
    return triees(storage.find(Notion, publiee=True))


@router.get("/admin/notions")
def toutes_les_notions(_: Utilisateur = Depends(admin_requis)):
    return triees(storage.all(Notion).values())


@router.post("/admin/notions/import")
async def importer_fiche(fichier: UploadFile = File(...), niveau: str = Form(...),
                         _: Utilisateur = Depends(admin_requis)):
    """Crée la notion d'une fiche, ou met à jour celle du même nom et niveau."""
    if not NIVEAU.match(niveau):
        raise HTTPException(422, "Niveau invalide (N5 à N1)")
    contenu = await fichier.read(TAILLE_MAX_PDF + 1)
    if len(contenu) > TAILLE_MAX_PDF:
        raise HTTPException(413, "PDF trop volumineux (10 Mo au plus)")
    try:
        fiche = lire_fiche(contenu)
    except FicheIllisible as exc:
        raise HTTPException(422, str(exc))

    if len(fiche.titre) > TITRE_MAX:
        raise HTTPException(422, f"Titre de la fiche trop long ({TITRE_MAX} caractères au plus)")

    existante = next(iter(storage.find(Notion, nom=fiche.titre, niveau=niveau)), None)
    notion = existante or Notion(nom=fiche.titre, niveau=niveau)
    # Réimport : la publication est gardée, et les traductions relues des exemples
    # restés identiques ne sont pas remplacées par celles de la fiche.
    relues = {e["ja"]: e["fr"] for e in (existante.exemples if existante else []) if e.get("fr")}
    exemples = [{**e, "fr": relues.get(e["ja"], e["fr"])} for e in fiche.exemples]
    notion.sens = fiche.sens
    notion.note = fiche.note
    notion.utilisations = fiche.utilisations
    notion.exemples = exemples
    notion.fichier = fichier.filename
    notion.save()
    return {"notion": notion.to_dict(), "creee": existante is None}


class Modification(BaseModel):
    niveau: str = Field(pattern=r"^N[1-5]$")
    nom: str = Field(min_length=1, max_length=64)
    sens: str = Field(min_length=1, max_length=2000)
    note: str = Field(default="", max_length=4000)
    utilisations: list[str] = Field(default_factory=list, max_length=20)
    exemples: list[dict[str, str]] = Field(default_factory=list, max_length=30)
    publiee: bool = False


@router.put("/admin/notions/{id}")
def modifier_notion(id: str, modif: Modification, _: Utilisateur = Depends(admin_requis)):
    notion = get_notion(id)
    exemples = [{"ja": e.get("ja", "").strip(), "fr": e.get("fr", "").strip()}
                for e in modif.exemples if e.get("ja", "").strip()]
    if modif.publiee and not [e for e in exemples if e["fr"]]:
        raise HTTPException(422, "Il faut au moins un exemple traduit pour publier")
    for champ in ("niveau", "nom", "sens", "note", "publiee"):
        setattr(notion, champ, getattr(modif, champ))
    notion.nom = notion.nom.strip()
    notion.utilisations = [u.strip() for u in modif.utilisations if u.strip()]
    notion.exemples = exemples
    notion.save()
    return notion.to_dict()


@router.delete("/admin/notions/{id}", status_code=status.HTTP_204_NO_CONTENT)
def supprimer_notion(id: str, _: Utilisateur = Depends(admin_requis)):
    get_notion(id).delete()
