"""Connexion glissante : le jeton est prolongé à l'usage, au plus une fois par jour."""
from datetime import datetime, timedelta

from api.v1.auth import hacher_jeton
from models import Jeton, storage


def test_jeton_prolonge_a_l_usage(client, creer_compte):
    _, h = creer_compte("alice")
    jeton = storage.get(Jeton, hacher_jeton(h["Authorization"].split()[1]))
    jeton.expire_le = datetime.now() + timedelta(days=2)   # dernière visite il y a 28 jours
    jeton.save()
    assert client.get("/auth/moi", headers=h).status_code == 200
    expire = storage.get(Jeton, jeton.hash).expire_le
    assert expire > datetime.now() + timedelta(days=29)


def test_jeton_pas_reecrit_a_chaque_requete(client, creer_compte):
    _, h = creer_compte("alice")
    jeton = storage.get(Jeton, hacher_jeton(h["Authorization"].split()[1]))
    prevu = datetime.now() + timedelta(days=29, hours=12)   # prolongé il y a 12 h
    jeton.expire_le = prevu
    jeton.save()
    assert client.get("/auth/moi", headers=h).status_code == 200
    assert storage.get(Jeton, jeton.hash).expire_le == prevu
