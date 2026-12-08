FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_ROOT_USER_ACTION=ignore

WORKDIR /app

# Toutes les dépendances existent en wheels (PyMuPDF compris) : pas de compilateur
COPY requirements.txt .
RUN pip install -r requirements.txt

# Compte sans privilèges qui fait tourner le serveur
RUN useradd --system --uid 1000 --create-home --home-dir /home/japonais --shell /usr/sbin/nologin japonais

COPY . .

EXPOSE 8000

# Le point d'entrée démarre en root le temps de donner data/ à « japonais »,
# puis lance la commande sous ce compte.
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["gunicorn", "-k", "uvicorn.workers.UvicornWorker", "api.v1.app:app", "--bind", "0.0.0.0:8000"]
