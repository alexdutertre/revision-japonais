#!/usr/bin/python3
"""Jeton de session d'un utilisateur connecté.

Seul le hash SHA-256 du jeton est stocké : une fuite de la base ne permet
pas de se connecter à la place des utilisateurs.
"""
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from models.base import Base, Model


class Jeton(Model, Base):
    __tablename__ = "jetons"

    hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    utilisateur_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("utilisateurs.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    expire_le: Mapped[datetime] = mapped_column(DateTime, nullable=False)
