import traducteur
from models import Traduction, storage


def test_sans_service(client, creer_compte):
    _, h = creer_compte("alice")
    assert client.get("/traduction", headers=h).json() == {"service": None}
    r = client.post("/traduction", headers=h, json={"textes": ["猫です。"]})
    assert r.status_code == 503


def test_traduction_avec_cache(client, creer_compte, monkeypatch):
    _, h = creer_compte("alice")
    appels = []

    def faux(textes):
        appels.append(list(textes))
        return "deepl", [f"fr:{t}" for t in textes]

    monkeypatch.setattr(traducteur, "traduire", faux)
    r = client.post("/traduction", headers=h, json={"textes": ["猫です。", "犬です。", "猫です。"]})
    assert r.json() == {"traductions": ["fr:猫です。", "fr:犬です。", "fr:猫です。"]}
    assert appels == [["猫です。", "犬です。"]]
    r = client.post("/traduction", headers=h, json={"textes": ["犬です。", "鳥です。"]})
    assert r.json()["traductions"] == ["fr:犬です。", "fr:鳥です。"]
    assert appels[-1] == ["鳥です。"]
    assert len(storage.all(Traduction)) == 3


def test_validation(client, creer_compte):
    _, h = creer_compte("alice")
    assert client.post("/traduction", headers=h, json={"textes": []}).status_code == 422
    assert client.post("/traduction", headers=h, json={"textes": [" "]}).status_code == 422
    assert client.post("/traduction", json={"textes": ["猫"]}).status_code == 401


def test_choix_du_service(monkeypatch):
    monkeypatch.setenv("TRADUCTEUR", "deepl")
    assert traducteur.service() is None
    monkeypatch.setenv("DEEPL_CLE", "abc:fx")
    assert traducteur.service() == "deepl"
    monkeypatch.setenv("TRADUCTEUR", "google")
    assert traducteur.service() is None
    monkeypatch.setenv("GOOGLE_CLE", "k")
    assert traducteur.service() == "google"
