#!/usr/bin/python3
"""Base SQLAlchemy et classes mères communes aux entités."""
from datetime import datetime
from uuid import uuid4

from sqlalchemy import DateTime, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

import models


class Base(DeclarativeBase):
    pass


class Model:
    """Méthodes communes à toutes les tables (sans aucune colonne imposée)."""

    def __init__(self, **kwargs):
        for key, value in kwargs.items():
            if not hasattr(type(self), key):
                raise TypeError(f"{type(self).__name__} n'a pas de champ '{key}'")
            column = self.__table__.columns.get(key)
            # Accepte les dates au format ISO (ex: venant du JSON)
            if isinstance(value, str) and column is not None \
                    and isinstance(column.type, DateTime):
                value = datetime.fromisoformat(value)
            setattr(self, key, value)

    def __str__(self) -> str:
        return f"[{self.__class__.__name__}] {self.to_dict()}"

    def to_dict(self) -> dict:
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat(timespec="microseconds")
            result[column.name] = value
        return result

    def save(self) -> None:
        models.storage.save(self)

    def new(self) -> None:
        models.storage.new(self)

    def delete(self) -> None:
        models.storage.delete(self)


class BaseModel(Model):
    """Entités avec identifiant propre : id, created_at, updated_at."""

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    def __init__(self, **kwargs):
        now = datetime.now()
        kwargs.setdefault("id", str(uuid4()))
        kwargs.setdefault("created_at", now)
        kwargs.setdefault("updated_at", now)
        super().__init__(**kwargs)

    def __str__(self) -> str:
        return f"[{self.__class__.__name__}] ({self.id}) {self.to_dict()}"

    def save(self) -> None:
        self.updated_at = datetime.now()
        super().save()
