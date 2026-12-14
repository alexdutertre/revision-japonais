from datetime import datetime
from zoneinfo import ZoneInfo

import pytest
from pywebpush import WebPushException

import push
from models import Abonnement, Progression, ReglageNotification, storage

APPLE = "https://web.push.apple.com/QGuQyavXutnMH4"
FCM = "https://fcm.googleapis.com/fcm/send/abc"
CLES = {"p256dh": "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U",
        "auth": "tBHItJI5svbpez7KI4CCXg"}
PARIS = ZoneInfo("Europe/Paris")


@pytest.fixture
def envois(monkeypatch):
    """Remplace l'envoi réel : liste des (endpoint, message) envoyés."""
    liste = []

    def faux_webpush(info, donnees, **_):
        liste.append((info["endpoint"], donnees))
    monkeypatch.setattr(push, "webpush", faux_webpush)
    return liste


def abonner(client, h, endpoint=APPLE):
    return client.post("/notifications/abonnements", headers=h, json={"endpoint": endpoint, "keys": CLES})


def test_reglages_par_defaut_et_modification(client, creer_compte):
    _, h = creer_compte("alice")
    r = client.get("/notifications", headers=h).json()
    assert r["heure"] == "19:00" and r["fuseau"] is None
    assert len(r["cle"]) == 87  # clé publique P-256 non compressée, en base64url
    assert client.put("/notifications", headers=h,
                      json={"heure": "08:30", "fuseau": "Asia/Tokyo"}).status_code == 204
    r = client.get("/notifications", headers=h).json()
    assert (r["heure"], r["fuseau"]) == ("08:30", "Asia/Tokyo")
    for invalide in ({"heure": "24:00", "fuseau": "Europe/Paris"},
                     {"heure": "8h", "fuseau": "Europe/Paris"},
                     {"heure": "08:00", "fuseau": "Mars/Olympus"}):
        assert client.put("/notifications", headers=h, json=invalide).status_code == 422
    assert client.get("/notifications").status_code == 401


def test_abonnement_et_desabonnement(client, creer_compte):
    u, h = creer_compte("alice")
    assert abonner(client, h, "https://evil.example.com/push").status_code == 422
    assert abonner(client, h, "http://fcm.googleapis.com/x").status_code == 422
    assert abonner(client, h).status_code == 204
    assert abonner(client, h, FCM).status_code == 204
    assert abonner(client, h, "https://jmt17.google.com/fcm/send/xyz").status_code == 204  # Chromium
    assert abonner(client, h, "https://google.com.evil.example/x").status_code == 422
    assert abonner(client, h).status_code == 204  # réabonnement : pas de doublon
    assert {a.endpoint for a in storage.find(Abonnement, utilisateur_id=u.id)} == {
        APPLE, FCM, "https://jmt17.google.com/fcm/send/xyz"}
    assert storage.get(ReglageNotification, u.id) is not None  # réglages créés à l'abonnement
    assert client.request("DELETE", "/notifications/abonnements", headers=h,
                          json={"endpoint": FCM}).status_code == 204
    assert len(storage.find(Abonnement, utilisateur_id=u.id)) == 2


def test_deconnexion_supprime_l_abonnement_de_l_appareil(client, creer_compte):
    u, h = creer_compte("alice")
    abonner(client, h)
    assert client.post("/auth/deconnexion", headers=h).status_code == 204
    assert storage.find(Abonnement, utilisateur_id=u.id) == []


def test_notification_d_essai_et_abonnement_expire(client, creer_compte, envois, monkeypatch):
    u, h = creer_compte("alice")
    abonner(client, h)
    assert client.post("/notifications/test", headers=h).json() == {"envoyes": 1}
    assert envois[0][0] == APPLE and "fonctionnent" in envois[0][1]

    class Reponse:
        status_code = 410

    def expire(*_, **__):
        raise WebPushException("Gone", response=Reponse())
    monkeypatch.setattr(push, "webpush", expire)
    assert client.post("/notifications/test", headers=h).json() == {"envoyes": 0}
    assert storage.find(Abonnement, utilisateur_id=u.id) == []


def test_message_rappel():
    assert push.message_rappel({"grammaire": 0, "conjugaison": 0}) is None
    assert push.message_rappel({"grammaire": 1, "conjugaison": 0})["corps"] == \
        "Tu as 1 carte à réviser en grammaire."
    assert push.message_rappel({"grammaire": 8, "conjugaison": 4})["corps"] == \
        "Tu as 12 cartes à réviser (8 en grammaire, 4 en conjugaison)."


def test_tournee(client, creer_compte, envois):
    u, h = creer_compte("alice")
    abonner(client, h)
    # Chaque jour à 18 h 30, heure de Paris
    client.put("/notifications", headers=h, json={"heure": "18:30", "fuseau": "Europe/Paris"})
    lundi = datetime(2026, 12, 14, 18, 45, tzinfo=PARIS)
    ms = lundi.timestamp() * 1000
    Progression(utilisateur_id=u.id, cle="anki", valeur={
        "a": {"due": ms - 1}, "b": {"due": ms - 5}, "c": {"due": ms + 1e7}}).save()
    Progression(utilisateur_id=u.id, cle="conj_anki", valeur={"x": {"due": ms - 1}}).save()

    assert push.tournee(datetime(2026, 12, 14, 18, 29, tzinfo=PARIS)) == 0   # trop tôt
    assert push.tournee(lundi) == 1
    assert "3 cartes à réviser (2 en grammaire, 1 en conjugaison)" in envois[0][1]
    assert push.tournee(datetime(2026, 12, 14, 19, 0, tzinfo=PARIS)) == 0    # déjà fait aujourd'hui
    assert push.tournee(datetime(2026, 12, 15, 21, 0, tzinfo=PARIS)) == 0    # lendemain, plus de 2 h de retard
    assert push.tournee(datetime(2026, 12, 16, 20, 0, tzinfo=PARIS)) == 1    # surlendemain : rattrapage
    assert len(envois) == 2


def test_tournee_sans_cartes_ni_abonnement(client, creer_compte, envois):
    u, h = creer_compte("alice")
    _, hb = creer_compte("bob")
    client.put("/notifications", headers=hb, json={"heure": "18:00", "fuseau": "Europe/Paris"})
    abonner(client, h)  # alice abonnée, mais rien à réviser
    assert push.tournee(datetime(2026, 12, 14, 19, 0, tzinfo=PARIS)) == 0
    assert envois == []
    assert storage.get(ReglageNotification, u.id).dernier_envoi == "2026-12-14"
