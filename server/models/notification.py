#!/usr/bin/python3
"""Rappels de révision par notification (Web Push).

- ReglageNotification : à quelle heure prévenir un utilisateur (un rappel par jour).
- Abonnement : un appareil abonné aux notifications. Il est lié au jeton de
  session de cet appareil : se déconnecter (ou être déconnecté) le supprime.
"""
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from models.base import Base, Model

class ReglageNotification(Model, Base):
    __tablename__ = "reglages_notifications"

    utilisateur_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("utilisateurs.id", ondelete="CASCADE"), primary_key=True)
    # Heure d'envoi, en minutes depuis minuit (heure locale du fuseau)
    heure: Mapped[int] = mapped_column(Integer, nullable=False, default=19 * 60)
    fuseau: Mapped[str] = mapped_column(String(64), nullable=False, default="Europe/Paris")
    # Date locale (AAAA-MM-JJ) du dernier rappel : au plus un par jour
    dernier_envoi: Mapped[str | None] = mapped_column(String(10), nullable=True)


class Abonnement(Model, Base):
    __tablename__ = "abonnements_push"

    endpoint: Mapped[str] = mapped_column(String(1024), primary_key=True)
    utilisateur_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("utilisateurs.id", ondelete="CASCADE"), nullable=False, index=True)
    jeton_hash: Mapped[str] = mapped_column(
        String(64), ForeignKey("jetons.hash", ondelete="CASCADE"), nullable=False, index=True)
    p256dh: Mapped[str] = mapped_column(String(128), nullable=False)
    auth: Mapped[str] = mapped_column(String(64), nullable=False)
    cree_le: Mapped[datetime] = mapped_column(DateTime, nullable=False)
