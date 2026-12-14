#!/usr/bin/python3
"""API de l'application de révision de grammaire japonaise."""
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.v1.admin_utilisateurs import router as admin_utilisateurs_router
from api.v1.auth import router as auth_router
from api.v1.notifications import router as notifications_router
from api.v1.notions import router as notions_router
from api.v1.progression import router as progression_router

# Documentation interactive (/docs, /redoc, /openapi.json) : seulement si
# API_DOCS=1 (développement), pour ne pas publier la liste des routes en production.
_docs = os.getenv("API_DOCS") == "1"
app = FastAPI(title="Japonais",
              docs_url="/docs" if _docs else None,
              redoc_url="/redoc" if _docs else None,
              openapi_url="/openapi.json" if _docs else None)

# En production, le front et l'API sont sur le même domaine (via nginx) : CORS
# ne sert qu'au développement (ng serve sur un autre port).
origines = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:4200").split(",")
            if o.strip()]
if origines:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origines,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

app.include_router(auth_router)
app.include_router(admin_utilisateurs_router)
app.include_router(notions_router)
app.include_router(progression_router)
app.include_router(notifications_router)
