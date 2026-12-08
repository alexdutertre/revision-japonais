#!/usr/bin/python3
"""Données de révision propres à un utilisateur (réglages, mode Anki...).

Une ligne par (utilisateur, clé) ; la valeur est un document JSON que seul le
front interprète.
"""
from datetime import datetime

from sqlalchemy import JSON, DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from models.base import Base, Model


class Progression(Model, Base):
    __tablename__ = "progressions"

    utilisateur_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("utilisateurs.id", ondelete="CASCADE"), primary_key=True)
    cle: Mapped[str] = mapped_column(String(32), primary_key=True)
    valeur: Mapped[dict | list] = mapped_column(JSON, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)

    def save(self) -> None:
        self.updated_at = datetime.now()
        super().save()
