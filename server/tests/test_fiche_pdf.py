import pytest

from fiche_pdf import FicheIllisible, lire_fiche

from conftest import fiche


def test_fiche_avec_liste_de_constructions():
    f = lire_fiche(fiche("21"))
    assert f.titre == "〜ために"
    assert f.sens.startswith("Utilisé pour dire le but")
    assert f.utilisations == ["Verbe (forme dictionnaire) + ために", "Nom + のために"]
    assert len(f.exemples) == 4
    # Les furigana (petits caractères au-dessus des kanji) sont ignorés
    assert f.exemples[0]["ja"] == "日本の会社で働くために、今日本語を勉強しています。"
    # Traduction sur deux lignes : recollée
    assert f.exemples[0]["fr"].startswith("Pour pouvoir travailler dans une entreprise")
    assert f.exemples[0]["fr"].endswith("j’apprends le japonais.")


def test_fiche_simple_et_note():
    f = lire_fiche(fiche("05"))
    assert f.titre == "〜が欲しい"
    assert len(f.utilisations) == 1 and f.utilisations[0].endswith("+ が欲しい")
    assert "troisième personne" in f.note
    assert {"ja": "彼女が欲しい。", "fr": "Je veux une petite amie."} in f.exemples


def test_fiche_sans_rubrique_utilisation():
    f = lire_fiche(fiche("07"))
    assert f.titre == "ぜひ" and f.utilisations == [] and len(f.exemples) == 3


def test_fichier_qui_n_est_pas_un_pdf():
    with pytest.raises(FicheIllisible):
        lire_fiche(b"pas un pdf")
