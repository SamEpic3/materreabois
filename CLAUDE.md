# Ma terre à bois — notes pour Claude

Jeu de navigateur coopératif 3D (Three.js r128, PWA) qu'on joue à deux frères : une terre à bois québécoise
(bûcher, transporter, vendre, érablière, chasse, pêche, véhicules). Serveur multijoueur Node sur Render (`server/`).

## Avec l'utilisateur
- Toujours répondre **en français** (québécois naturel), court et clair. Il joue surtout **sur téléphone** (iPhone, PWA).
- Il teste lui-même : pour un petit ajustement, pas besoin d'images de vérification (seulement si c'est visuel et utile).
- Argent de départ **35 000 $** et le bouton 💵 restent (on est en test).
- Étiquettes seulement près des bâtiments; **pas de flèche d'objectif**.
- Rien de payant sur Render sans son accord.
- Plusieurs demandes dans un message : faire une liste de tâches, tout faire, publier une seule fois.

## Après chaque changement
1. Tester : `python3 outils/essai.py eval test.js` (logique, erreurs) et au besoin
   `python3 outils/essai.py photo sortie.png "<js>"` ou `tel` (vue téléphone). Dans le JS de la scène :
   `P.x/P.z` = joueur (le terrain n'est dessiné qu'autour de lui), `window.PHOTO={pos:[x,y,z],at:[x,y,z]}` fixe la caméra.
2. `sh outils/version.sh` (monte `js/version.js` **et** `sw.js` ensemble; la version s'affiche sous le titre).
3. Commit sur `main` et push.
4. `python3 outils/construire.py` puis publier `/tmp/terre-a-bois/index.html` sur l'artefact
   **f4ba9944-19be-49e1-afbd-fe0b155c7b21** (outil publish_files, `base_version` lue avec get_artifact).
5. Répondre en français : ce qui a changé, en quelques puces. Pas de récit des étapes.

## Architecture
- Scripts classiques qui partagent des variables globales; **l'ordre des `<script>` dans index.html compte**.
  Un nouveau fichier js va dans `index.html` **et** dans la liste de `sw.js`.
- On étend en enveloppant : `{const _f=f;f=function(...a){...;return _f(...a);};}`. Attention : un objet déjà créé
  garde l'ancienne fonction (ex. `KINDS.bbq.create`) → la réassigner aussi.
- `plan.js` : la carte (terres, camp, village, lac, rivière, montagne, chemins `PATHS`, lots réservés, `landAt`).
- `monde.js` : relief `H(x,z)`, routes adoucies, forêt par zones, roches, village, quai, belvédère.
- Véhicules : `vehicules.js` (modèles, `SPECS`/`TSPECS`), `physique.js` (conduite, `ground`), `poussee.js` (pousser),
  `plateau.js` (remorque à véhicule, véhicules soudés), `moto.js`, `klaxon.js`. Achats : `magasin.js` (`VEH_SHOP`, places du concessionnaire).
- Constructions : `constructions.js` (`KINDS`), `camp.js` (barbecue, bouilloire…), `propane.js`, `evaporateur.js`, `sechage.js`.
- Le camp est une cabane préfabriquée (type `camp` de `cabanes.js`, `fixed`, créée par `updateCamp` si absente); l'ancien intérieur `S.inside`/`cabane.js` n'existe plus.
- Actions : `actions.js` / `interactions.js` → `context()` renvoie `{act, act2, info}` (deux boutons au maximum).
- Inventaire : `inventaire.js` (`itemDef`, `itemIcon`, `itemLabel`, `giveItem`, `invTake`); un objet avec `d` ne s'empile pas.
- Magasins : sections par `sec('Nom')`; le magasin général garde seulement les sections listées dans `STORE_SECS`.
- Multijoueur : `reseau.js`, collections `{c,items,key,ser,set,del}`. Tout nouvel état partagé doit être dans `key`
  (sinon il n'est pas renvoyé), `ser` et `set`, et dans `snapshot()` de `sauvegarde.js`.
- Sauvegarde : `sauvegarde.js`; `MAP_TAG` dans la signature du monde : le changer force une nouvelle partie.
- Terres : on bûche, entaille, construit et plante seulement sur ses terres (`notMine` dans `terres.js`).
- Érablière : bouilloire/évaporateur = `b.sap` (litres de liquide) + `b.sug` (sucre, en litres de sirop pur); toujours ajouter avec `addLiquid(b,vol,sucre)` et faire bouillir avec `boilStep(b,dt)` (`erabliere.js`). Raccord de tubulure = entaille `tp.tube` (sans chaudière); tuyaux, cuve, osmose (`OSMO_RATIO`) dans `tubulure.js` (`feedBoiler`).
- Sirop en baril : un baril = « seau » `big` hors inventaire (acheté chez le concessionnaire, porté à deux bras `P.pail.big`, posé au sol il se remplit près de l’évaporateur/réservoir; `BARREL_CAP` 200 L, `pailCap(p)`; lent, pas de course); `sirop.js` = réservoir à sirop (`resSirop`, lié à l'évaporateur à ≤9 m), aire de livraison `DELIV` (cercle orange derrière le stationnement du magasin : « Vendre » le sirop; barils vides revendus au cercle du concessionnaire, rapporter les dévidoirs vides). Attention : `YARD` = cour à bois.

- Cabanes à sucre (`cabsucre.js`, types `sucrerie_s/m/l` de `cabanes.js`, capacité `sugar` évaporateurs) : on pose l'équipement dedans comme n'importe où; `autoTubes()`/`autoWires()` relient tout ce qui est à l'intérieur au raccord de façade (`sucrePort`) et au mât; tuyaux de plafond dessinés par `updateCabPipes`; l’équipement se pose dedans par le panneau « Meubles et équipement » (pseudo-meubles `eq_*` de `FURN`, qui créent des constructions).

- Évaporateur électrique (`evapelec.js`, type `evapelec`; `isEvapSolo(b)` = évaporateur seul bois ou électrique) : mêmes raccords/robinet que `evaporateur`, `EVELEC` (600 L, ×8, 6 kW), prise `SOCK.evapelec`; chauffe seulement avec du liquide; `courant.js` calcule `c.evRatio` par réseau (les pompes/osmose/lanternes passent avant) et `updateSugar` fait bouillir `dt*ratio`.

- Poteaux de tubulure (`poteaux.js`, type `tpole`; le poteau électrique est `poteau`) : tronçon max `TUBE_FREE` 10 m sans poteau, `TUBE_POLE` 18 m avec; `tubeBlocker` refuse un tuyau qui traverse une cabane (`KINDS[k].rect`); `plugTube` enveloppé : trop long/bloqué → `planLine` (trajet autour des cabanes + poteaux, confirmation au 2e appui); appareil dans une cabane à sucre non branchable à la main; `tpole2` = haut poteau (6,5 m, 24 m) posé aux bords des chemins par `planLine`.

- Cabanes préfabriquées : plancher PLAT (`b._fl` = point le plus haut du terrain dessous); `floorAt(x,z)` donne ce niveau, `walkH` le renvoie à l'intérieur et l'équipement posé dedans repose dessus (`o.baseY`).

- Équipement d'érablière : plus d'étiquette au-dessus; `regard.js` affiche une carte de détails (`#lookCard`) pour l'appareil pointé au centre de l'écran en 1re personne (sinon le plus proche) : `lookText(b)` par type.

- Lumière du soleil dans les cabanes : `updateCabSun` (cabanes.js) trace taches et faisceaux depuis `cabWindows(k)` selon `sun` et `SKY.day`.

## Pièges connus
- Les essais tournent sans réseau : Three.js vient de `outils/three.min.js` (pas du CDN).
- `removeVehicle` refuse le véhicule qu'on conduit : remettre `S.mode='foot'` avant.
- Les rendus swiftshader sont lents : en faire peu, cadrés serré.
