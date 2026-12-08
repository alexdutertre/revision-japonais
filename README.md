# Révision japonais

Révision de la grammaire et de la conjugaison japonaises (JLPT N5 à N3) pour
francophones, reprise des artefacts « Révision de grammaire japonaise » et
« Conjugaison japonaise » sous forme d'application web avec comptes. Après la
connexion, on choisit ce qu'on veut réviser : grammaire ou conjugaison.

- **client/** : front Angular 20, servi en production par nginx.
- **server/** : API FastAPI + SQLite (SQLAlchemy).

## Fonctionnement

- Les **notions d'origine** (≈ 120, N5 à N3) et leurs générateurs de phrases sont
  dans le front (`client/src/app/moteur/`). Ce sont les mêmes que dans l'artefact :
  thème, version, sens, reconnaissance de la notion, utilisations de la fiche,
  exercices de type JLPT (phrase à trou, ordre des mots ★, compréhension de texte),
  séries, mode infini, chrono et révision espacée type Anki.
- La **conjugaison** (`client/src/app/conjugaison/`, chargée à la demande car la
  liste des verbes JMdict est volumineuse) reprend l'artefact : fiches des formes,
  tons et registres, verbes composés, quiz (reconnaître, conjuguer, groupes,
  intrus, composés, registres, thème et version) et révision espacée par forme
  verbale. Sans Claude, les sens restés en anglais (JMdict) ne sont pas traduits.
- Les **réglages et la progression** (choix des notions, mode Anki, dernières
  questions posées) sont gardés sur le serveur, par compte : on les retrouve sur
  tous ses appareils.
- **Ajouter une notion** : *Administration → Importer une fiche PDF*. Le serveur
  lit la fiche (titre, sens, utilisations, note, exemples ; les furigana sont
  ignorés) et crée une notion en brouillon. L'éditeur propose des **modèles de
  phrases** à partir des utilisations (ex. « Verbe (forme て) + から » →
  `{v.te}から、{w.s}ます。`), remplis au hasard avec le vocabulaire de
  l'application. L'aperçu montre des phrases générées et leur traduction ;
  une fois relue, la notion est publiée pour tous les comptes.
- **Traduction** des phrases générées : DeepL (par défaut) ou Google Cloud
  Translation, avec un cache en base (une phrase n'est traduite qu'une fois).
  Sans clé, les notions importées n'utilisent que les exemples de leur fiche.
  Les réponses écrites se corrigent par comparaison avec la réponse attendue,
  avec les boutons « Compter juste / Compter faux » pour une variante correcte.

### Modèles de phrases

| Emplacement | Rempli par |
|---|---|
| `{v.d}` `{v.s}` `{v.te}` `{v.ta}` `{v.nai}` `{v.ba}` `{v.vol}` `{v.ps}` `{v.cau}` | un verbe et son complément : dictionnaire, forme ます sans ます, て, た, ない sans ない, ば, volitive, potentielle sans る, causative en て |
| `{w.…}` | un second verbe, différent du premier |
| `{a.…}` `{ai.…}` `{ana.…}` | un adjectif (quelconque, en い, en な) : `j`, `r` (sans い), `n` (devant un nom), `pl`, `te`, `neg`, `k`, `ba` |
| `{n}` / `{lieu}` | un nom d'objet / un nom de lieu |

## Prérequis

- Docker et Docker Compose (déploiement).
- Pour développer sans Docker : **Python ≥ 3.10** et **Node 22**.

## Développement

```sh
# API (port 8000)
cd server
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
python3 creer_admin.py MON_NOM        # une seule fois : premier compte (admin)
uvicorn api.v1.app:app --reload

# Front (port 4200)
cd client
npm install
npm start
```

`ng serve` relaie `/api` vers l'API sur le port 8000 (`client/proxy.conf.json`),
comme nginx en production. Pour essayer la traduction en développement :
`DEEPL_CLE=... uvicorn api.v1.app:app --reload`.

## Tests

```sh
cd server && pytest            # API et lecture des fiches PDF (base temporaire)
cd client && npm run test:ci   # moteur de questions et front (Chrome sans interface)
```

## Déploiement

```sh
cp .env.exemple .env           # puis renseigner DEEPL_CLE (ou TRADUCTEUR=google et GOOGLE_CLE)
docker compose up -d --build
docker exec -it -u japonais revision-japonais-server python creer_admin.py MON_NOM
```

Pour essayer en local avec Docker, sans Traefik : `docker compose -f
docker-compose.local.yml up -d --build` (site sur http://localhost:8765).

- Adapter dans `docker-compose.yml` le nom de domaine (règle Traefik) et le
  dossier des données sur l'hôte (`/home/alexandre/apps/revision-japonais/data`).
- **DeepL** : créer un compte *DeepL API Free* (500 000 caractères par mois sans
  frais) ; la clé se termine par `:fx`. **Google** : activer *Cloud Translation
  API* dans un projet Google Cloud (500 000 caractères gratuits par mois) et créer
  une clé d'API.
- Toutes les données vivent dans le volume `data/` du serveur : base SQLite
  (comptes, notions importées, progression, traductions), sauvegardes.

### Variables d'environnement du serveur

| Variable       | Défaut                        | Rôle                                                   |
|----------------|-------------------------------|--------------------------------------------------------|
| `DATABASE_URL` | `sqlite:///data/japonais.db`  | Base de données                                        |
| `TRADUCTEUR`   | `deepl`                       | `deepl` ou `google`                                    |
| `DEEPL_CLE`    | (vide)                        | Clé DeepL API (gratuite : se termine par `:fx`)        |
| `GOOGLE_CLE`   | (vide)                        | Clé d'API Google Cloud Translation                     |
| `CORS_ORIGINS` | `http://localhost:4200`       | Origines autorisées (vide en production : même domaine) |

## Comptes

Pas d'inscription libre : un administrateur crée les comptes depuis
*Administration → Utilisateurs*, avec un mot de passe provisoire que
l'utilisateur change depuis « Changer le mot de passe ». nginx limite les
tentatives de connexion à 5 par minute et par adresse IP.

## Sauvegardes

```sh
docker exec -u japonais revision-japonais-server python sauvegarder.py
# cron quotidien sur l'hôte :
# 0 3 * * * docker exec -u japonais revision-japonais-server python sauvegarder.py
```

Chaque sauvegarde (`data/sauvegardes/AAAA-MM-JJ_HHMMSS/japonais.db`) est une copie
de la base faite à chaud ; les 14 dernières sont gardées. Copiez aussi ce dossier
sur une autre machine pour survivre à la perte du disque.
