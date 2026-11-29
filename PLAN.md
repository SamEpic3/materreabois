# Plan de développement — Ma terre à bois (fin novembre 2026)

Décisions prises avec l'utilisateur. Chaque phase se publie séparément (une version par phase).

## Phase 1 — Copeaux : silo, remorque benne, vente au village
- **Silo à copeaux** (construction, `constructions.js`) : capacité en m³ apparents, état partagé (key/ser/set + sauvegarde).
- **Tuyau de soufflage** : la déchiqueteuse, placée à moins de quelques mètres du silo, le remplit directement.
- **Remorque benne qui s'incline** (vrac : copeaux, plus tard autre chose) : se charge au silo, se vide en s'inclinant (remorque à acheter, capacité en m³).
- **Vente au magasin du village** (magasin général ou point de vente à côté) : au m³, prix qui varie comme les autres prix.
- À ne pas faire pour l'instant : commandes de clients, usages des copeaux (litière, chauffage, paillis).

## Phase 2 — Citoyens du village (décor)
- 6 à 10 citoyens qui marchent, s'assoient, entrent dans des commerces (routines simples).
- Synchronisés entre joueurs : simulés par l'hôte (`leadsWorld()`), positions envoyées dans une collection `reseau.js`.
- Aucun rôle de jeu pour l'instant (pas de commandes ni de dialogues).

## Phase 3 — Énergie du personnage (une seule jauge)
- Une jauge d'énergie, rien de grave : à zéro on est très lent, jamais bloqué, on ne meurt pas. Petit message « tu es crevé ».
- Baisse en travaillant : course, tronçonneuse/hache (coups plus lents), port de charges.
- Remonte en dormant (le plus fort), en mangeant (viande ou poisson cuit), en se reposant assis.
- Effets quand elle est basse : course plus courte/lente, coups plus lents à la hache et à la tronçonneuse, charges portées moins longtemps.
- **Pas de froid ni de chaleur pour l'instant.**
- Sauvegarde et synchro (visible pour l'autre joueur : non requis).

## Phase 4 — Érablière : tubulure et équipements électriques  → fait (v124 : sans l'évaporateur électrique)
- **Tubulure** : tuyaux **bleus** (les fils restent noirs), même système prise à prise que `fil.js`. Une **ligne principale** va à une **cuve de collecte**; on pique les érables entaillés sur la ligne. Tuyaux **tendus** (comme les fils), le joueur passe au travers.
- **Dévidoir de tuyau** : comme le dévidoir de fil, centre bleu.
- **Équipements électriques** (consomment des kW sur le réseau existant) : pompe à vide, osmose inverse, évaporateur plus gros.
- **Temps réel** : la coulée de sève et les durées d'équipement sont en temps réel (pas de saisons : décision prise de ne pas en ajouter).

## Plus tard (notés, à discuter)
- Transformation du sirop en produits (bouteilles, tire, beurre, grades).
- Employés (conseil : commencer par transporter, ex. silo → village; tâche permanente avec salaire; travaillent seulement quand quelqu'un est en ligne).
- Citoyens avec commandes (bois, copeaux, sirop).
- Froid et chaleur (dormir au chaud, poêle plus utile).
- Usure des outils, saisons, appareils électriques de cuisine, usages des copeaux.
