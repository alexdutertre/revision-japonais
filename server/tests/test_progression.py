def test_progression_par_utilisateur(client, creer_compte):
    _, ha = creer_compte("alice")
    _, hb = creer_compte("bob")
    assert client.get("/progression", headers=ha).json() == {}
    assert client.put("/progression/anki", headers=ha, json={"〜たい|theme": {"e": 2.5}}).status_code == 204
    assert client.put("/progression/reglages", headers=ha, json={"n": 20}).status_code == 204
    assert client.put("/progression/reglages", headers=ha, json={"n": 30}).status_code == 204
    assert client.get("/progression", headers=ha).json() == {
        "anki": {"〜たい|theme": {"e": 2.5}}, "reglages": {"n": 30}}
    assert client.get("/progression", headers=hb).json() == {}


def test_progression_cles_et_acces(client, creer_compte):
    _, h = creer_compte("alice")
    assert client.put("/progression/autre", headers=h, json={}).status_code == 404
    assert client.get("/progression").status_code == 401
    assert client.put("/progression/vus", headers=h, json=["a", "b"]).status_code == 204
    assert client.put("/progression/vus", headers=h,
                      json=["x" * 1000] * 2500).status_code == 413
