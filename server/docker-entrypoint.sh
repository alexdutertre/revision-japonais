#!/bin/sh
set -e

# Le volume data/ peut appartenir à root (créé par Docker) : on le donne au
# compte du serveur avant de lancer la commande sous ce compte.
if [ "$(id -u)" = "0" ]; then
    mkdir -p /app/data
    chown -R japonais:japonais /app/data
    export HOME=/home/japonais
    exec setpriv --reuid=japonais --regid=japonais --init-groups "$@"
fi
exec "$@"
