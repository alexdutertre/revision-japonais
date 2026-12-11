from models import Notion, storage

from conftest import fiche

IMPORT = "/admin/notions/import"


def importer(client, h, nom="21", niveau="N4"):
    return client.post(IMPORT, headers=h, data={"niveau": niveau},
                       files={"fichier": (f"{nom}.pdf", fiche(nom), "application/pdf")})


def test_import_reserve_aux_admins(client, creer_compte):
    _, h = creer_compte("eleve")
    assert importer(client, {}).status_code == 401
    assert importer(client, h).status_code == 403


def test_import_cree_une_notion_non_publiee(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    r = importer(client, h)
    assert r.status_code == 200 and r.json()["creee"] is True
    notion = r.json()["notion"]
    assert notion["nom"] == "〜ために" and notion["niveau"] == "N4"
    assert notion["publiee"] is False and "modeles" not in notion
    assert notion["utilisations"] == ["Verbe (forme dictionnaire) + ために", "Nom + のために"]
    # Pas encore visible des élèves
    assert client.get("/notions", headers=h).json() == []
    assert len(client.get("/admin/notions", headers=h).json()) == 1


def test_reimport_met_a_jour_la_meme_notion(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    id = importer(client, h).json()["notion"]["id"]
    n = storage.get(Notion, id)
    n.publiee = True
    n.save()
    r = importer(client, h)
    assert r.json()["creee"] is False and r.json()["notion"]["id"] == id
    assert r.json()["notion"]["publiee"] is True  # la relecture n'est pas perdue
    assert len(storage.all(Notion)) == 1
    # Même fiche sous un autre niveau : autre notion
    assert importer(client, h, niveau="N3").json()["creee"] is True


def test_reimport_garde_les_traductions_relues(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    notion = importer(client, h).json()["notion"]
    exemples = [{**e, "fr": "Corrigée à la main."} for e in notion["exemples"]]
    client.put(f"/admin/notions/{notion['id']}", headers=h, json={
        **{k: notion[k] for k in ("niveau", "nom", "sens", "note", "utilisations")},
        "exemples": exemples, "publiee": True})
    r = importer(client, h).json()["notion"]
    assert r["publiee"] is True
    assert [e["fr"] for e in r["exemples"]] == ["Corrigée à la main."] * len(exemples)


def test_import_refuse_les_mauvais_fichiers(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    r = client.post(IMPORT, headers=h, data={"niveau": "N4"},
                    files={"fichier": ("x.pdf", b"bidon", "application/pdf")})
    assert r.status_code == 422 and "PDF" in r.json()["detail"]
    assert importer(client, h, niveau="N9").status_code == 422


def test_relire_et_publier(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    _, he = creer_compte("eleve")
    notion = importer(client, h).json()["notion"]
    modif = {**notion, "publiee": True, "exemples": notion["exemples"] + [{"ja": "  ", "fr": "vide"}]}
    r = client.put(f"/admin/notions/{notion['id']}", headers=h, json=modif)
    assert r.status_code == 200
    assert len(r.json()["exemples"]) == 4
    assert client.put(f"/admin/notions/{notion['id']}", headers=he, json=modif).status_code == 403
    publiees = client.get("/notions", headers=he).json()
    assert [n["nom"] for n in publiees] == ["〜ために"]


def test_publication_sans_exemple_traduit(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    notion = importer(client, h).json()["notion"]
    url = f"/admin/notions/{notion['id']}"
    assert client.put(url, headers=h, json={**notion, "exemples": [], "publiee": True}).status_code == 422
    sans_fr = [{"ja": e["ja"], "fr": ""} for e in notion["exemples"]]
    assert client.put(url, headers=h, json={**notion, "exemples": sans_fr, "publiee": True}).status_code == 422


def test_supprimer(client, creer_compte):
    _, h = creer_compte("chef", admin=True)
    id = importer(client, h).json()["notion"]["id"]
    assert client.delete(f"/admin/notions/{id}", headers=h).status_code == 204
    assert client.delete(f"/admin/notions/{id}", headers=h).status_code == 404
