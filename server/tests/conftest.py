"""Configuration commune des tests.

Les variables d'environnement sont fixées AVANT d'importer `models` : le
stockage est créé à l'import, sur une base temporaire (jamais data/japonais.db).
Chaque test repart d'une base vide.
"""
import os
import shutil
import tempfile
from pathlib import Path

import pytest

_TMP = Path(tempfile.mkdtemp(prefix="japonais-tests-"))
os.environ["DATABASE_URL"] = f"sqlite:///{_TMP / 'test.db'}"
os.environ["CORS_ORIGINS"] = ""
os.environ["VAPID_FICHIER"] = str(_TMP / "vapid.pem")

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import delete  # noqa: E402

from api.v1.app import app  # noqa: E402
from api.v1.auth import hacher_mot_de_passe  # noqa: E402
from models import Abonnement, Jeton, Notion, Progression, ReglageNotification, Utilisateur, storage  # noqa: E402

FICHES = Path(__file__).resolve().parent / "fiches"
MOT_DE_PASSE = "motdepasse"


@pytest.fixture(autouse=True)
def base_propre():
    """Base vidée avant chaque test."""
    with storage._Session.begin() as session:
        for cls in (Abonnement, ReglageNotification, Progression, Jeton, Utilisateur, Notion):
            session.execute(delete(cls))
    yield


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def creer_compte(client):
    """creer_compte(nom, admin=False) -> (utilisateur, en-têtes d'authentification)."""
    def _creer(nom: str, admin: bool = False, mot_de_passe: str = MOT_DE_PASSE):
        utilisateur = Utilisateur(nom=nom, admin=admin,
                                  mot_de_passe_hash=hacher_mot_de_passe(mot_de_passe))
        utilisateur.new()
        r = client.post("/auth/connexion", json={"nom": nom, "mot_de_passe": mot_de_passe})
        assert r.status_code == 200, r.text
        return utilisateur, {"Authorization": f"Bearer {r.json()['jeton']}"}
    return _creer


def fiche(nom: str) -> bytes:
    return next(FICHES.glob(f"{nom}*.pdf")).read_bytes()


def pytest_sessionfinish(session, exitstatus):
    storage.close()
    shutil.rmtree(_TMP, ignore_errors=True)
