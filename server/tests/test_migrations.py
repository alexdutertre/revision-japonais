"""Migrations du schéma appliquées à une ancienne base."""
from sqlalchemy import text

from models.engine.db_storage import DBStorage


def test_retire_traductions_et_modeles(tmp_path):
    url = f"sqlite:///{tmp_path / 'ancienne.db'}"
    ancienne = DBStorage(url)
    with ancienne._engine.begin() as conn:
        conn.execute(text("CREATE TABLE traductions (japonais TEXT PRIMARY KEY, francais TEXT)"))
        conn.execute(text("CREATE TABLE notions (id VARCHAR(60) PRIMARY KEY, niveau VARCHAR(8) NOT NULL, "
                          "modeles JSON NOT NULL)"))
        conn.execute(text("INSERT INTO notions VALUES ('a', 'N4', '[]')"))
        conn.execute(text("PRAGMA user_version = 1"))
    ancienne._engine.dispose()

    storage = DBStorage(url)
    storage.reload()
    storage.reload()   # rejouable
    with storage._engine.connect() as conn:
        tables = {r[0] for r in conn.execute(text("SELECT name FROM sqlite_master WHERE type='table'"))}
        colonnes = {c[1] for c in conn.execute(text("PRAGMA table_info(notions)"))}
        assert "traductions" not in tables
        assert "modeles" not in colonnes
        assert conn.execute(text("SELECT id FROM notions")).scalar_one() == "a"
        assert conn.execute(text("PRAGMA user_version")).scalar_one() == 2
