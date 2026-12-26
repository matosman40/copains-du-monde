# Les Copains du Monde

Un jeu pour apprendre les mots, les lettres et les nombres en **français, anglais, indonésien et espagnol**, dès 4 ans. Il se joue dans un navigateur, au doigt ou à l'Apple Pencil, et tourne dans un petit conteneur Docker à la maison.

![La carte des îles](docs/carte.png)

## Installer dans CasaOS

1. App Store → « Installer une application personnalisée » → **Importer**.
2. Coller le contenu de [`docker-compose.yml`](docker-compose.yml) et valider.
3. Ouvrir `http://IP-DU-SERVEUR:8105`.

Sans CasaOS : `docker compose up -d` dans un dossier qui contient ce fichier.

Mettre à jour : `cd /var/lib/casaos/apps/copains-du-monde && docker compose pull && docker compose up -d`

## Sur l'iPad

| Adresse | Micro | Remarque |
|---|---|---|
| `http://IP:8105` | non | la plus simple, à la maison |
| `https://IP:8106` | oui | accepter une fois l'avertissement de Safari |
| Lien Cloudflare | oui | dans le jeu : ⚙ → Tablette et micro, avec un QR code |

Dans Safari : Partager → « Sur l'écran d'accueil » pour jouer en plein écran. Le lien Cloudflare contient une clé familiale ; sans elle, le serveur refuse l'accès. Il change quand le conteneur redémarre.

## Les îles

- **Les mots** : 122 mots en 11 thèmes, avec les quatre langues côte à côte, écoute, memory et cris d'animaux.
- **Les lettres** : bulles à éclater, première lettre d'un mot, majuscule et minuscule.
- **J'écris** : 17 chemins de graphisme, capitales, chiffres, minuscules en attaché, mots entiers. Trois étapes : suivre, pointillés, sans modèle.
- **Les nombres** : compter, comparer, ajouter, enlever. La réponse s'écrit à la main et le jeu la lit.
- **Je parle** : écouter, répéter, s'entendre.
- **La musique** : xylophone et cinq airs guidés.
- **Je dessine** et **Mon jardin**, où chaque récompense vient habiter.
- **L'aventure** : neuf étapes courtes choisies selon ce que l'enfant sait déjà.

La difficulté monte après quatre réussites de suite et redescend après trois erreurs. Les mots oubliés reviennent plus souvent.

## Voix de la famille

Dans ⚙ → Voix, un parent peut enregistrer n'importe quel mot. Sa voix remplace celle de l'ordinateur. C'est surtout utile en indonésien, où une quinzaine de mots de synthèse sont moins nets.

## Vie privée

Pas de compte, pas de publicité, pas de mesure d'audience. Les prénoms, progrès et dessins restent dans `/DATA/AppData/copains-du-monde`. La voix de l'enfant n'est jamais enregistrée. L'option « Vérifier la prononciation », éteinte au départ, passe par la dictée d'Apple ou de Google.

## Développement

`node app/server.mjs` avec `DATA_DIR=./data` lance le jeu, `node tests/test.mjs` le contrôle. Le vocabulaire et les consignes sont dans `outils/voc.py` ; les scripts d'`outils/` ont servi à produire les voix, les tracés et le réseau qui lit les chiffres.

Crédits et licences : [CREDITS.md](CREDITS.md).
