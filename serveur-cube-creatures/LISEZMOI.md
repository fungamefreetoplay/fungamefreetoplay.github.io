# Cube Creatures

## Fichiers
- cube-creatures.html : le jeu complet (fonctionne seul, ouvert dans un navigateur)
- server.js : liaison Discord et YouTube, invitations, client fidèle
- env.exemple.txt : modèle de configuration, à copier sous le nom .env
- data.json : créé automatiquement par le serveur, à sauvegarder et ne jamais publier

## Lancer le serveur (Node 20.6 ou plus)
1. Placer les fichiers dans un même dossier et copier env.exemple.txt en .env
2. Remplir les clés (portail développeur Discord et Google Cloud, API YouTube Data v3)
3. Déclarer les adresses de retour : BASE_URL/callback/discord et BASE_URL/callback/youtube
4. node --env-file=.env server.js, puis ouvrir BASE_URL

Bot Discord : l'ajouter au serveur avec la permission « Gérer le serveur » pour lire les invitations.
SITE_KEY : une longue chaîne aléatoire, connue seulement de ce serveur et du serveur de votre site.

## Client fidèle
Le serveur de votre site (jamais le navigateur) envoie :

    curl -X POST BASE_URL/api/site/loyal -H "Authorization: Bearer SITE_KEY" -d '{"discordId":"123456789012345678","loyal":true}'

Le joueur doit avoir lié ce compte Discord. Il peut alors réclamer 20 crédits une fois par mois.

## Intégration au site
Servir le jeu depuis ce serveur, ou placer un proxy pour que la page, /api, /auth et /callback soient sur la même adresse. En HTTPS en ligne.

## Limites à régler avant ouverture au public
- Crédits, collection et tirages sont enregistrés dans le navigateur : ils sont modifiables.
- Le compteur d'invitations de Discord compte aussi les retours et les seconds comptes ; une invitation expirée disparaît.
