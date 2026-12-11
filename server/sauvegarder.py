#!/usr/bin/env python3
"""Sauvegarde la base (comptes, notions importées, progression).

Crée <dest>/AAAA-MM-JJ_HHMMSS/japonais.db : copie cohérente de la base, faite
à chaud (API backup de SQLite). Ne garde que les --garder dernières sauvegardes.

    docker exec -u japonais revision-japonais-server python sauvegarder.py
    # Exemple de cron quotidien sur l'hôte (3 h du matin) :
    # 0 3 * * * docker exec -u japonais revision-japonais-server python sauvegarder.py

Par défaut <dest> est data/sauvegardes, donc dans le même volume que la base :
cela protège d'une erreur de manipulation ou d'une base abîmée, pas de la perte
du disque. Copiez aussi ce dossier ailleurs (autre disque, autre machine).
"""
import argparse
import os
import shutil
import sqlite3
from contextlib import closing
from datetime import datetime
from pathlib import Path

SERVER_DIR = Path(__file__).resolve().parent
DATA_DIR = SERVER_DIR / "data"

parser = argparse.ArgumentParser(description="Sauvegarde la base.")
parser.add_argument("--dest", type=Path, default=DATA_DIR / "sauvegardes")
parser.add_argument("--garder", type=int, default=14, help="nombre de sauvegardes conservées")
args = parser.parse_args()
if args.garder < 1:
    parser.error("--garder doit valoir au moins 1")

url = os.getenv("DATABASE_URL", f"sqlite:///{DATA_DIR / 'japonais.db'}")
if not url.startswith("sqlite:///"):
    raise SystemExit("Seules les bases SQLite sont prises en charge.")
base = Path(url.removeprefix("sqlite:///"))

dossier = args.dest / datetime.now().strftime("%Y-%m-%d_%H%M%S")
dossier.mkdir(parents=True)

with closing(sqlite3.connect(base)) as source, \
        closing(sqlite3.connect(dossier / "japonais.db")) as copie:
    source.backup(copie)

anciennes = sorted(p for p in args.dest.iterdir() if p.is_dir())[:-args.garder]
for ancienne in anciennes:
    shutil.rmtree(ancienne)

print(f"Sauvegarde créée : {dossier} ({len(anciennes)} ancienne(s) supprimée(s))")
