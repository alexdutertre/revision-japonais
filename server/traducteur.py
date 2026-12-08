#!/usr/bin/python3
"""Traduction japonais → français par DeepL ou Google Cloud Translation.

Le service se choisit par variables d'environnement :

- TRADUCTEUR=deepl (défaut) et DEEPL_CLE=... (une clé de l'offre gratuite se
  termine par « :fx » et utilise api-free.deepl.com) ;
- TRADUCTEUR=google et GOOGLE_CLE=... (clé d'API d'un projet Google Cloud où
  Cloud Translation API est activée).

Sans clé, la traduction est indisponible : l'application reste utilisable,
mais les notions importées n'ont alors que les phrases de leur fiche pour le
thème et la version.
"""
import os

import httpx

DELAI = 15  # secondes


class TraductionIndisponible(RuntimeError):
    """Aucun service configuré, ou le service a refusé la demande."""


def service() -> str | None:
    """Nom du service configuré, ou None s'il manque sa clé."""
    nom = os.getenv("TRADUCTEUR", "deepl").strip().lower()
    if nom == "deepl" and os.getenv("DEEPL_CLE"):
        return "deepl"
    if nom == "google" and os.getenv("GOOGLE_CLE"):
        return "google"
    return None


def _deepl(textes: list[str]) -> list[str]:
    cle = os.environ["DEEPL_CLE"].strip()
    hote = "api-free.deepl.com" if cle.endswith(":fx") else "api.deepl.com"
    r = httpx.post(f"https://{hote}/v2/translate", timeout=DELAI,
                   headers={"Authorization": f"DeepL-Auth-Key {cle}"},
                   json={"text": textes, "source_lang": "JA", "target_lang": "FR"})
    if r.status_code == 456:
        raise TraductionIndisponible("Quota DeepL du mois épuisé.")
    if r.status_code in (401, 403):
        raise TraductionIndisponible("Clé DeepL refusée.")
    r.raise_for_status()
    return [t["text"] for t in r.json()["translations"]]


def _google(textes: list[str]) -> list[str]:
    r = httpx.post("https://translation.googleapis.com/language/translate/v2",
                   timeout=DELAI, params={"key": os.environ["GOOGLE_CLE"].strip()},
                   json={"q": textes, "source": "ja", "target": "fr", "format": "text"})
    if r.status_code in (400, 401, 403):
        raise TraductionIndisponible("Clé Google refusée ou API non activée.")
    r.raise_for_status()
    return [t["translatedText"] for t in r.json()["data"]["translations"]]


def traduire(textes: list[str]) -> tuple[str, list[str]]:
    """Traduit les phrases dans l'ordre ; renvoie (service utilisé, traductions)."""
    nom = service()
    if nom is None:
        raise TraductionIndisponible("Aucun service de traduction configuré.")
    try:
        return nom, (_deepl if nom == "deepl" else _google)(textes)
    except httpx.HTTPError as exc:
        raise TraductionIndisponible("Le service de traduction ne répond pas.") from exc
