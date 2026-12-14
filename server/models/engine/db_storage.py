#!/usr/bin/python3
"""Stockage SQLite.

Chaque opération ouvre une session courte : pas de cache partagé entre
threads / workers gunicorn, donc pas de données périmées.
"""
import json
import logging
import os
from pathlib import Path

from sqlalchemy import create_engine, delete, event, inspect, select, text, update
from sqlalchemy.orm import sessionmaker

from models.base import Base
from models.jeton import Jeton
from models.notification import Abonnement, ReglageNotification
from models.notion import Notion
from models.progression import Progression
from models.utilisateur import Utilisateur

CLASSES = [Utilisateur, Jeton, Notion, Progression, ReglageNotification, Abonnement]
DEFAULT_DB = Path(__file__).resolve().parents[2] / "data" / "japonais.db"

log = logging.getLogger(__name__)


# ---- Migrations du schéma ----------------------------------------------------
# create_all crée les tables manquantes mais ne modifie jamais une table
# existante. Chaque évolution d'une table existante est donc une migration,
# numérotée par sa position dans MIGRATIONS ; le numéro de la dernière appliquée
# est gardé dans PRAGMA user_version. Chaque migration doit pouvoir être rejouée
# sans erreur (plusieurs workers peuvent démarrer en même temps).
# Une migration renvoie False si elle ne peut pas encore s'appliquer : les
# suivantes attendent alors le prochain démarrage.

def _m1_nom_insensible_casse(conn) -> bool:
    conn.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS ix_utilisateurs_nom_lower "
                      "ON utilisateurs (lower(nom))"))
    return True


def _m2_sans_traduction(conn) -> bool:
    """Traduction automatique et modèles de phrases retirés de l'application."""
    conn.execute(text("DROP TABLE IF EXISTS traductions"))
    colonnes = {c[1] for c in conn.execute(text("PRAGMA table_info(notions)"))}
    if "modeles" in colonnes:
        conn.execute(text("ALTER TABLE notions DROP COLUMN modeles"))
    return True


MIGRATIONS = [_m1_nom_insensible_casse, _m2_sans_traduction]


class DBStorage:
    def __init__(self, url: str | None = None):
        url = url or os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DB}")
        if url.startswith("sqlite:///") and not url.endswith(":memory:"):
            Path(url.removeprefix("sqlite:///")).parent.mkdir(parents=True, exist_ok=True)

        self._engine = create_engine(
            url,
            connect_args={"check_same_thread": False, "timeout": 30},
            json_serializer=lambda o: json.dumps(o, ensure_ascii=False),
        )

        @event.listens_for(self._engine, "connect")
        def _set_pragmas(dbapi_conn, _):
            cur = dbapi_conn.cursor()
            cur.execute("PRAGMA journal_mode=WAL")   # lectures/écritures concurrentes
            cur.execute("PRAGMA synchronous=NORMAL")
            cur.execute("PRAGMA foreign_keys=ON")
            cur.close()

        self._Session = sessionmaker(bind=self._engine, expire_on_commit=False)

    def reload(self) -> None:
        """Crée les tables manquantes puis applique les migrations (au démarrage)."""
        Base.metadata.create_all(self._engine)
        with self._engine.begin() as conn:
            version = conn.execute(text("PRAGMA user_version")).scalar_one()
            for numero, migration in enumerate(MIGRATIONS[version:], start=version + 1):
                if not migration(conn):
                    break
                conn.execute(text(f"PRAGMA user_version = {numero}"))

    def all(self, cls=None) -> dict:
        """Retourne {"Classe.clé": objet} pour une classe, ou pour toutes.

        La clé est l'id, ou "id1.id2" pour une clé primaire composite.
        """
        result = {}
        with self._Session() as session:
            for c in ([cls] if cls else CLASSES):
                for obj in session.scalars(select(c)):
                    pk = inspect(c).primary_key_from_instance(obj)
                    result[f"{c.__name__}.{'.'.join(pk)}"] = obj
        return result

    def get(self, cls, id):
        """`id` est une valeur, ou un tuple pour une clé composite."""
        with self._Session() as session:
            return session.get(cls, id)

    def find(self, cls, **filters) -> list:
        """Retourne les objets de `cls` dont les champs valent `filters`."""
        with self._Session() as session:
            return list(session.scalars(select(cls).filter_by(**filters)))

    def query(self, cls, *conditions) -> list:
        """Objets de `cls` vérifiant les conditions SQLAlchemy (ex. Cls.champ < x)."""
        with self._Session() as session:
            return list(session.scalars(select(cls).where(*conditions)))

    def delete_where(self, cls, *conditions) -> int:
        """Supprime en une requête les lignes vérifiant les conditions."""
        with self._Session.begin() as session:
            return session.execute(delete(cls).where(*conditions)).rowcount

    def update_where(self, cls, valeurs: dict, *conditions) -> int:
        """Modifie en une requête les champs `valeurs` des lignes vérifiant les conditions."""
        with self._Session.begin() as session:
            return session.execute(update(cls).where(*conditions).values(**valeurs)).rowcount

    def new(self, obj) -> None:
        self.save(obj)

    def save(self, obj) -> None:
        """Insère ou met à jour l'objet."""
        with self._Session.begin() as session:
            session.merge(obj)

    def delete(self, obj=None) -> None:
        if obj is None:
            return
        with self._Session.begin() as session:
            pk = tuple(inspect(type(obj)).primary_key_from_instance(obj))
            persistent = session.get(type(obj), pk)
            if persistent is not None:
                session.delete(persistent)

    def close(self) -> None:
        self._engine.dispose()
