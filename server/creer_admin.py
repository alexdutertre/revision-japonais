#!/usr/bin/env python3
"""Crée un compte administrateur, ou donne ce droit à un compte existant.

Sert à créer le premier compte (il n'y a pas d'inscription libre), puis
éventuellement d'autres admins. Le mot de passe est demandé au clavier.

    docker exec -it -u japonais revision-japonais-server python creer_admin.py NOM
"""
import argparse

from api.v1.auth import hacher_mot_de_passe, trouver_par_nom
from models import Utilisateur
from saisie import NOM_MAX, NOM_MIN, demander_mot_de_passe

parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
parser.add_argument("nom")
args = parser.parse_args()

nom = args.nom.strip()
utilisateur = trouver_par_nom(nom)
if utilisateur is not None:
    utilisateur.admin = True
    utilisateur.save()
    print(f"« {utilisateur.nom} » est maintenant administrateur.")
    raise SystemExit(0)

if not NOM_MIN <= len(nom) <= NOM_MAX:
    raise SystemExit(f"Le nom doit faire entre {NOM_MIN} et {NOM_MAX} caractères.")
mot_de_passe = demander_mot_de_passe()
Utilisateur(nom=nom, admin=True, mot_de_passe_hash=hacher_mot_de_passe(mot_de_passe)).new()
print(f"Compte administrateur « {nom} » créé.")
