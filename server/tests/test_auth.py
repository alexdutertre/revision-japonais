from datetime import datetime, timedelta

from api.v1.auth import hacher_jeton
from models import Jeton, storage

from conftest import MOT_DE_PASSE


def test_inscription_libre_supprimee(client):
    r = client.post("/auth/inscription", json={"nom": "x", "mot_de_passe": "12345678"})
    assert r.status_code in (404, 405)


def test_connexion(client, creer_compte):
    creer_compte("Alice")
    ok = client.post("/auth/connexion", json={"nom": "Alice", "mot_de_passe": MOT_DE_PASSE})
    assert ok.status_code == 200
    assert "mot_de_passe_hash" not in ok.json()["utilisateur"]
    assert client.post("/auth/connexion",
                       json={"nom": "Alice", "mot_de_passe": "faux"}).status_code == 401
    assert client.post("/auth/connexion",
                       json={"nom": "inconnu", "mot_de_passe": MOT_DE_PASSE}).status_code == 401


def test_connexion_insensible_a_la_casse(client, creer_compte):
    creer_compte("Alice")
    r = client.post("/auth/connexion", json={"nom": " aLiCe ", "mot_de_passe": MOT_DE_PASSE})
    assert r.status_code == 200 and r.json()["utilisateur"]["nom"] == "Alice"


def test_moi_et_jetons_invalides(client, creer_compte):
    _, h = creer_compte("alice")
    assert client.get("/auth/moi", headers=h).json()["nom"] == "alice"
    assert client.get("/auth/moi").status_code == 401
    assert client.get("/auth/moi", headers={"Authorization": "Bearer bidon"}).status_code == 401


def test_deconnexion(client, creer_compte):
    _, h = creer_compte("alice")
    assert client.post("/auth/deconnexion", headers=h).status_code == 204
    assert client.get("/auth/moi", headers=h).status_code == 401


def test_jeton_expire(client, creer_compte):
    _, h = creer_compte("alice")
    jeton = storage.get(Jeton, hacher_jeton(h["Authorization"].split()[1]))
    jeton.expire_le = datetime.now() - timedelta(seconds=1)
    jeton.save()
    assert client.get("/auth/moi", headers=h).status_code == 401
    assert storage.get(Jeton, jeton.hash) is None


def test_jetons_expires_purges_a_la_connexion(client, creer_compte):
    u, _ = creer_compte("alice")
    Jeton(hash="x" * 64, utilisateur_id=u.id, expire_le=datetime.now() - timedelta(days=1)).new()
    client.post("/auth/connexion", json={"nom": "alice", "mot_de_passe": MOT_DE_PASSE})
    assert storage.get(Jeton, "x" * 64) is None


def test_changer_mot_de_passe(client, creer_compte):
    _, h1 = creer_compte("alice")
    h2 = {"Authorization": "Bearer " + client.post(
        "/auth/connexion", json={"nom": "alice", "mot_de_passe": MOT_DE_PASSE}).json()["jeton"]}
    _, h_autre = creer_compte("bob")
    url = "/auth/mot-de-passe"

    assert client.post(url, json={"ancien": MOT_DE_PASSE, "nouveau": "nouveau123"}).status_code == 401
    r = client.post(url, headers=h1, json={"ancien": "faux", "nouveau": "nouveau123"})
    assert r.status_code == 400 and r.json()["detail"] == "Mot de passe actuel incorrect"
    assert client.post(url, headers=h1, json={"ancien": MOT_DE_PASSE, "nouveau": "court"}).status_code == 422
    assert client.post(url, headers=h1, json={"ancien": MOT_DE_PASSE, "nouveau": MOT_DE_PASSE}).status_code == 400

    assert client.post(url, headers=h1, json={"ancien": MOT_DE_PASSE, "nouveau": "nouveau123"}).status_code == 204
    assert client.get("/auth/moi", headers=h1).status_code == 200      # session courante gardée
    assert client.get("/auth/moi", headers=h2).status_code == 401      # autres appareils déconnectés
    assert client.get("/auth/moi", headers=h_autre).status_code == 200  # autres comptes intacts
    assert client.post("/auth/connexion",
                       json={"nom": "alice", "mot_de_passe": "nouveau123"}).status_code == 200
