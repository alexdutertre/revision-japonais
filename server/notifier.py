#!/usr/bin/env python3
"""Envoi des rappels de révision, chaque minute (voir push.py).

Tourne dans le service « notifications » de docker-compose (même image que
l'API, même volume data/) :

    python notifier.py
"""
import logging
import signal
import sys
import time
from datetime import datetime, timezone

import push


def arreter(*_):
    sys.exit(0)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    log = logging.getLogger("notifier")
    signal.signal(signal.SIGTERM, arreter)  # docker stop : arrêt immédiat
    push.cle_publique()  # crée la clé VAPID au besoin
    log.info("Rappels de révision : démarrage")
    while True:
        try:
            envoyes = push.tournee(datetime.now(timezone.utc))
            if envoyes:
                log.info("%d notification(s) envoyée(s)", envoyes)
        except Exception:
            log.exception("Tournée des rappels en échec")
        time.sleep(60 - time.time() % 60 + 1)  # début de la minute suivante


if __name__ == "__main__":
    main()
