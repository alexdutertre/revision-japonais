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
- La **conjugaison** (`client/src/app/conjugaison/`, chargée à la demande) reprend
  l'artefact : fiches des formes, tons et registres, verbes composés, quiz
  (reconnaître, conjuguer, groupes, intrus, composés, registres, thème et
  version) et révision espacée par forme verbale. Tous les verbes ont un sens
  en français (traduit depuis l'anglais de JMdict pour les verbes JMdict). La liste
  des verbes est un fichier de données, `client/public/data/verbes.json` (un
  verbe par ligne, colonnes décrites par le type `Verbe` de
  `conjugaison/verbes.ts`), chargé à l'ouverture de la conjugaison.
- Les **réglages et la progression** (choix des notions, mode Anki, dernières
  questions posées) sont gardés sur le serveur, par compte : on les retrouve sur
  tous ses appareils.
- **Ajouter une notion** : *Administration → Importer une fiche PDF*. Le serveur
  lit la fiche (titre, sens, utilisations, note, exemples ; les furigana sont
  ignorés) et crée une notion en brouillon. Ses questions de thème et de
  version utilisent les exemples de la fiche (japonais et français, corrigeables
  dans l'éditeur) ; une fois relue, la notion est publiée pour tous les comptes.
- **Application installable** : depuis le téléphone, « Ajouter à l'écran
  d'accueil » (Safari : bouton Partager ; Chrome : menu ⋮) installe l'application
  avec son icône, en plein écran sans barre du navigateur
  (`client/public/manifest.webmanifest`, icônes dans `client/public/icons/`).
  Le service worker (`client/public/sw.js`) ne sert qu'aux notifications : il
  n'intercepte aucune requête, donc l'application a toujours besoin du réseau et
  chaque mise à jour est prise au lancement suivant.
- **Rappels de révision** (menu du compte → *Rappels de révision*) : une
  notification par jour à l'heure choisie, avec le nombre de cartes Anki à
  revoir (grammaire et conjugaison) ; rien n'est envoyé s'il n'y a rien à revoir.
  L'heure et le fuseau valent pour tous les appareils du compte ; chaque
  appareil s'abonne à part, et se déconnecter le désabonne. Sur iPhone/iPad, il
  faut l'application installée sur l'écran d'accueil (iOS 16.4 minimum). Les
  envois sont faits par le service `notifications` (`server/notifier.py`, une
  tournée par minute ; un rappel manqué part au plus tard 2 h après l'heure).
- Les réponses écrites se corrigent par comparaison avec la réponse attendue,
  avec les boutons « Compter juste / Compter faux » pour une variante correcte.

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
comme nginx en production.

## Tests

```sh
cd server && pytest            # API et lecture des fiches PDF (base temporaire)
cd client && npm run test:ci   # moteur de questions et front (Chrome sans interface)
```

## Déploiement

```sh
docker compose up -d --build
docker exec -it -u japonais revision-japonais-server python creer_admin.py MON_NOM
```

Pour essayer en local avec Docker, sans Traefik : `docker compose -f
docker-compose.local.yml up -d --build` (site sur http://localhost:8765).

- Adapter dans `docker-compose.yml` le nom de domaine (règle Traefik) et le
  dossier des données sur l'hôte (`/home/alexandre/apps/revision-japonais/data`).
- Toutes les données vivent dans le volume `data/` du serveur : base SQLite
  (comptes, notions importées, progression), sauvegardes, et la clé
  `vapid.pem` qui signe les notifications (créée au premier démarrage ; la
  perdre oblige chaque appareil à réactiver ses rappels).

### Variables d'environnement du serveur

| Variable       | Défaut                        | Rôle                                                   |
|----------------|-------------------------------|--------------------------------------------------------|
| `DATABASE_URL` | `sqlite:///data/japonais.db`  | Base de données                                        |
| `CORS_ORIGINS` | `http://localhost:4200`       | Origines autorisées (vide en production : même domaine) |
| `API_DOCS`     | (vide)                        | `1` : documentation de l'API sur `/docs` (développement) |
| `VAPID_SUB`    | `mailto:admin@example.com`    | Contact transmis aux services de notification (URL du site en production) |
| `VAPID_FICHIER`| `data/vapid.pem`              | Clé qui signe les notifications                        |

## Comptes

Pas d'inscription libre : un administrateur crée les comptes depuis
*Administration → Utilisateurs*, avec un mot de passe provisoire que
l'utilisateur change depuis « Changer le mot de passe ». nginx limite les
tentatives de connexion à 5 par minute et par adresse IP.

La connexion est glissante : chaque utilisation prolonge le jeton de 30 jours
(au plus une fois par jour), on n'est déconnecté qu'après 30 jours sans ouvrir
l'application.

## Sauvegardes

```sh
docker exec -u japonais revision-japonais-server python sauvegarder.py
# cron quotidien sur l'hôte :
# 0 3 * * * docker exec -u japonais revision-japonais-server python sauvegarder.py
```

Chaque sauvegarde (`data/sauvegardes/AAAA-MM-JJ_HHMMSS/japonais.db`) est une copie
de la base faite à chaud ; les 14 dernières sont gardées. Copiez aussi ce dossier
sur une autre machine pour survivre à la perte du disque.

Ne copiez pas `data/japonais.db` seul : en mode WAL, les dernières écritures sont
dans `japonais.db-wal` tant que SQLite ne les a pas reportées dans la base. Une
sauvegarde faite par `sauvegarder.py` est, elle, complète.
