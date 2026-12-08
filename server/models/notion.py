#!/usr/bin/python3
"""Notion de grammaire ajoutée depuis une fiche PDF.

Les notions d'origine sont dans le front (générateurs écrits à la main) ; la
base ne contient que les notions importées, qu'un administrateur relit avant
de les publier.
"""
from sqlalchemy import JSON, Boolean, String, Text, false
from sqlalchemy.orm import Mapped, mapped_column

from models.base import Base, BaseModel


class Notion(BaseModel, Base):
    __tablename__ = "notions"

    niveau: Mapped[str] = mapped_column(String(8), nullable=False)        # N5, N4, N3...
    nom: Mapped[str] = mapped_column(String(64), nullable=False)          # 〜てから
    sens: Mapped[str] = mapped_column(Text, nullable=False)
    note: Mapped[str] = mapped_column(Text, nullable=False, default="")
    # Constructions de la fiche : ["Verbe (forme て) + から", ...]
    utilisations: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    # Exemples de la fiche : [{"ja": ..., "fr": ...}]
    exemples: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    # Modèles de phrases à générer : ["{v.te}から、{w.s}ます。", ...] (voir le front)
    modeles: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    fichier: Mapped[str | None] = mapped_column(String(255))
    publiee: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False,
                                          server_default=false())

    def __init__(self, **kwargs):
        kwargs.setdefault("note", "")
        kwargs.setdefault("utilisations", [])
        kwargs.setdefault("exemples", [])
        kwargs.setdefault("modeles", [])
        kwargs.setdefault("publiee", False)
        super().__init__(**kwargs)
