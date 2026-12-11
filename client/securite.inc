# En-têtes de sécurité, inclus dans chaque bloc location de nginx.conf qui pose
# ses propres en-têtes (nginx n'hérite pas des add_header du niveau server).
#
# CSP : tout vient du site lui-même. 'unsafe-inline' pour les styles seulement
# (Angular insère les styles des composants dans des balises <style>).
# Pas de script en ligne : d'où "inlineCritical": false dans angular.json.
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "same-origin" always;
