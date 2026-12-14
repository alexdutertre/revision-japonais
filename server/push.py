#!/usr/bin/python3
"""Envoi des notifications (Web Push) et rappels de révision.

Les notifications sont signées par une clé VAPID, créée au premier besoin dans
data/ (jamais dans le dépôt). La clé publique est donnée au navigateur lors de
l'abonnement : changer de clé invalide tous les abonnements existants.

Les rappels sont envoyés par notifier.py (service « notifications » de
docker-compose), qui appelle `tournee` chaque minute.
"""
import base64
import json
import logging
import os
import secrets
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
from py_vapid import Vapid02
from pywebpush import WebPushException, webpush

from models import Abonnement, Progression, ReglageNotification, storage

log = logging.getLogger(__name__)

FICHIER_VAPID = Path(os.getenv(
    "VAPID_FICHIER", Path(__file__).resolve().parent / "data" / "vapid.pem"))
# Contact transmis aux services de notification (Apple exige une URL ou un mailto valide)
CONTACT = os.getenv("VAPID_SUB", "mailto:admin@example.com")
# Un rappel en retard (serveur arrêté à l'heure prévue) part au plus tard 2 h après
RATTRAPAGE = timedelta(hours=2)
# Durée pendant laquelle le service garde une notification pour un appareil éteint
TTL = 12 * 3600
FUSEAU_DEFAUT = "Europe/Paris"
TITRE = "日本語 · Révision"
# Clés de progression contenant des cartes de révision espacée (voir progression.py)
CARTES = {"anki": "grammaire", "conj_anki": "conjugaison"}

_vapid: Vapid02 | None = None


def _cle() -> Vapid02:
    """Clé VAPID, créée au premier appel (sans conflit entre processus)."""
    global _vapid
    if _vapid is None:
        if not FICHIER_VAPID.exists():
            FICHIER_VAPID.parent.mkdir(parents=True, exist_ok=True)
            tmp = FICHIER_VAPID.with_name(f".{FICHIER_VAPID.name}.{secrets.token_hex(4)}")
            v = Vapid02()
            v.generate_keys()
            v.save_key(str(tmp))
            os.chmod(tmp, 0o600)
            try:
                os.link(tmp, FICHIER_VAPID)  # échoue si un autre processus l'a créée avant
            except FileExistsError:
                pass
            finally:
                tmp.unlink()
        _vapid = Vapid02.from_file(str(FICHIER_VAPID))
    return _vapid


def cle_publique() -> str:
    """Clé publique (base64url), à passer à pushManager.subscribe()."""
    brut = _cle().public_key.public_bytes(Encoding.X962, PublicFormat.UncompressedPoint)
    return base64.urlsafe_b64encode(brut).rstrip(b"=").decode()


def envoyer(abonnement: Abonnement, message: dict) -> bool:
    """Envoie un message à un appareil. Un abonnement expiré est supprimé (False)."""
    try:
        webpush(
            {"endpoint": abonnement.endpoint,
             "keys": {"p256dh": abonnement.p256dh, "auth": abonnement.auth}},
            json.dumps(message, ensure_ascii=False),
            vapid_private_key=_cle(),
            vapid_claims={"sub": CONTACT},
            ttl=TTL,
            timeout=10,
        )
        return True
    except WebPushException as e:
        statut = e.response.status_code if e.response is not None else None
        if statut in (404, 410):  # désabonné ou expiré côté navigateur
            abonnement.delete()
        else:
            log.warning("Notification refusée (%s) : %s", statut, e)
        return False
    except Exception as e:  # réseau, délai dépassé...
        log.warning("Notification non envoyée : %s", e)
        return False


def envoyer_a(utilisateur_id: str, message: dict) -> int:
    """Envoie à tous les appareils abonnés d'un utilisateur ; renvoie le nombre de réussites."""
    return sum(envoyer(a, message) for a in storage.find(Abonnement, utilisateur_id=utilisateur_id))


def cartes_a_reviser(utilisateur_id: str, maintenant: datetime) -> dict[str, int]:
    """Nombre de cartes arrivées à échéance, par partie de l'application."""
    ms = maintenant.timestamp() * 1000
    nombres = {nom: 0 for nom in CARTES.values()}
    for p in storage.find(Progression, utilisateur_id=utilisateur_id):
        if p.cle in CARTES and isinstance(p.valeur, dict):
            nombres[CARTES[p.cle]] = sum(
                1 for c in p.valeur.values()
                if isinstance(c, dict) and isinstance(c.get("due"), (int, float)) and c["due"] <= ms)
    return nombres


def message_rappel(nombres: dict[str, int]) -> dict | None:
    """« Tu as 12 cartes à réviser (8 en grammaire, 4 en conjugaison). » ; None si rien à revoir."""
    parties = [(partie, n) for partie, n in nombres.items() if n]
    total = sum(n for _, n in parties)
    if not total:
        return None
    debut = f"Tu as {total} carte{'s' if total > 1 else ''} à réviser"
    if len(parties) == 1:
        corps = f"{debut} en {parties[0][0]}."
    else:
        corps = f"{debut} ({', '.join(f'{n} en {partie}' for partie, n in parties)})."
    return {"titre": TITRE, "corps": corps, "url": "/", "tag": "rappel"}


def fuseau(nom: str | None) -> ZoneInfo:
    try:
        return ZoneInfo(nom or FUSEAU_DEFAUT)
    except Exception:
        return ZoneInfo(FUSEAU_DEFAUT)


def doit_envoyer(reglage: ReglageNotification, maintenant: datetime) -> str | None:
    """Date locale du rappel si c'est le moment de l'envoyer, sinon None."""
    local = maintenant.astimezone(fuseau(reglage.fuseau))
    jour = local.date().isoformat()
    if reglage.dernier_envoi == jour:
        return None
    prevu = local.replace(hour=reglage.heure // 60, minute=reglage.heure % 60, second=0, microsecond=0)
    return jour if prevu <= local < prevu + RATTRAPAGE else None


def tournee(maintenant: datetime) -> int:
    """Envoie les rappels dus à `maintenant` (datetime avec fuseau) ; renvoie le nombre envoyé."""
    envoyes = 0
    utilisateurs = {a.utilisateur_id for a in storage.all(Abonnement).values()}
    for reglage in storage.query(ReglageNotification,
                                 ReglageNotification.utilisateur_id.in_(utilisateurs)):
        jour = doit_envoyer(reglage, maintenant)
        if jour is None:
            continue
        # Noté avant l'envoi : jamais deux rappels le même jour, même après une erreur
        storage.update_where(ReglageNotification, {"dernier_envoi": jour},
                             ReglageNotification.utilisateur_id == reglage.utilisateur_id)
        message = message_rappel(cartes_a_reviser(reglage.utilisateur_id, maintenant))
        if message:
            envoyes += envoyer_a(reglage.utilisateur_id, message)
    return envoyes
