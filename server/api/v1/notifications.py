#!/usr/bin/python3
"""Rappels de révision quotidiens : réglages (heure) et appareils abonnés.

Les réglages sont propres à l'utilisateur ; l'abonnement est propre à chaque
appareil (on peut être prévenu sur son téléphone et pas sur son ordinateur).
L'envoi lui-même est fait par notifier.py (voir push.py).
"""
from datetime import datetime
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel, Field

import push
from api.v1.auth import _bearer, hacher_jeton, utilisateur_courant
from models import Abonnement, ReglageNotification, Utilisateur, storage

router = APIRouter(prefix="/notifications")

# Services de notification des navigateurs (Chrome/Android, Safari/iOS, Firefox,
# Edge) : le serveur n'envoie de requêtes qu'à eux.
SERVICES_PUSH = ("googleapis.com", "google.com", "push.apple.com", "push.services.mozilla.com",
                 "notify.windows.com")
APPAREILS_MAX = 20
B64URL = r"^[A-Za-z0-9_-]+={0,2}$"


class Reglages(BaseModel):
    heure: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    fuseau: str = Field(min_length=1, max_length=64)


class Cles(BaseModel):
    p256dh: str = Field(min_length=1, max_length=128, pattern=B64URL)
    auth: str = Field(min_length=1, max_length=64, pattern=B64URL)


class NouvelAbonnement(BaseModel):
    endpoint: str = Field(max_length=1024)
    keys: Cles


class Appareil(BaseModel):
    endpoint: str = Field(max_length=1024)


def _reglage(utilisateur: Utilisateur) -> ReglageNotification:
    """Réglages de l'utilisateur (créés avec les valeurs par défaut au besoin)."""
    reglage = storage.get(ReglageNotification, utilisateur.id)
    if reglage is None:
        reglage = ReglageNotification(utilisateur_id=utilisateur.id, heure=19 * 60,
                                      fuseau=push.FUSEAU_DEFAUT)
        reglage.new()
    return reglage


def _service_connu(endpoint: str) -> bool:
    url = urlsplit(endpoint)
    hote = (url.hostname or "").lower()
    return url.scheme == "https" and any(hote == s or hote.endswith("." + s) for s in SERVICES_PUSH)


@router.get("")
def lire(utilisateur: Utilisateur = Depends(utilisateur_courant)):
    r = storage.get(ReglageNotification, utilisateur.id)
    heure, fuseau = (r.heure, r.fuseau) if r else (19 * 60, None)
    return {
        "heure": f"{heure // 60:02d}:{heure % 60:02d}",
        "fuseau": fuseau,
        "cle": push.cle_publique(),
    }


@router.put("", status_code=status.HTTP_204_NO_CONTENT)
def ecrire(reglages: Reglages, utilisateur: Utilisateur = Depends(utilisateur_courant)):
    try:
        ZoneInfo(reglages.fuseau)
    except Exception:
        raise HTTPException(422, "Fuseau horaire inconnu")
    h, m = map(int, reglages.heure.split(":"))
    _reglage(utilisateur)
    # Mise à jour ciblée : dernier_envoi (écrit par notifier.py) n'est pas touché
    storage.update_where(ReglageNotification,
                         {"heure": h * 60 + m, "fuseau": reglages.fuseau},
                         ReglageNotification.utilisateur_id == utilisateur.id)


@router.post("/abonnements", status_code=status.HTTP_204_NO_CONTENT)
def abonner(abonnement: NouvelAbonnement,
            utilisateur: Utilisateur = Depends(utilisateur_courant),
            cred: HTTPAuthorizationCredentials = Depends(_bearer)):
    """Abonne (ou réabonne) l'appareil, lié au jeton de sa session."""
    if not _service_connu(abonnement.endpoint):
        raise HTTPException(422, "Service de notification inconnu")
    _reglage(utilisateur)
    Abonnement(endpoint=abonnement.endpoint, utilisateur_id=utilisateur.id,
               jeton_hash=hacher_jeton(cred.credentials), p256dh=abonnement.keys.p256dh,
               auth=abonnement.keys.auth, cree_le=datetime.now()).save()
    appareils = sorted(storage.find(Abonnement, utilisateur_id=utilisateur.id),
                       key=lambda a: a.cree_le, reverse=True)
    for ancien in appareils[APPAREILS_MAX:]:
        ancien.delete()


@router.delete("/abonnements", status_code=status.HTTP_204_NO_CONTENT)
def desabonner(appareil: Appareil, utilisateur: Utilisateur = Depends(utilisateur_courant)):
    storage.delete_where(Abonnement, Abonnement.endpoint == appareil.endpoint,
                         Abonnement.utilisateur_id == utilisateur.id)


@router.post("/test")
def tester(utilisateur: Utilisateur = Depends(utilisateur_courant)):
    """Notification d'essai sur tous les appareils abonnés de l'utilisateur."""
    envoyes = push.envoyer_a(utilisateur.id, {
        "titre": push.TITRE, "corps": "Les notifications fonctionnent 🎉",
        "url": "/", "tag": "test"})
    return {"envoyes": envoyes}
