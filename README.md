# Les Copains du Monde

Un jeu pour apprendre les mots, les lettres et les nombres en **français, anglais, indonésien et espagnol**, dès 4 ans et jusqu'aux adultes. Il se joue dans un navigateur, au doigt ou à l'Apple Pencil, et tourne dans un petit conteneur Docker à la maison.

![La carte des îles](docs/carte.png)
![Le village et ses copains](docs/village.png)

## J'apprends à faire

64 petits ateliers en 3D, à faire du doigt : gratter, brosser, visser, verser, trier, attendre. Chaque geste est expliqué par une voix, en quatre langues.

- **Les métiers** : fouille de dinosaures, soin du cheval, apiculteur, boulanger, vétérinaire, dentiste, pompier, mécanicien vélo, fusée, chocolatier, fromager, recyclage, batik.
- **La nature** : volcan, voyage de l'eau, rizière.
- **Mon corps** : digestion, caries, mains propres, sport et cœur, sommeil.
- **Je grandis** : patience, politesse, bien parler, émotions, traverser la rue, s'occuper d'un bébé.

Les fiches de l'encyclopédie et les ateliers se répondent : l'abeille mène à l'apiculteur, et l'apiculteur à l'abeille.

## Espace admin

À la première ouverture, on choisit un code. Le serveur le vérifie : sans lui, personne ne peut effacer un profil, un message ou une photo, changer les réglages, ni restaurer. Code oublié : `docker exec copains touch /data/oubli-code`, puis rouvrir l'espace admin.

Une copie des progrès est faite chaque jour dans `/data/sauvegardes` et gardée quatorze jours. L'onglet Sauvegardes restaure un profil ou tous. Le bouton « Bilan de la semaine », sur la page d'un enfant, prépare une feuille à imprimer.

## Installer dans CasaOS

1. App Store → « Installer une application personnalisée » → **Importer**.
2. Coller le contenu de [`docker-compose.yml`](docker-compose.yml) et valider.
3. Ouvrir `http://IP-DU-SERVEUR:8105`.

Sans CasaOS : `docker compose up -d` dans un dossier qui contient ce fichier.

Mettre à jour : `cd /var/lib/casaos/apps/copains-du-monde && docker compose pull && docker compose up -d`

### Mettre à jour

Quand une nouvelle version est prête, un point rouge apparaît sur ⚙ et l'espace admin affiche « Nouvelle version disponible » avec la commande à copier. Le serveur interroge GitHub toutes les six heures au plus et n'installe rien tout seul. Cela se coupe dans Réglages, « Mises à jour ».

## Sur l'iPad

Le conteneur ouvre lui-même un tunnel Cloudflare gratuit, sans compte ni nom de domaine. Micro et caméra demandent cette adresse en https.

| Adresse | Micro et caméra | Remarque |
|---|---|---|
| Lien Cloudflare | oui | dans le jeu : ⚙ → Tablette et micro, avec un QR code. Marche partout |
| `http://IP:8105/lien` | oui | adresse fixe à la maison, qui mène toujours au lien Cloudflare du moment |
| `https://IP:8106` | oui | sans Internet ; accepter une fois l'avertissement du navigateur |
| `http://IP:8105` | non | la plus simple |

Le lien contient une clé familiale ; sans elle, le serveur refuse l'accès. Il change quand le conteneur redémarre. S'il ne répond plus, le jeu en ouvre un autre tout seul. Pour s'en passer : `TUNNEL: "off"`.

Ces liens gratuits sont prévus par Cloudflare pour des essais, sans garantie de service. Deux façons d'avoir une adresse qui ne change pas :

- **Gratuite** : dans GitHub, Settings → Pages → branche `main`, dossier `/docs`. Puis dans le jeu, ⚙ → Classe → « Adresse fixe ». Le serveur dépose l'adresse du moment, signée, sur ntfy.sh, et la page y conduit.
- **Nom de domaine** géré par Cloudflare : créer un tunnel vers `http://localhost:8105` et renseigner `TUNNEL_TOKEN` et `PUBLIC_HOST`.

Depuis la version 2.1, l'ancien conteneur `copains-tunnel` ne sert plus : il peut être supprimé.

## L'accueil

Cinq lieux sous un même ciel : J'apprends, Je découvre, La maison, Je fabrique, Je joue. On passe de l'un à l'autre en glissant le doigt, ou avec les cinq ronds du bas, dont le nom est dit. Le ciel suit l'heure, et la saison fait tomber de la neige, des pétales ou des feuilles.

- **Bonjour** : deux fois par jour au plus, la date, l'heure, la météo, deux petites choses qui changent (saison, vacances, fête, anniversaire), puis deux questions de la vie de tous les jours. ▶ passe directement au jeu.
- **Le globe** : la Terre avec ses frontières, 39 pays racontés, trois jeux (drapeaux, trouver un pays, poser les drapeaux), les cartes d'histoire, les planètes et la galaxie.
- **La frise du temps** : poser les événements dans l'ordre (monde, France, notre région, Indonésie).
- **Le calendrier** : fêtes de France et d'Indonésie, vacances scolaires, anniversaires, avec le nombre de dodos.
- **Le petit journal** : trois ou quatre nouvelles tirées de Wikipédia, triées, avec une phrase écrite d'avance pour les petits.
- **Les examens** : sept matières, trois niveaux, dix questions sans aide. Huit bonnes réponses donnent une médaille, un diplôme à imprimer et une surprise. Rien de ce qui existe n'est verrouillé.

La ville, la zone de vacances, les anniversaires et les maisons de la famille se règlent dans l'espace admin, onglet **Famille et dates**. Ils restent sur le serveur de la maison. Seule la position de la ville, arrondie à dix kilomètres, part vers le service de météo.

## Les îles

- **Les mots** : 122 mots en 11 thèmes, avec les quatre langues côte à côte, écoute, memory et cris d'animaux.
- **Les lettres** : tracé, bulles, première lettre, majuscule et minuscule, puis syllabes, lecture de mots et de phrases, dictée, le ou la.
- **J'écris** : 17 chemins de graphisme, capitales, chiffres, minuscules en attaché, mots entiers.
- **Les nombres** : compter, comparer, ajouter, enlever, puis nombre caché, rangement, dizaines, heure. La réponse s'écrit à la main et le jeu la lit.
- **Les puzzles** : puzzle, ombres, labyrinthe, gratte-gratte, points à relier, suites, lettres mélangées.
- **Le robot** : 17 niveaux de programmation sans lire, avec des blocs à glisser (flèches, boucle, si… sinon).
- **Le village** : cinq copains et quinze histoires. Mathieu enseigne le français ; Shabila, Fira, Nena et Doudou parlent indonésien. Quatre boutons en haut font raconter toutes les histoires en français, en anglais, en espagnol ou en indonésien.
- **Je parle** : écouter, répéter, s'entendre, et recevoir des étoiles selon la prononciation.
- **La musique** : sept instruments et dix airs guidés.
- **En voyage** : 22 lieux de France, d'Indonésie, d'Espagne, d'Angleterre et des États-Unis, avec des informations sur chaque lieu et chaque pays, et des liens vers l'encyclopédie.
- **Je dessine** : atelier complet, 42 coloriages, coloriage magique, autocollants, galerie.
- **Physique et chimie** : gravité, flotter et couler, aimants, levier, frottement, états de l'eau, dissolution, mélanges, bulles, feu et air, électricité, ombre, arc-en-ciel, son, énergie.
- **Trois qualités d'image** (légère, moyenne, haute), choisies selon l'appareil et modifiables dans l'espace parents. Le serveur n'envoie que des fichiers : tout le dessin 3D se fait sur la tablette.
- **Mon jardin** : cinq mondes en 3D (ferme, forêt, lagon, dinosaures, neige) qui s'ouvrent avec les étoiles, 31 animaux animés à appeler, nourrir et photographier, un potager qui pousse, de jour comme de nuit.
- **La fête** : quatre jeux et une boutique de chapeaux, payés avec les pièces gagnées.
- **Les photos** : déguisements qui suivent le visage, miroir magique, smileys à imiter, voix rigolotes. Une photo devient un puzzle, un coloriage ou un message.
- **La famille** : une image à découvrir ensemble chaque semaine, l'avancement de chacun, une messagerie (images, mots parlés, voix, photos, texte), une fresque commune et un livre de mots que tout le monde complète.
- **Je découvre** : une encyclopédie parlée pour ceux qui ne lisent pas encore. 168 fiches en 12 thèmes (animaux, ferme, dinosaures, plantes, mer, ce qu'on mange, mon corps, météo, machines…), une photo et cinq à sept informations par fiche, et le vrai cri de 22 animaux, dans les quatre langues. Les fiches se suivent : l'abeille mène au miel, le miel à la ruche. L'enfant peut poser sa question au micro ; si la fiche n'existe pas, le jeu cherche dans Vikidia.
- **Les jeux** : morpion, quatre à la suite, memory, dames et échecs. Contre un copain du jeu, à deux sur la tablette, ou à distance, en direct ou un coup par jour.
- **Jeux de tête** : calcul mental, mots en 60 secondes, dictée, phrase à remettre en ordre, mot caché. À partir de 7 ans.
- **Les langues**, pour un profil adulte : traducteur à dicter, dialogues à répéter, dictionnaire, correcteur et cartes à revoir.
- **L'aventure** : neuf étapes courtes choisies selon ce que l'enfant sait déjà.

## Les âges

À la création du profil, on choisit 3–4, 5–6, 7–10 ans ou adulte. Un adulte a son propre accueil : langues, jeux de tête, échecs, encyclopédie, messagerie.

## Inviter la classe

⚙ → Classe donne un lien à envoyer aux parents (40 familles au plus). Chaque famille reçoit un espace séparé : elle ne voit ni les prénoms, ni les photos, ni les messages des autres. Elle partage seulement une image à découvrir ensemble et, si les deux familles l'ont accepté, des parties à deux sans texte ni voix. Chaque famille peut effacer son espace.

La page `/ecole` présente le jeu à une enseignante ou un enseignant et s'imprime. Un usage en classe avec des données d'élèves doit être validé par l'école.

## Étoiles et niveau

Chaque exercice rapporte une à trois étoiles, et autant de pièces. Pour une lettre, le jeu regarde la forme, le sens du tracé et le nombre de gestes. Il devient plus exigeant à mesure des réussites. Le niveau (petite section à CP) monte tout seul ; un parent peut le fixer dans ⚙ → Réglages.

## Le micro

La reconnaissance de la parole (Whisper) tourne dans le conteneur, sur le serveur de la maison. Elle prend environ 400 Mo de mémoire quand elle sert et s'arrête après dix minutes. Elle s'éteint dans ⚙ → Tablette et micro. Le navigateur n'autorise le micro qu'en https : utiliser l'adresse `https://IP:8106` ou le lien Cloudflare.

## Voix de la famille

Dans ⚙ → Voix, un parent peut enregistrer n'importe quel mot. Sa voix remplace celle de l'ordinateur.

## Espace admin

⚙ ouvre l'espace admin, derrière un petit calcul. L'onglet Profils montre qui a joué, combien de temps et ce qui a été fait ; on y ajoute, modifie, remet à zéro, sauvegarde ou supprime un ou plusieurs profils.

## Vie privée

Pas de compte, pas de publicité, pas de mesure d'audience. Les prénoms, progrès et dessins restent dans `/DATA/AppData/copains-du-monde`. La voix de l'enfant est écoutée sur le serveur de la maison, puis oubliée. Les photos et les messages, vocaux compris, y sont gardés et se suppriment dans ⚙. Le visage est suivi sur la tablette : aucune image ne part tant que l'enfant ne prend pas de photo.

Avec le lien Cloudflare, tout traverse le réseau de Cloudflare, qui déchiffre le trafic au passage. Pour rester entièrement à la maison, utiliser `https://IP:8106`.

« Les langues » et « Le livre » envoient le texte à traduire, chercher ou corriger à MyMemory, Wiktionary, Tatoeba et LanguageTool. La question posée à l'encyclopédie part vers Vikidia quand le jeu n'a pas la réponse (Wikipédia en indonésien, pour les adultes seulement). Cela s'éteint dans ⚙ → Réglages.

## Développement

`npm install --prefix app`, puis `node app/server.mjs` avec `DATA_DIR=./data` lance le jeu, `node tests/test.mjs` le contrôle. Le vocabulaire est dans `outils/voc.py`, les histoires dans `outils/scen.py` ; les scripts d'`outils/` ont servi à produire les voix, les tracés et le réseau qui lit les chiffres.

Crédits et licences : [CREDITS.md](CREDITS.md).

## Taille et image

Les voix sont en Opus (24 kbit/s, un seul canal) ; un petit décodeur prend le relais sur les appareils qui ne savent pas les lire. Les programmes, réduits par `outils/leger.mjs`, sont rangés déjà compressés dans l'image : le serveur n'a plus rien à calculer pour les envoyer.
Dans les ateliers, le cadrage est le même du début à la fin : rien ne grossit ni ne rapetisse, seuls les personnages et les objets bougent.

## Jouer sans Internet

Coin des parents › Tablette et micro › « Jouer sans Internet » : installer le jeu comme une application, puis « Tout télécharger » (de 110 Mo pour deux langues à 170 Mo pour les quatre). Il faut ouvrir le jeu par le lien sécurisé (https). Les mises à jour ne reprennent ensuite que les fichiers changés. `POST /api/paquet` envoie ces fichiers par lots.
