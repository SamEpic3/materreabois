# Ma terre à bois

Jeu de navigateur coopératif en 3D (vue isométrique) : une terre à bois québécoise à exploiter à deux. On bûche, on tronçonne, on transporte et on vend le bois. Plus tard viendront l'érablière et les champs, avec une ferme partagée qui avance même quand on n'est pas connectés.

> Prototype en développement. Pour l'instant, on joue seul. La partie se sauvegarde automatiquement dans le navigateur (ou l'app), et ce qui pousse ou chauffe continue pendant l'absence.

## Jouer

Ouvrir `index.html` dans un navigateur récent, sur ordinateur ou sur téléphone. Le moteur 3D (Three.js r128) est chargé depuis cdnjs, donc il faut une connexion Internet.

**Comme une app (PWA) :** sur GitHub Pages, ouvrir le jeu dans le navigateur du téléphone, puis « Ajouter à l'écran d'accueil » (Chrome : menu ⋮ › Installer l'application ; Safari : Partager › Sur l'écran d'accueil). L'app s'ouvre en plein écran, à l'horizontale (sur iPhone, si le téléphone est tenu à la verticale, le jeu se tourne de lui-même : il suffit de tourner le téléphone), et fonctionne hors ligne après la première ouverture.

Le jeu commence avec 35 000 $ pour pouvoir tout tester.

## Ce qu'on peut faire

- **Bûcher** à la hachette, la hache, la sciotte ou la scie à chaîne : le bouton d'action donne un coup, avec un délai entre chaque coup.
- **Tronçonner** la tige au ruban : un billot de 8 pi (entre 7 pi 10 po et 8 pi 2 po) se vend comme bois de sciage ; plus court, c'est du bois de chauffage.
- **Transporter**
  - À l'épaule : jusqu'à 8 pi. Plus le billot est long, plus on marche lentement.
  - En VTT ou en pick-up avec une remorque, ou dans la boîte du pick-up.
  - Avec la remorque chargeuse et sa grue : billots jusqu'à 12 pi.
  - Avec la débusqueuse, qui traîne les longues tiges.
- **Vendre** dans la cour de la scierie, au village. Le prix dépend de l'essence (érable, bouleau, épinette, sapin) et de la longueur.
- **Fendre le bois** avec la fendeuse à bûches (magasin général, 1800 $) : elle s'attache au VTT ou au pick-up. On lui apporte une bûche de 26 po maximum; le bois fendu se vend 1,8 fois plus cher.
- **Clavardage** (💬, Entrée ou T) en partie à plusieurs : les messages s'affichent en haut à droite et au-dessus de la tête de l'autre joueur.
- **Journal de la terre** (📜 ou J) : qui a fait quoi (ventes, achats, constructions, plantations…), pour voir ce que l'autre a fait pendant ton absence.
- **Jouer à plusieurs en même temps** : entre le même « code de la terre » sur l'écran de départ. On se voit bouger en direct, et tout ce qu'on fait (arbres, billots, véhicules, argent, constructions…) apparaît chez l'autre. On peut aussi jouer seul sur la terre commune : le serveur la garde. Sans code, on joue seul sur l'appareil, comme avant.
- **Faire le plein** : chaque véhicule a un réservoir (VTT 10 L, pick-up 70 L, débusqueuse 90 L, abatteuse 150 L, moto 7 L) qui se vide en avançant ou en reculant. À la station-service du village (à côté du magasin général), on approche un véhicule d'une pompe et on appuie sur le bouton : le véhicule reste immobile pendant le plein, puis l'essence (1,85 $ le litre) est payée; si le compte ne suffit pas, le réservoir se remplit jusqu'à 0 $. Le **jerrican rouge** (magasin général, 25 $, 20 L, non empilable) se remplit à la pompe et sert à dépanner un véhicule tombé à sec; le remplissage s'annule si on change d'outil ou si on s'éloigne.
- **Suivre les prix** à la porte de la scierie : ils changent toutes les 5 minutes.
- **Catalogue de constructions** (bouton 🏠 ou touche B, de n'importe où, à pied) : on achète et on place autant de constructions qu'on veut (feu de camp avec bûches pour s'asseoir et terre battue autour, abri à bois, bouilloire à sirop, barbecue, garage, bécosse). L'objet se tourne à l'angle voulu (F et R maintenus, ou ⟲ ⟳ sur téléphone; Maj pour affiner). Le paiement se fait seulement quand on confirme l'emplacement.
- **Le camp** est une cabane préfabriquée comme les autres (galerie et chaises berçantes d'office, pas d'agrandissement). Il est vide au départ : on achète lit, poêle à bois, etc. au bouton « Meubles » dedans. Le mât électrique (450 $) s'achète pour chaque cabane, camp compris, dans « Meubles » (section Électricité); les lanternes s'allument une fois le mât relié à une source.
- **Rangement** (dans les cabanes, via « Meubles ») : le coffre (12 cases) et la commode (18) gardent n'importe quel objet; le frigo (12 cases, 380 $) garde seulement viande et poisson, consomme 0,08 kW et doit être branché (mât + source) pour qu'on y range quelque chose. S'approcher du meuble : « Ouvrir ». Vendre un meuble rend son contenu.
- **Copeaux** (`js/copeaux.js`) : la déchiqueteuse remplit un **silo** (catalogue, 6 000 $, 60 m³) par un tuyau de soufflage si elle est à moins de 14 m. Une **remorque benne** (4 500 $, 6 m³) se remplit sous la goulotte du silo, puis s'incline pour se vider au **poste d'achat** du village (25 $/m³, prix qui varie, affiché au tableau de la scierie).
- **Citoyens** (`js/citoyens.js`) : 3 villageois marchent sur les trottoirs du village (décor seulement; trottoirs au niveau de l'asphalte, définis par `SIDEWALKS` dans monde.js). Leur trajet vient d'une graine fixe et de l'heure : tous les joueurs les voient aux mêmes endroits, sans trafic réseau.
- **Énergie** (`js/energie.js`) : une jauge dans le panneau du haut (⚡). Elle baisse en marchant, courant, portant et frappant (hache, tronçonneuse, pelle); elle remonte assis (lent), en mangeant du poisson ou de la viande cuits (bouton « Manger », objet en main) et en dormant (pleine au matin). Sous 30 %, on va jusqu'à 40 % moins vite et les coups sont plus lents. Rien de grave, jamais bloqué. Pas de froid pour l'instant.
- **Déplacer** et **Démolir** (remboursé à 50 %), dans le catalogue : on touche ou clique la construction. Le placement se fait en vue isométrique : WASD, flèches ou glisser l'écran pour bouger l'aperçu.
- **Planter** des plants achetés au magasin, n'importe où de libre : ils poussent en 3 à 5 heures réelles.
- **Essoucher** à la pelle (achetée au magasin) : la souche est arrachée et le terrain dégagé.
- **Faire les sucres** : entailler les érables, vider les chaudières dans un seau, faire bouillir dans la bouilloire (à construire et placer, au feu de bois), vendre le sirop au magasin. Les seaux se rangent dans la petite remorque ou la boîte du pick-up (un seul type de chargement à la fois : bois ou seaux).
- **Vendre un véhicule ou une remorque** dans le cercle vert près du magasin (de 25 à 50 % du prix neuf).
- **Acheter** des outils et de l'équipement au magasin général du village, autant de véhicules et de remorques qu'on veut.
- **Inventaire** : les outils achetés vont dans la barre d'outils ; on peut aussi garder les mains vides.
- **Trois vues** : isométrique, 3e personne et 1re personne (bouton 🎥 ou touche V).

## Contrôles

| Action | Ordinateur | Téléphone |
|---|---|---|
| Marcher / conduire | W A S D ou flèches | Joystick (moitié gauche) ; en véhicule : joystick pour tourner, boutons Gaz et Frein |
| Marcher jusqu'à un point | Clic | Toucher le terrain à droite |
| Choisir un outil ou les mains vides | 1 à 9, ou clic sur la barre d'outils | Bouton sous le panneau en haut à gauche (fait défiler) |
| Courir | Maj | Joystick poussé jusqu'au bout (le bouton devient orange) |
| Action (coup, prendre, déposer) | Espace | Bouton orange |
| Couper ici (sur un billot qu'on peut prendre) | F | 2e bouton orange |
| Embarquer / débarquer / opérer la grue | E | Bouton vert |
| Atteler / dételer | R | Bouton bleu |
| Grue : portée / pivot | W S / A D | Joystick |
| Grue : tourner le billot | Q / R | Boutons ⟲ ⟳ |
| Caméra | Z C (tourner), molette (zoom), V (vue) | ⟲ ⟳ + − 🎥, pincer |

## Structure

```
index.html            Page du jeu (interface, aide, magasin) et ordre de chargement des scripts
css/style.css         Styles de l'interface
js/outils.js          Three.js, raccourcis, maths, hasard
js/monde.js           Relief, chemins, rendu, terrain, collisions, camp, village, billots, forêt
js/personnage.js      Silhouettes, outils tenus en main, modèle du bonhomme
js/vehicules.js       Modèles et caractéristiques des véhicules et remorques
js/etat.js            État de la partie, catalogue du magasin, véhicules de départ
js/controles.js       Clavier, joystick, toucher, boutons, caméras
js/magasin.js         Magasin général, vignettes, messages
js/inventaire.js      Inventaire des outils (barre d'outils, mains vides)
js/actions.js         Bûcher, tronçonner, porter, charger, vendre, atteler
js/debusqueuse.js     Agripper, traîner, relâcher une tige
js/grue.js            Grue de la remorque chargeuse
js/interactions.js    Embarquer, débarquer, opérer la grue, boutons d'action
js/marche.js          Prix du bois et du sirop qui varient, tableau des prix (porte de la scierie)
js/erabliere.js       Entailles, chaudières, seaux, feu et bouilloire
js/vente.js           Vente de véhicules et de remorques
js/fendeuse.js        Fendeuse à bûches (remorque) et bois fendu
js/constructions.js   Constructions placées (feu, abri, bouilloire, barbecue) : placer, déplacer, démolir
js/camp.js            Catalogue de constructions, sièges (chaises berçantes), feux
js/plantation.js      Plants, plantation et pousse en temps réel
js/joueur.js          Déplacement et animations du joueur à pied
js/physique.js        Physique des véhicules et des remorques
js/hud.js             Flèche d'objectif et affichage
js/essence.js         Réservoirs, station-service, plein à la pompe, jerrican rouge
js/joueurs.js         Joueurs, nom, journal, stockage (à remplacer par un serveur)
js/sauvegarde.js      Sauvegarde locale, reprise et temps écoulé pendant l'absence
js/boucle.js          Boucle de jeu et placement des caméras
js/pwa.js             App installable : service worker, vue horizontale forcée
sw.js                 Service worker (mise en cache pour jouer hors ligne)
manifest.webmanifest  Description de l'app (nom, icônes, plein écran, horizontal)
icones/               Icônes de l'app
```

Quand on ajoute un fichier au jeu, il faut aussi l'ajouter à la liste `FICHIERS` de `sw.js` (et changer `VERSION`) pour qu'il soit disponible hors ligne.

Les scripts sont des fichiers JavaScript classiques chargés dans l'ordre de `index.html` : ils partagent leurs variables globales. Le jeu s'ouvre donc aussi en double-cliquant sur `index.html`, sans serveur. Les fonctions peuvent appeler celles des fichiers suivants, mais le code exécuté au chargement ne doit utiliser que ce qui est déclaré dans les fichiers précédents.

## Prochaines étapes

- Serveur pour jouer à deux sur la même terre, avec un journal de la ferme.
- Usure des outils, aiguisage.
- Saisons (le temps des sucres au printemps), champs.

## Serveur (jeu à plusieurs)

Le dossier `server/` contient un petit serveur Node (WebSocket) hébergé sur Render :

- il relaie les changements entre les joueurs d'une même terre (le code de la terre sert de clé);
- le premier joueur arrivé est l'hôte : il fait changer les prix et envoie une photo de la terre toutes les 20 s;
- la terre est enregistrée dans Postgres (`DATABASE_URL`), ou en mémoire si la variable est absente.

Essai en local : `cd server && npm install && PORT=8090 node serveur.js`, puis ouvrir le jeu avec `?serveur=ws://localhost:8090`.

## Électricité
- Catalogue : éolienne, panneau solaire, poteau (sur ses terres). Dévidoir de fil au magasin général (Quincaillerie) : on le charge sur le pick-up ou une remorque, on prend le bout, on déroule et on branche sur une prise (`js/electricite.js`, `js/fil.js`).
- Courant (`js/courant.js`) : accumulateur au catalogue, projets du camp « Mât électrique » et « Éclairage extérieur » (réglage fermé/ouvert/auto dans le menu). Les réseaux de fils produisent, stockent (kWh, 60 s = 1 h) et alimentent la cabane.
- Cabanes préfabriquées (`js/cabanes.js`) : 5 modèles au catalogue (petite cabane, chalet, chalet en A, grande cabane, pavillon), avec plancher, mât, lanternes, toit qui disparaît à l'intérieur. Lumières réglables par cabane (bouton près de la cabane ou Projets du camp).
- Meubles des cabanes (js/meubles.js) : bouton « Meubles » dans une cabane préfabriquée; placement en vue 3e personne sur le meuble (WASD ou glisser, R/F pour tourner), s'asseoir (chaise, fauteuil), dormir (lits), poêle fixe près de la cheminée (se chauffe avec une bûche : feu, fumée, sync), lampes (0,05 kW), sauvegarde + réseau (collection mb).

## Tubulure (érablière)
- `js/tubulure.js` : dévidoir de tuyau bleu (quincaillerie, 100 m, même mécanique que le fil), cuve 2000 L (3500 $), tuyaux tendus qu'on traverse. Entailles → cuve → bouilloires/évaporateurs, écoulement automatique (hôte). Pompe à vide (+60 % d'eau, 1,5 kW) et osmose inverse (+50 % de sirop par litre, 3 kW) s'achètent sur la cuve; la cuve se branche au fil. Reste à faire : évaporateur électrique plus gros.
