#!/usr/bin/python3
"""Traductions japonais → français déjà demandées au service de traduction.

Une même phrase générée revient souvent : on ne la paie qu'une fois.
"""
from datetime import datetime

from sqlalchemy import DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from models.base import Base, Model


class Traduction(Model, Base):
    __tablename__ = "traductions"

    japonais: Mapped[str] = mapped_column(String(500), primary_key=True)
    francais: Mapped[str] = mapped_column(Text, nullable=False)
    service: Mapped[str] = mapped_column(String(16), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.now)
