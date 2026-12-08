from models import Jeton, Progression, Utilisateur, storage

URL = "/admin/utilisateurs"


def test_reserve_aux_admins(client, creer_compte):
    _, h = creer_compte("normal")
    assert client.get(URL).status_code == 401
    assert client.get(URL, headers=h).status_code == 403
    assert client.post(URL, headers=h, json={"nom": "x2", "mot_de_passe": "12345678"}).status_code == 403


def test_creer_et_lister(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    r = client.post(URL, headers=h, json={"nom": " Bob ", "email": "Bob@X.fr",
                                         "mot_de_passe": "secret123"})
    assert r.status_code == 201
    bob = r.json()
    assert bob["nom"] == "Bob" and bob["email"] == "bob@x.fr" and bob["admin"] is False
    assert "mot_de_passe_hash" not in bob
    assert [u["nom"] for u in client.get(URL, headers=h).json()] == ["Bob", "chef"]
    assert client.post("/auth/connexion", json={"nom": "bob", "mot_de_passe": "secret123"}).status_code == 200


def test_doublons_et_validation(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    client.post(URL, headers=h, json={"nom": "Bob", "email": "b@x.fr", "mot_de_passe": "secret123"})
    assert client.post(URL, headers=h, json={"nom": "BOB", "mot_de_passe": "secret123"}).status_code == 409
    assert client.post(URL, headers=h, json={"nom": "Autre", "email": "B@X.FR",
                                             "mot_de_passe": "secret123"}).status_code == 409
    assert client.post(URL, headers=h, json={"nom": "Court", "mot_de_passe": "court"}).status_code == 422
    assert client.post(URL, headers=h, json={"nom": "  ", "mot_de_passe": "secret123"}).status_code == 422


def test_droit_admin_et_protection_de_soi(client, creer_compte):
    chef, h = creer_compte("chef", admin=True)
    bob, _ = creer_compte("bob")
    assert client.put(f"{URL}/{bob.id}", headers=h, json={"admin": True}).json()["admin"] is True
    r = client.put(f"{URL}/{chef.id}", headers=h, json={"admin": False})
    assert r.status_code == 400 and storage.get(Utilisateur, chef.id).admin is True
    assert client.delete(f"{URL}/{chef.id}", headers=h).status_code == 400
    assert client.put(f"{URL}/inconnu", headers=h, json={"admin": True}).status_code == 404


def test_reinitialiser_mot_de_passe(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    bob, hb = creer_compte("bob")
    assert client.put(f"{URL}/{bob.id}", headers=h, json={"mot_de_passe": "court"}).status_code == 422
    assert client.put(f"{URL}/{bob.id}", headers=h, json={"mot_de_passe": "nouveau123"}).status_code == 200
    assert client.get("/auth/moi", headers=hb).status_code == 401  # sessions de bob fermées
    assert client.post("/auth/connexion", json={"nom": "bob", "mot_de_passe": "nouveau123"}).status_code == 200


def test_supprimer_utilisateur(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    bob, hb = creer_compte("bob")
    assert client.put("/progression/reglages", headers=hb, json={"n": 10}).status_code == 204
    assert client.delete(f"{URL}/{bob.id}", headers=h).status_code == 204
    assert storage.get(Utilisateur, bob.id) is None
    assert storage.find(Progression, utilisateur_id=bob.id) == []
    assert storage.find(Jeton, utilisateur_id=bob.id) == []
    assert client.delete(f"{URL}/{bob.id}", headers=h).status_code == 404
