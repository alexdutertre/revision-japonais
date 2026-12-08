#!/usr/bin/env python3
"""Saisie au clavier commune aux scripts d'administration."""
import getpass

NOM_MIN, NOM_MAX = 2, 128
MDP_MIN = 8


def demander_mot_de_passe() -> str:
    while True:
        mot_de_passe = getpass.getpass("Mot de passe (8 caractères au moins) : ")
        if len(mot_de_passe) < MDP_MIN:
            print("Trop court.")
        elif getpass.getpass("Confirmation : ") != mot_de_passe:
            print("Les deux saisies diffèrent.")
        else:
            return mot_de_passe
