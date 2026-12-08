#!/usr/bin/python3
from sqlalchemy import Boolean, String, false
from sqlalchemy.orm import Mapped, mapped_column

from models.base import Base, BaseModel


class Utilisateur(BaseModel, Base):
    __tablename__ = "utilisateurs"

    nom: Mapped[str] = mapped_column(String(128), unique=True, nullable=False)
    email: Mapped[str | None] = mapped_column(String(255), unique=True)
    admin: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=false()
    )
    # Hash scrypt (voir api/v1/auth.py) ; None = connexion impossible
    mot_de_passe_hash: Mapped[str | None] = mapped_column(String(255))

    def __init__(self, **kwargs):
        kwargs.setdefault("admin", False)
        super().__init__(**kwargs)

    def to_dict(self) -> dict:
        """Ne jamais exposer le hash du mot de passe."""
        data = super().to_dict()
        data.pop("mot_de_passe_hash", None)
        return data
