"""Réglages généraux de l'API."""


def test_documentation_fermee_par_defaut(client):
    # Sans API_DOCS=1, la liste des routes n'est pas publiée
    for chemin in ("/docs", "/redoc", "/openapi.json"):
        assert client.get(chemin).status_code == 404
