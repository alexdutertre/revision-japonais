#!/usr/bin/python3
"""Lecture d'une fiche de grammaire au format PDF.

Les fiches suivent toutes le même plan :

    〜てから                       (titre, en gros)
    Sens : ...
    Utilisation : ...              (une ligne, ou une liste à puces)
    Note : ...                     (facultatif)
    Exemples :
    • 日本語の文。(Traduction.)

Les furigana sont écrits en petit au-dessus des kanji : on les reconnaît à leur
taille de police (moins de 70 % du corps du texte) et on les ignore.
"""
import re
import unicodedata
from collections import Counter
from dataclasses import dataclass, field

import pymupdf

RUBRIQUES = {
    "sens": "sens",
    "utilisation": "utilisations",
    "utilisations": "utilisations",
    "note": "note",
    "notes": "note",
    "exemple": "exemples",
    "exemples": "exemples",
}
_RUBRIQUE = re.compile(r"^(sens|utilisations?|notes?|exemples?)\s*:\s*(.*)$", re.I)
_PUCE = re.compile(r"^\s*[•●・\-–]\s*")
_JAPONAIS = re.compile(r"[぀-ヿ㐀-鿿]")


class FicheIllisible(ValueError):
    """Le fichier n'est pas un PDF lisible, ou ne suit pas le plan des fiches."""


@dataclass
class Fiche:
    titre: str
    sens: str
    utilisations: list[str] = field(default_factory=list)
    note: str = ""
    exemples: list[dict] = field(default_factory=list)   # [{"ja": ..., "fr": ...}]
    texte: str = ""

    def to_dict(self) -> dict:
        return {"titre": self.titre, "sens": self.sens, "utilisations": self.utilisations,
                "note": self.note, "exemples": self.exemples}


def _lignes(document: pymupdf.Document) -> list[tuple[str, float]]:
    """Lignes du document, sans les furigana, avec la taille de police principale."""
    tailles = Counter()
    pages = []
    for page in document:
        spans_page = []
        for bloc in page.get_text("dict")["blocks"]:
            for ligne in bloc.get("lines", []):
                spans = [s for s in ligne["spans"] if s["text"].strip()]
                for s in spans:
                    tailles[round(s["size"], 1)] += len(s["text"].strip())
                spans_page.append(spans)
        pages.append(spans_page)
    if not tailles:
        raise FicheIllisible("Le PDF ne contient pas de texte (fiche scannée ?).")
    corps = tailles.most_common(1)[0][0]

    lignes: list[tuple[str, float, float]] = []   # (texte, taille, y)
    for spans_page in pages:
        for spans in spans_page:
            gardes = [s for s in spans if s["size"] >= corps * 0.7]
            if not gardes:
                continue
            # NFC : certains PDF écrivent だ comme た + ゛ (caractère combinant)
            texte = unicodedata.normalize("NFC", "".join(s["text"] for s in gardes))
            taille = max(s["size"] for s in gardes)
            y = gardes[0]["bbox"][1]
            # Même ligne visuelle (texte coupé par un furigana) : on recolle
            if lignes and abs(lignes[-1][2] - y) < corps * 0.4 and taille <= corps * 1.1:
                prec = lignes[-1]
                lignes[-1] = (prec[0] + texte, max(prec[1], taille), prec[2])
            else:
                lignes.append((texte, taille, y))
    return [(re.sub(r"\s+", " ", t).strip(), s) for t, s, _ in lignes if t.strip()], corps


def _exemples(lignes: list[str]) -> list[dict]:
    """Phrases « • japonais。(français) », éventuellement sur plusieurs lignes."""
    blocs: list[str] = []
    for ligne in lignes:
        if _PUCE.match(ligne) or not blocs:
            blocs.append(_PUCE.sub("", ligne))
        else:
            blocs[-1] += " " + ligne
    exemples = []
    for bloc in blocs:
        bloc = bloc.strip()
        m = re.match(r"^(.*?)\s*[(（](.*)[)）]\s*$", bloc)
        ja, fr = (m.group(1), m.group(2)) if m else (bloc, "")
        ja = re.sub(r"\s+", "", ja)
        if _JAPONAIS.search(ja):
            exemples.append({"ja": ja, "fr": fr.strip()})
    return exemples


def lire_fiche(contenu: bytes) -> Fiche:
    try:
        document = pymupdf.open(stream=contenu, filetype="pdf")
    except Exception as exc:  # pymupdf lève plusieurs types d'erreurs
        raise FicheIllisible("Ce fichier n'est pas un PDF lisible.") from exc
    with document:
        lignes, corps = _lignes(document)

    titre = ""
    sections: dict[str, list[str]] = {}
    courante = None
    for texte, taille in lignes:
        m = _RUBRIQUE.match(texte)
        if m:
            courante = RUBRIQUES[m.group(1).lower()]
            sections.setdefault(courante, [])
            if m.group(2).strip():
                sections[courante].append(m.group(2).strip())
        elif courante is None:
            if taille > corps * 1.3 and not titre:
                titre = texte
        else:
            sections[courante].append(texte)

    if not titre or "sens" not in sections:
        raise FicheIllisible("Fiche non reconnue : il faut un titre et une rubrique « Sens : ».")

    titre = titre.replace("～", "〜").replace(" ", "")
    utilisations: list[str] = []
    precisions: list[str] = []
    for brute in sections.get("utilisations", []):
        puce = bool(_PUCE.match(brute))
        ligne = _PUCE.sub("", brute).strip()
        if not ligne:
            continue
        # « Forme simple : 行く au lieu de 行きます » : rappel, pas une construction
        if "+" not in ligne and re.match(r"^[^:：]{2,40}\s*[:：]\s", ligne):
            precisions.append(ligne)
        elif utilisations and not puce and "+" not in ligne:
            # Suite d'une construction coupée en fin de ligne
            colle = _JAPONAIS.search(utilisations[-1][-1:]) and _JAPONAIS.search(ligne[:1])
            utilisations[-1] += ("" if colle else " ") + ligne
        else:
            utilisations.append(ligne)
    utilisations = [re.sub(r"sans(?=[\u3040-\u30ff])", "sans ",
                           re.sub(r"\s*\+\s*", " + ", u)).replace("～", "〜").replace("( + ", "(+ ")
                    for u in utilisations]
    note = " ".join(sections.get("note", [])).strip()
    if precisions:
        note = " ".join([note] + precisions).strip()
    return Fiche(
        titre=titre,
        sens=" ".join(sections["sens"]).strip(),
        utilisations=utilisations,
        note=note,
        exemples=_exemples(sections.get("exemples", [])),
        texte="\n".join(t for t, _ in lignes),
    )
